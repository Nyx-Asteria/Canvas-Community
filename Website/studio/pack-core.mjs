// Pure helpers shared by the browser and Node regression tests.
export const safeSlug = s => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
export const safePackage = s => /^[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)+$/.test(s);
export const safeFactory = s => /^[A-Za-z][A-Za-z0-9]*$/.test(s);
export function slugify(s) {
  return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
}
export function resolveIcon(variants, appearance, policy) {
  for (const name of policy.fallback[appearance] || []) if (variants?.[name]) return variants[name];
  return null;
}
export function validateManifest(m) {
  const errors=[];
  if(m.schemaVersion!==1) errors.push("Invalid schema version.");
  if(!safeSlug(m.id)||m.id.length>80) errors.push("Use a lowercase pack ID with letters, numbers and hyphens (80 characters maximum).");
  if(!m.name?.trim()||m.name.length>100) errors.push("Enter a pack name (100 characters maximum).");
  if(!m.author?.trim()||m.author.length>100) errors.push("Enter a creator (100 characters maximum).");
  if(!/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(m.version||"")) errors.push("Use a version such as 1.0.0.");
  if(!m.compatibility?.kia&&!m.compatibility?.hyundai) errors.push("Select at least one manufacturer.");
  if(!m.license?.trim()||m.license.length>120) errors.push("Enter a redistribution license.");
  if(typeof m.description!=="string"||m.description.length>2000) errors.push("Description must be at most 2000 characters.");
  return errors;
}
export function iconPath(app, variant, policy) {
  if(!policy.variants.includes(variant)) throw Error("Invalid variant");
  if(app.kind==="Factory"&&safeFactory(app.id)) return "Factory/"+app.id+"/"+variant;
  if(app.kind==="Mods"&&safePackage(app.id)) return "Mods/"+app.id+"/"+variant;
  if(app.kind==="Mods"){
    const ids=app.id.split("/");
    if(ids.length===2&&ids.every(safeSlug))return "Mods/"+app.id+"/"+variant;
  }
  throw Error("Invalid app identifier");
}
export function pngDimensions(bytes) {
  if(bytes.length<33||![137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v)) throw Error("Not PNG");
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(view.getUint32(8)!==13||view.getUint32(12)!==0x49484452) throw Error("Invalid PNG header");
  return {width:view.getUint32(16),height:view.getUint32(20)};
}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0});
export function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
const enc=new TextEncoder();
function header(n){const bytes=new Uint8Array(n);return [bytes,new DataView(bytes.buffer)];}
function join(parts){const size=parts.reduce((n,b)=>n+b.length,0);const out=new Uint8Array(size);let p=0;for(const b of parts){out.set(b,p);p+=b.length;}return out;}
export function zipStore(entries) {
  if(!entries.length||entries.length>1000)throw Error("Invalid ZIP entry count");
  const chunks=[], central=[], names=new Set();let offset=0,total=0;
  for(const {name,data} of entries){
    if(!name||name.length>240||name.startsWith("/")||name.includes("\\")||name.split("/").some(x=>!x||x==="."||x==="..")||names.has(name.toLowerCase()))throw Error("Unsafe or duplicate ZIP path: "+name);
    names.add(name.toLowerCase());
    const path=enc.encode(name), body=typeof data==="string"?enc.encode(data):data;
    if(!(body instanceof Uint8Array))throw Error("Invalid ZIP entry");
    total+=body.length;if(total>32*1024*1024)throw Error("Pack exceeds 32 MiB");
    const crc=crc32(body);
    const [l,v]=header(30);
    v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,33,true);
    v.setUint32(14,crc,true);v.setUint32(18,body.length,true);v.setUint32(22,body.length,true);v.setUint16(26,path.length,true);
    const [c,w]=header(46);
    w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint16(14,33,true);
    w.setUint32(16,crc,true);w.setUint32(20,body.length,true);w.setUint32(24,body.length,true);w.setUint16(28,path.length,true);w.setUint32(42,offset,true);
    chunks.push(l,path,body);central.push(c,path);offset+=l.length+path.length+body.length;
  }
  const dir=join(central),[end,v]=header(22);
  v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,dir.length,true);v.setUint32(16,offset,true);
  return join([...chunks,dir,end]);
}

// Contrast-aware RGBA transform; alpha is unchanged.
const linear=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4};
export const luminance=(r,g,b)=>.2126*linear(r)+.7152*linear(g)+.0722*linear(b);
const clamp=x=>Math.max(0,Math.min(255,x));
// Rotate HSV hue while preserving chroma/value. Neutral pixels remain neutral.
export function rotateHue(rgb,degrees=0){
  if(!Number.isFinite(degrees))throw Error("Invalid hue");
  const shift=((degrees%360)+360)%360;
  if(!shift)return [...rgb];
  const [r,g,b]=rgb.map(v=>v/255),max=Math.max(r,g,b),min=Math.min(r,g,b),c=max-min;
  if(!c)return [...rgb];
  let h=max===r?((g-b)/c)%6:max===g?(b-r)/c+2:(r-g)/c+4;
  h=((h+shift/60)%6+6)%6;
  const x=c*(1-Math.abs(h%2-1)),m=max-c;
  return [[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][Math.floor(h)].map(v=>(v+m)*255);
}
export function appearancePixels(data,target,options={}){
  if(!["day","night"].includes(target))throw Error("Invalid appearance");
  const brightness=(options.brightness??100)/100,saturation=(options.saturation??100)/100,contrast=(options.contrast??100)/100;
  const out=new Uint8ClampedArray(data),day=target==="day",limit=day ? .13 : .30;
  for(let i=0;i<out.length;i+=4){
    if(!out[i+3])continue;
    let rgb=rotateHue([out[i],out[i+1],out[i+2]],options.hue??0),gray=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
    rgb=rgb.map(v=>clamp(((gray+(v-gray)*saturation)*brightness-127.5)*contrast+127.5));
    const y=luminance(...rgb);
    if(day?y>limit:y<limit){
      let low=0,high=1;const endpoint=day?0:255;
      for(let j=0;j<12;j++){
        const mid=(low+high)/2,l=luminance(...rgb.map(v=>v+(endpoint-v)*mid));
        if(day?l>limit:l<limit)low=mid;else high=mid;
      }
      rgb=rgb.map(v=>v+(endpoint-v)*high);
    }
    out.set(rgb,i);
  }
  return out;
}
export function bulkVariantPlan(variants,replace=false){
  const key=["Icon.png","IconNight.png","IconDay.png"].find(v=>variants?.[v]);
  if(!key)return [];
  return ["IconDay.png","IconNight.png"].filter(v=>!variants[v]||(replace&&v!==key)).map(variant=>({variant,source:variants[key]}));
}
export function exportVariants(variants,kiaOnly,policy){
  if(!kiaOnly)return {...variants};
  const icon=resolveIcon(variants,"kia",policy);
  return icon?{"Icon.png":icon}:{};
}

export const adjustmentDefaults=()=>({brightness:100,saturation:100,contrast:100,hue:0});
export function restoreAppearancePresets(saved,legacyHues){
  const ranges={brightness:[40,180],saturation:[0,180],contrast:[50,180],hue:[-180,180]};
  return Object.fromEntries(["day","night"].map(mode=>{
    const p=adjustmentDefaults();
    for(const [key,[min,max]] of Object.entries(ranges)){
      const v=saved?.[mode]?.[key]??(key==="hue"?legacyHues?.[mode]:undefined);
      if(Number.isFinite(v))p[key]=Math.max(min,Math.min(max,v));
    }
    return [mode,p];
  }));
}
