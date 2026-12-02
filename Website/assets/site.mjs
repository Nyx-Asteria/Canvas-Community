import {setupIconStudio} from "../studio/icon-browser.mjs";
import {resolveIcon,validateManifest,iconPath,pngDimensions,zipStore,slugify,safePackage,appearancePixels,bulkVariantPlan,exportVariants,adjustmentDefaults,restoreAppearancePresets} from "../studio/pack-core.mjs";
const $=id=>document.getElementById(id);
const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el};
const json=async path=>{const r=await fetch(path);if(!r.ok)throw Error("Unable to load "+path);return r.json()};
const variants=["Icon.png","IconDay.png","IconNight.png"], labels=["Universal / Kia","Hyundai day","Hyundai night"];
const fields=["pack-name","pack-id","author","version","license","description","compat-kia","compat-hyundai","rights","kia-compact"];
let policy,apps=[],categories={},icons={},custom=[],selected="",mode="kia",catalog={packs:[],wallpapers:[]},draftDb,ready=false;
let saveTimer,saveChain=Promise.resolve(),exporting=false,bulkBusy=false,previewEpoch=0,launcherEpoch=0,launcherTimer;
let presets=restoreAppearancePresets();
const appKey=a=>a.kind+"/"+a.id;
const chosen=()=>apps.find(a=>appKey(a)===selected);
const artwork=a=>icons[appKey(a)]||{};
const resolved=a=>resolveIcon(artwork(a),mode,policy);
const readField=id=>$(id).type==="checkbox"?$(id).checked:$(id).value;
const writeField=(id,v)=>{if($(id).type==="checkbox")$(id).checked=!!v;else $(id).value=v??""};
const image=(src,cls,alt="")=>{const el=make("img",cls);el.src=src;el.alt=alt;return el};
const emptyArt=(name,cls)=>make("span",cls+" blank",name.slice(0,2).toUpperCase());
function setError(msg){$("studio-error").textContent=msg||"";$("studio-error").hidden=!msg}
function report(err){setError(err instanceof Error?err.message:String(err))}
function route(){const name=location.hash.slice(1);const page=["home","packs","wallpapers","studio","icon-studio","developers"].includes(name)?name:"home";document.querySelectorAll(".page").forEach(el=>el.hidden=el.id!==page);document.querySelectorAll("nav a").forEach(a=>{if(a.hash==="#"+page)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});window.scrollTo(0,0)}
window.addEventListener("hashchange",route);route();
function openDraft(){
  return new Promise((resolve,reject)=>{const req=indexedDB.open("canvas-community",1);req.onupgradeneeded=()=>req.result.createObjectStore("draft");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
}
function getDraft(){return new Promise((resolve,reject)=>{const req=draftDb.transaction("draft").objectStore("draft").get("current");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function putDraft(value){return new Promise((resolve,reject)=>{const tx=draftDb.transaction("draft","readwrite");tx.objectStore("draft").put(value,"current");tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("Draft save aborted"))})}
function queueSave(immediate=false){
  if(!ready)return;
  clearTimeout(saveTimer);$("draft-status").textContent=draftDb?"Saving draft…":"Draft storage unavailable; export before closing.";
  if(!draftDb)return;
  const persist=()=>{const state={icons:structuredClone(icons),custom:structuredClone(custom),fields:Object.fromEntries(fields.map(id=>[id,readField(id)])),selected,mode,presets:structuredClone(presets)};
    saveChain=saveChain.catch(()=>{}).then(()=>putDraft(state)).then(()=>$("draft-status").textContent="Draft saved in this browser.").catch(()=>$("draft-status").textContent="Draft could not be saved; export before closing.");
  };
  if(immediate===true)persist();else saveTimer=setTimeout(persist,150);
}
function selectApp(key){if(bulkBusy)return;selected=key;render();queueSave()}
function drawLibrary(){
  const list=$("app-list");list.replaceChildren();const query=$("app-search").value.toLowerCase(),filter=$("app-filter").value;
  const matches=apps.filter(a=>(a.name+" "+a.id).toLowerCase().includes(query)&&(filter==="all"||filter===a.kind||(filter==="baseline"&&a.bundledDefault)||(filter==="extra"&&a.kind==="Factory"&&!a.bundledDefault)||(filter==="customized"&&Object.keys(artwork(a)).length)));
  $("library-count").textContent=matches.length+" apps";
  let group="";
  for(const a of matches){
    if(group!==a.category){group=a.category;list.append(make("div","app-group",categories[group]||"Mod apps"))}
    const row=make("button","app-row");row.type="button";row.setAttribute("aria-pressed",String(appKey(a)===selected));row.append(resolved(a)?image(resolved(a),"mini"):emptyArt(a.name,"mini"),make("span","app-name",a.name));
    if(Object.keys(artwork(a)).length)row.append(make("span","dot","●"));
    row.onclick=()=>selectApp(appKey(a));list.append(row)
  }
  if(!matches.length)list.append(make("p","hint","No matching applications."));
}
function drawLauncher(){
  clearTimeout(launcherTimer);const epoch=++launcherEpoch,appearance=mode,live=$("preview-adjustments").checked&&appearance!=="kia";
  const el=$("launcher-preview"),scroll=el.scrollTop;el.className="launcher"+(appearance==="day"?" day":"");el.replaceChildren();
  $("preview-mode-label").textContent={kia:"Kia",day:"Hyundai day",night:"Hyundai night"}[appearance]+(live?" · proposed":"");
  $("preview-adjustments").disabled=appearance==="kia";
  for(const b of document.querySelectorAll("[data-mode]"))b.setAttribute("aria-pressed",String(b.dataset.mode===mode));
  for(const a of apps.filter(a=>$("app-filter").value!=="baseline"||a.bundledDefault)){
    const b=make("button","tile");b.type="button";b.setAttribute("aria-pressed",String(appKey(a)===selected));b.title=a.name;
    const src=resolved(a),art=src?image(src,""):emptyArt(a.name,"");
    if(src&&$("disabled-preview").checked){art.style.filter="grayscale(1)";art.style.opacity=String(policy.disabled.previewOpacity)}
    b.append(art,make("span","",a.name));b.onclick=()=>selectApp(appKey(a));el.append(b);
    if(live&&src){
      const target=appearance==="day"?"IconDay.png":"IconNight.png";
      const job=bulkVariantPlan(artwork(a),true).find(j=>j.variant===target);
      if(job)transform(job.source,target,{...presets[appearance]}).then(result=>{if(epoch===launcherEpoch&&art.isConnected)art.src=result}).catch(e=>{if(epoch===launcherEpoch)report(e)});
    }
  }
  el.scrollTop=scroll;
}
function canvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
function loadImage(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error("Image could not be decoded."));im.src=src})}
async function normalize(file){
  if(!file||!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>20*1024*1024)throw Error("Choose a PNG, JPEG or WebP image under 20 MiB.");
  const url=URL.createObjectURL(file);
  try{const im=await loadImage(url);if(im.naturalWidth*im.naturalHeight>40e6)throw Error("Image exceeds 40 megapixels.");
    const c=canvas(policy.width,policy.height),ctx=c.getContext("2d"),scale=Math.min(c.width/im.naturalWidth,c.height/im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;
    ctx.imageSmoothingQuality="high";ctx.drawImage(im,(c.width-w)/2,(c.height-h)/2,w,h);return c.toDataURL("image/png");
  }finally{URL.revokeObjectURL(url)}
}
async function upload(app,variant,file){if(bulkBusy)return;try{setError("");const src=await normalize(file);(icons[appKey(app)]||=( {} ))[variant]=src;render();queueSave()}catch(e){report(e)}}
function drawEditor(){
  const app=chosen();if(!app)return;
  $("selected-name").textContent=app.name;$("selected-path").textContent=appKey(app)+"/";
  const slots=$("variant-slots");slots.replaceChildren();
  variants.forEach((variant,i)=>{
    const slot=make("div","slot"),art=make("div","slot-art"),src=artwork(app)[variant];
    art.append(src?image(src,"",variant):make("span","hint","Empty"));
    const input=make("input");input.type="file";input.accept="image/png,image/jpeg,image/webp";input.hidden=true;
    const pick=make("button","button",src?"Replace":"Upload");pick.onclick=()=>input.click();input.onchange=()=>{if(input.files[0])upload(app,variant,input.files[0])};
    slot.append(make("h3","",variant),make("span","hint",labels[i]),art,input,pick);
    if(src){const del=make("button","text-button","Remove");del.onclick=()=>{delete artwork(app)[variant];if(!Object.keys(artwork(app)).length)delete icons[appKey(app)];render();queueSave()};slot.append(del)}
    slot.ondragover=e=>{e.preventDefault();slot.classList.add("drag")};slot.ondragleave=()=>slot.classList.remove("drag");slot.ondrop=e=>{e.preventDefault();slot.classList.remove("drag");if(e.dataTransfer.files[0])upload(app,variant,e.dataTransfer.files[0])};
    slots.append(slot)
  });
  const source=$("variant-source"),old=source.value;source.replaceChildren();
  for(const variant of variants.filter(v=>artwork(app)[v])){const option=make("option","",variant);option.value=variant;source.append(option)}
  if([...source.options].some(x=>x.value===old))source.value=old;
  updateGeneratedPreview()
}
const adjustmentIds=["brightness","saturation","contrast","hue"];
const targetMode=(target=$("variant-target").value)=>target==="IconDay.png"?"day":"night";
function appearanceOptions(target=$("variant-target").value){return {...presets[targetMode(target)]}}
function syncAdjustmentControls(){
  const p=appearanceOptions();
  for(const id of adjustmentIds){$(id).value=p[id];$(id+"-value").textContent=p[id]+(id==="hue"?"°":"%")}
  $("adjustment-mode").textContent=targetMode()==="day"?"Day settings":"Night settings";
}
function scheduleLauncherPreview(){
  if(!policy)return;
  clearTimeout(launcherTimer);++launcherEpoch;
  launcherTimer=setTimeout(drawLauncher,90);
}
function previewCurrentTarget(){
  mode=targetMode();$("preview-adjustments").checked=true;
  updateGeneratedPreview();scheduleLauncherPreview();queueSave();
}
async function transform(src,variant,options={}){const im=await loadImage(src),c=canvas(policy.width,policy.height),ctx=c.getContext("2d");ctx.drawImage(im,0,0,c.width,c.height);const pixels=ctx.getImageData(0,0,c.width,c.height);pixels.data.set(appearancePixels(pixels.data,variant==="IconDay.png"?"day":"night",options));ctx.putImageData(pixels,0,0);return c.toDataURL("image/png")}
async function updateGeneratedPreview(){
  for(const id of adjustmentIds)$(id+"-value").textContent=$(id).value+(id==="hue"?"°":"%");
  const src=chosen()&&artwork(chosen())[$("variant-source").value],el=$("generated-preview");el.replaceChildren();
  const epoch=++previewEpoch,target=$("variant-target").value;
  el.classList.toggle("day",target==="IconDay.png");$("generate").disabled=!src||bulkBusy;
  if(src){try{const result=await transform(src,target,appearanceOptions());if(epoch===previewEpoch)el.append(image(result,"","Generated appearance preview"))}catch(e){if(epoch===previewEpoch)report(e)}}
}
$("generate").onclick=async()=>{
  if(bulkBusy)return;
  try{const app=chosen(),src=app&&artwork(app)[$("variant-source").value],target=$("variant-target").value;
    if(!src)return;if(artwork(app)[target]&&!confirm("Replace "+target+" for "+app.name+"?"))return;
    artwork(app)[target]=await transform(src,target,appearanceOptions());$("preview-adjustments").checked=false;render();queueSave()
  }catch(e){report(e)}
};
$("variant-source").onchange=updateGeneratedPreview;
$("variant-target").onchange=()=>{syncAdjustmentControls();previewCurrentTarget()};
for(const id of adjustmentIds)$(id).addEventListener("input",()=>{
  presets[targetMode()][id]=Number($(id).value);previewCurrentTarget()
});
$("reset-adjustments").onclick=()=>{presets[targetMode()]=adjustmentDefaults();syncAdjustmentControls();previewCurrentTarget()};
$("preview-adjustments").onchange=drawLauncher;
$("bulk-generate").onclick=async()=>{
  if(bulkBusy||exporting||!ready)return;
  const replace=$("bulk-replace").checked;
  const settings=structuredClone(presets);
  const jobs=apps.flatMap(a=>bulkVariantPlan(artwork(a),replace).map(j=>({...j,key:appKey(a)})));
  if(!jobs.length){$("bulk-status").textContent="No variants to generate. Upload artwork or enable replacement.";return}
  if(replace&&!confirm("Regenerate existing day/night artwork where a separate source is available? Custom variants may be overwritten."))return;
  bulkBusy=true;setError("");drawCoverage();syncIconApplications(apps,transferAvailable);$("variant-slots").inert=true;$("generate").disabled=true;$("clear-draft").disabled=true;
  try{
    const results=[];
    for(const [i,j] of jobs.entries()){
      $("bulk-status").textContent="Generating "+(i+1)+" / "+jobs.length+"…";
      results.push({...j,data:await transform(j.source,j.variant,settings[targetMode(j.variant)])});
    }
    for(const j of results)(icons[j.key]||={})[j.variant]=j.data;
    $("bulk-status").textContent="Generated "+results.length+" variants. Universal artwork unchanged.";$("preview-adjustments").checked=false;queueSave();
  }catch(e){report(e);$("bulk-status").textContent="Generation failed; no bulk changes were applied."}
  finally{bulkBusy=false;$("variant-slots").inert=false;$("clear-draft").disabled=false;render()}
};
function metadata(){
  return {schemaVersion:1,id:$("pack-id").value.trim(),name:$("pack-name").value.trim(),author:$("author").value.trim(),version:$("version").value.trim(),description:$("description").value.trim(),compatibility:{kia:$("compat-kia").checked,hyundai:$("compat-hyundai").checked},license:$("license").value.trim(),preview:"preview.png"};
}
function compactKia(){return $("kia-compact").checked&&$("compat-kia").checked&&!$("compat-hyundai").checked}
function exportArt(a){return exportVariants(artwork(a),compactKia(),policy)}
function iconCount(){return apps.reduce((n,a)=>n+Object.keys(exportArt(a)).length,0)}
function coverage(){return apps.filter(a=>Object.keys(artwork(a)).length).length}
function errors(){const out=validateManifest(metadata());if(!iconCount())out.unshift("Add at least one replacement icon.");if(!$("rights").checked)out.push("Confirm you can redistribute the artwork.");return out}
function drawCoverage(){
  const n=coverage(),count=iconCount();$("coverage").textContent=n+" / "+apps.length;$("coverage-bar").max=apps.length||1;$("coverage-bar").value=n;
  const baseline=apps.filter(a=>a.bundledDefault);$("coverage-note").textContent=count+" PNG variant"+(count===1?"":"s")+" · "+(apps.length-n)+" apps unchanged. Default baseline: "+baseline.filter(a=>Object.keys(artwork(a)).length).length+" / "+baseline.length+".";
  $("kia-compact").disabled=!$("compat-kia").checked||$("compat-hyundai").checked;
  $("bulk-generate").disabled=bulkBusy||exporting||!coverage();
  const e=errors();$("validation").textContent=e.length?e.join(" "):"Valid partial or complete pack. Ready to export.";
  for(const id of ["export-pack","export-submission","copy-pr"])$(id).disabled=exporting||bulkBusy||!!e.length;
}
function render(){if(!policy)return;drawLibrary();drawLauncher();drawEditor();drawCoverage();syncIconApplications(apps,transferAvailable)}
function transferAvailable(){return ready&&!bulkBusy&&!exporting}
const syncIconApplications=setupIconStudio({$,canvas,loadImage,zipStore,bytes,download,requestTransfer(key,generated){
  const target=apps.find(app=>appKey(app)===key);
  if(!target||!transferAvailable())return false;
  const updates={"Icon.png":generated["icon.png"]};
  if(generated["icon_night.png"]){
    updates["IconDay.png"]=generated["icon.png"];
    updates["IconNight.png"]=generated["icon_night.png"];
  }
  const existing=artwork(target);
  const replacements=Object.keys(updates).filter(name=>Object.hasOwn(existing,name));
  if(replacements.length&&!confirm("Replace "+replacements.join(", ")+" for "+target.name+"? Other artwork and pack details will stay unchanged."))return false;
  icons[key]={...existing,...updates};
  selected=key;
  $("app-filter").value="all";
  $("app-search").value="";
  $("preview-adjustments").checked=false;
  const status=$("studio-transfer-status");
  status.textContent="Added "+Object.keys(updates).join(", ")+" for "+target.name+".";
  status.hidden=false;
  render();queueSave(true);location.hash="studio";
  return true;
}});
$("app-search").oninput=drawLibrary;$("app-filter").onchange=()=>{drawLibrary();drawLauncher()};$("disabled-preview").onchange=drawLauncher;
for(const b of document.querySelectorAll("[data-mode]"))b.onclick=()=>{mode=b.dataset.mode;if(mode!=="kia"){$("variant-target").value=mode==="day"?"IconDay.png":"IconNight.png";syncAdjustmentControls()}render();queueSave()};
for(const id of fields)$(id).addEventListener("input",()=>{if(id==="pack-name"&&(!$("pack-id").value||$("pack-id").dataset.auto==="yes")){$("pack-id").value=slugify($("pack-name").value);$("pack-id").dataset.auto="yes"}if(id==="pack-id")$("pack-id").dataset.auto="no";drawCoverage();queueSave()});
$("add-mod").onclick=()=>{if(bulkBusy)return;const id=$("custom-id").value.trim(),name=$("custom-name").value.trim();if(!safePackage(id)||id.length>150||!name||name.length>100){report("Enter a valid registered package name and display name.");return}if(apps.some(a=>a.kind==="Mods"&&a.id.toLowerCase()===id.toLowerCase())){report("This package is already in the library.");return}setError("");const a={id,name,kind:"Mods",category:"mods"};custom.push(a);apps.push(a);$("custom-id").value="";$("custom-name").value="";selectApp(appKey(a))};
function bytes(src){const raw=atob(src.slice(src.indexOf(",")+1));return Uint8Array.from(raw,c=>c.charCodeAt(0))}
async function makePreview(manifest,items,appearance){
  const cols=8,rows=Math.ceil(items.length/cols),c=canvas(1120,118+rows*122),ctx=c.getContext("2d");
  ctx.fillStyle=appearance==="day"?"#e4e7ee":"#151522";ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=appearance==="day"?"#242438":"#f5f3ff";ctx.font="bold 32px sans-serif";ctx.fillText(manifest.name,32,48,1056);ctx.font="18px sans-serif";ctx.fillText("Canvas Community · "+manifest.author+" · "+items.length+" customized apps",32,79,1056);
  for(let i=0;i<items.length;i++){const a=items[i],x=28+(i%cols)*136,y=102+Math.floor(i/cols)*122,src=resolveIcon(artwork(a),appearance,policy);if(!src)continue;const im=await loadImage(src);ctx.drawImage(im,x+34,y,68,68);ctx.font="14px sans-serif";ctx.textAlign="center";ctx.fillText(a.name,x+68,y+89,128);ctx.textAlign="left"}
  return bytes(c.toDataURL("image/png"))
}
function prText(m){return "## Icon pack submission\n\n- Name: "+m.name+"\n- Version: "+m.version+"\n- Creator: "+m.author+"\n- License: "+m.license+"\n- Intended compatibility: "+[m.compatibility.kia?"Kia":"",m.compatibility.hyundai?"Hyundai":""].filter(Boolean).join(", ")+"\n- Coverage: "+coverage()+" applications, "+iconCount()+" PNG variants\n- Description: "+m.description+"\n\n## Testing\nGenerated with Canvas Community Pack Studio. Runtime vehicle compatibility not verified.\n\n## Checklist\n- [x] Authorized artwork\n- [x] 99 × 99 PNG replacement icons\n- [x] Matching external and embedded manifests\n- [ ] Maintainer review\n"}
function download(name,data,type="application/zip"){const u=URL.createObjectURL(new Blob([data],{type})),a=make("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
async function exportPack(submission){
  if(exporting||bulkBusy||errors().length)return;exporting=true;drawCoverage();syncIconApplications(apps,transferAvailable);setError("");
  try{const m=metadata(),items=apps.filter(a=>Object.keys(artwork(a)).length),manifest=JSON.stringify(m,null,2)+"\n",entries=[{name:"manifest.json",data:manifest}];
    for(const a of items)for(const [variant,src] of Object.entries(exportArt(a))){const data=bytes(src),dim=pngDimensions(data);if(dim.width!==policy.width||dim.height!==policy.height)throw Error(a.name+" has invalid icon dimensions.");entries.push({name:iconPath(a,variant,policy),data})}
    const preview=await makePreview(m,items,m.compatibility.kia?"kia":mode==="day"?"day":"night");entries.push({name:"preview.png",data:preview});const pack=zipStore(entries);
    if(submission){const root="IconPacks/"+m.id+"/";download(m.id+"-submission.zip",zipStore([{name:root+m.id+".zip",data:pack},{name:root+"manifest.json",data:manifest},{name:root+"preview.png",data:preview},{name:"PR_DESCRIPTION.md",data:prText(m)}]));$("submission-next").hidden=false}
    else download(m.id+".zip",pack);
  }catch(e){report(e)}finally{exporting=false;drawCoverage();syncIconApplications(apps,transferAvailable)}
}
$("export-pack").onclick=()=>exportPack(false);$("export-submission").onclick=()=>exportPack(true);
$("copy-pr").onclick=async()=>{try{await navigator.clipboard.writeText(prText(metadata()));$("validation").textContent="PR description copied."}catch(e){download(metadata().id+"-PR.md",prText(metadata()),"text/markdown")}};
$("clear-draft").onclick=()=>{if(bulkBusy)return;if(!confirm("Clear all artwork and metadata from this draft?"))return;$("studio-transfer-status").hidden=true;icons={};apps=apps.filter(a=>!custom.some(c=>appKey(c)===appKey(a)));custom=[];for(const id of fields)writeField(id,id==="version"?"1.0.0":id==="compat-kia"?true:id==="kia-compact"?true:$(id).type==="checkbox"?false:"");selected=apps[0]?appKey(apps[0]):"";mode="kia";presets=restoreAppearancePresets();$("preview-adjustments").checked=false;syncAdjustmentControls();render();queueSave()};
function drawGallery(kind){
  const isPack=kind==="packs",el=$(isPack?"pack-gallery":"wall-gallery"),query=$(isPack?"pack-search":"wall-search").value.toLowerCase(),brand=isPack?$("pack-brand").value:"all";
  el.replaceChildren();const items=(catalog[kind]||[]).filter(m=>(m.name+" "+m.author+" "+(m.description||"")).toLowerCase().includes(query)&&(!isPack||brand==="all"||m.compatibility?.[brand]));
  if(!items.length){el.append(make("p","empty",query||brand!=="all"?"No matching results.":"No approved community content yet. Check back after the first submissions."));return}
  for(const m of items){const card=make("article","panel");card.append(image(m.previewPath,"",m.name),make("h2","",m.name),make("p","",m.author+" · "+(isPack?m.version:m.width+" × "+m.height)),make("p","",m.description||m.license));const a=make("a","button","Download");a.href=m.downloadPath;a.download="";card.append(a);el.append(card)}
}
$("pack-search").oninput=()=>drawGallery("packs");$("pack-brand").onchange=()=>drawGallery("packs");$("wall-search").oninput=()=>drawGallery("wallpapers");
async function init(){
  try{
    const [factory,mods,p]=await Promise.all([json("Registry/factory-apps.json"),json("Registry/mod-apps.json"),json("Registry/icon-policy.json")]);policy=p;
    categories=Object.fromEntries(factory.categories.map(x=>[x.id,x.name]));categories.mods="Mod applications";
    apps=[...factory.applications.map(a=>({...a,kind:"Factory"})),...mods.applications.map(a=>({...a,kind:"Mods"}))];
    try{draftDb=await openDraft();const d=await getDraft();if(d){custom=(d.custom||[]).filter(a=>a.kind==="Mods"&&safePackage(a.id)&&typeof a.name==="string"&&!apps.some(x=>appKey(x).toLowerCase()===appKey(a).toLowerCase()));apps.push(...custom);icons=d.icons||{};for(const id of fields)if(Object.hasOwn(d.fields||{},id))writeField(id,d.fields[id]);presets=restoreAppearancePresets(d.presets,d.hues);selected=d.selected;mode=["kia","day","night"].includes(d.mode)?d.mode:"kia";$("draft-status").textContent="Draft restored from this browser."}}catch(e){$("draft-status").textContent="Draft storage unavailable; export before closing."}
    if(!chosen())selected=apps[0]?appKey(apps[0]):"";if(mode==="night")$("variant-target").value="IconNight.png";syncAdjustmentControls();ready=true;render();
  }catch(e){report(e)}
  try{catalog=await json("catalog.json");drawGallery("packs");drawGallery("wallpapers")}catch(e){for(const id of ["pack-gallery","wall-gallery"])$(id).replaceChildren(make("p","empty","Catalog unavailable. The generated site must be served over HTTP. "))}
}
init();
