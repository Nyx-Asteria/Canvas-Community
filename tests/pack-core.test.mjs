import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {resolveIcon,validateManifest,iconPath,pngDimensions,zipStore,crc32,slugify} from "../Website/studio/pack-core.mjs";
const policy=JSON.parse(fs.readFileSync(new URL("../Registry/icon-policy.json",import.meta.url)));
test("99px policy and fallback for every nonempty variant combination",()=>{
  assert.equal(policy.width,99);assert.equal(policy.height,99);
  for(let n=0;n<8;n++){
    const variants=Object.fromEntries(policy.variants.filter((_,i)=>n&(1<<i)).map(v=>[v,v]));
    for(const mode of ["kia","day","night"])assert.equal(resolveIcon(variants,mode,policy),policy.fallback[mode].find(x=>variants[x])||null);
  }
});
test("manifest and safe app paths",()=>{
  const m={schemaVersion:1,id:"neon",name:"Neon",author:"Artist",version:"1.0.0",description:"",license:"CC-BY-4.0",compatibility:{kia:true,hyundai:false}};
  assert.deepEqual(validateManifest(m),[]);assert.ok(validateManifest({...m,id:"../bad"}).length);
  assert.equal(slugify("Neon Glow"),"neon-glow");assert.equal(iconPath({kind:"Factory",id:"Radio"},"Icon.png",policy),"Factory/Radio/Icon.png");
  assert.equal(iconPath({kind:"Mods",id:"hmgapi.app"},"IconNight.png",policy),"Mods/hmgapi.app/IconNight.png");
  assert.throws(()=>iconPath({kind:"Mods",id:"../bad"},"Icon.png",policy));
});
test("PNG header dimensions",()=>{
  const b=new Uint8Array(33);b.set([137,80,78,71,13,10,26,10]);const d=new DataView(b.buffer);
  d.setUint32(8,13);d.setUint32(12,0x49484452);d.setUint32(16,99);d.setUint32(20,99);
  assert.deepEqual(pngDimensions(b),{width:99,height:99});assert.throws(()=>pngDimensions(new Uint8Array(33)));
});
test("ZIP CRC, directory and path safety",()=>{
  assert.equal(crc32(new TextEncoder().encode("123456789")),0xcbf43926);
  const z=zipStore([{name:"manifest.json",data:"{}"},{name:"Factory/Radio/Icon.png",data:new Uint8Array([1,2,3])}]),v=new DataView(z.buffer);
  assert.equal(v.getUint32(0,true),0x04034b50);assert.equal(v.getUint32(z.length-22,true),0x06054b50);
  assert.equal(v.getUint16(z.length-12,true),2);
  assert.throws(()=>zipStore([{name:"../x",data:"x"}]));assert.throws(()=>zipStore([{name:"x",data:"1"},{name:"X",data:"2"}]));
});
