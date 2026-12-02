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

import {appearancePixels,luminance,bulkVariantPlan,exportVariants} from "../Website/studio/pack-core.mjs";
test("appearance generation improves contrast and preserves alpha",()=>{
  const data=new Uint8ClampedArray([180,210,255,255,20,10,50,120,1,2,3,0]);
  const day=appearancePixels(data,"day"),night=appearancePixels(data,"night");
  for(let i of [0,4]){assert.ok(luminance(...day.slice(i,i+3))<=.135);assert.ok(luminance(...night.slice(i,i+3))>=.295);assert.equal(day[i+3],data[i+3]);assert.equal(night[i+3],data[i+3])}
  assert.deepEqual(day.slice(8),data.slice(8));assert.deepEqual(night.slice(8),data.slice(8));
});
test("bulk generation preserves supplied variants unless requested",()=>{
  assert.equal(bulkVariantPlan({}).length,0);
  assert.deepEqual(bulkVariantPlan({"Icon.png":"base"}).map(j=>j.variant),["IconDay.png","IconNight.png"]);
  assert.deepEqual(bulkVariantPlan({"Icon.png":"base","IconDay.png":"custom"}).map(j=>j.variant),["IconNight.png"]);
  assert.equal(bulkVariantPlan({"Icon.png":"base","IconDay.png":"custom"},true).length,2);
  assert.deepEqual(bulkVariantPlan({"IconNight.png":"original"},true),[{variant:"IconDay.png",source:"original"}]);
});
test("Kia compact export keeps resolved artwork only without editing draft",()=>{
  const v={"Icon.png":"base","IconDay.png":"day","IconNight.png":"night"};
  assert.deepEqual(exportVariants(v,true,policy),{"Icon.png":"base"});assert.equal(Object.keys(v).length,3);
  assert.deepEqual(exportVariants({"IconNight.png":"night"},true,policy),{"Icon.png":"night"});
  assert.deepEqual(exportVariants(v,false,policy),v);
});

import {rotateHue} from "../Website/studio/pack-core.mjs";
test("hue rotation preserves neutral colors, wraps, and rotates primaries",()=>{
  const close=(a,b)=>a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<.00001));
  close(rotateHue([255,0,0],120),[0,255,0]);close(rotateHue([255,0,0],-120),[0,0,255]);
  close(rotateHue([255,0,0],360),[255,0,0]);close(rotateHue([60,60,60],90),[60,60,60]);
  close(rotateHue([22,100,200],0),[22,100,200]);
});
test("appearance hue shifts are contrast-aware and preserve alpha",()=>{
  const source=new Uint8ClampedArray([255,0,0,123,4,5,6,0]);
  const day=appearancePixels(source,"day",{hue:120}),night=appearancePixels(source,"night",{hue:-120});
  assert.ok(day[1]>day[0]&&day[1]>day[2]);assert.ok(night[2]>night[0]&&night[2]>night[1]);
  assert.ok(luminance(...day.slice(0,3))<=.135);assert.ok(luminance(...night.slice(0,3))>=.295);
  assert.equal(day[3],123);assert.equal(night[3],123);assert.deepEqual(day.slice(4),source.slice(4));
});

import {restoreAppearancePresets,adjustmentDefaults} from "../Website/studio/pack-core.mjs";
test("independent appearance presets migrate existing hue preferences",()=>{
  const p=restoreAppearancePresets(undefined,{day:93,night:-45});
  assert.deepEqual(p.day,{...adjustmentDefaults(),hue:93});
  assert.deepEqual(p.night,{...adjustmentDefaults(),hue:-45});
  p.day.hue=10;assert.equal(p.night.hue,-45);
  assert.deepEqual(restoreAppearancePresets({day:{hue:500,brightness:20},night:{contrast:150}}),{day:{...adjustmentDefaults(),hue:180,brightness:40},night:{...adjustmentDefaults(),contrast:150}});
});

test("default artwork baseline and independent menu paths",()=>{
  const factory=JSON.parse(fs.readFileSync(new URL("../Registry/factory-apps.json",import.meta.url)));
  const mods=JSON.parse(fs.readFileSync(new URL("../Registry/mod-apps.json",import.meta.url)));
  assert.equal(factory.applications.length,46);assert.equal(factory.applications.filter(a=>a.bundledDefault).length,30);
  assert.equal(mods.applications.length,9);
  const entries=mods.applications.filter(a=>a.modId==="engineering-dealer-menus");
  assert.equal(entries.length,2);assert.equal(entries[0].packageName,entries[1].packageName);
  assert.notEqual(entries[0].activity,entries[1].activity);
  assert.deepEqual(entries.map(a=>iconPath({...a,kind:"Mods"},"Icon.png",policy)),["Mods/engineering-dealer-menus/engineering/Icon.png","Mods/engineering-dealer-menus/dealer/Icon.png"]);
  assert.throws(()=>iconPath({kind:"Mods",id:"menu/../bad"},"Icon.png",policy));
  assert.throws(()=>iconPath({kind:"Factory",id:"Radio/extra"},"Icon.png",policy));
  assert.ok([...factory.applications,...mods.applications].every(a=>a.required===false));
});
