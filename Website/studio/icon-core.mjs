// Icon Studio pixel engine. All variants share a single normalized glyph.
export const TILE=99, DEFAULT_GLYPH=84;
export const PALETTES=Object.freeze({
  kia:["#7485ef","#a76cdd","#9569dc","#ce6bd9"], // provisional screenshot estimate
  hyundai:["#23e4c5","#32b6ba","#758cd7","#8763cc"] // upstream mkicon.sh normal gradient
});
export function alphaBounds(data,w,h){
  if(data.length!==w*h*4)throw Error("Invalid pixel buffer");
  let l=w,t=h,r=-1,b=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>0){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}
  if(r<0)throw Error("Artwork is fully transparent");
  return {x:l,y:t,width:r-l+1,height:b-t+1};
}
export function fitGlyph(bounds,size=DEFAULT_GLYPH,dx=0,dy=0){
  if(!Number.isFinite(size)||size<1||size>TILE||!Number.isFinite(dx)||!Number.isFinite(dy))throw Error("Invalid glyph geometry");
  const scale=size/Math.max(bounds.width,bounds.height),width=Math.max(1,Math.round(bounds.width*scale)),height=Math.max(1,Math.round(bounds.height*scale));
  return {width,height,x:Math.floor((TILE-width)/2)+Math.round(dx),y:Math.floor((TILE-height)/2)+Math.round(dy)};
}
function rgb(hex){if(!/^#[0-9a-f]{6}$/i.test(hex))throw Error("Invalid color");return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
const clamp=n=>Math.max(0,Math.min(1,n));
export function renderVariants(data,{style="original",colors=null,angle=0,count=2,disabledColor="#9993ac",disabledOpacity=.25,nightBrightness=.75,disabledNightOpacity=.4}={}){
  if(data.length!==TILE*TILE*4||![2,4].includes(count)||!["original","kia","hyundai"].includes(style))throw Error("Invalid icon options");
  if(![angle,disabledOpacity,nightBrightness,disabledNightOpacity].every(Number.isFinite))throw Error("Invalid appearance values");
  const box=alphaBounds(data,TILE,TILE),palette=(style==="original"?colors:PALETTES[style])?.map(rgb);
  if(palette&&![1,4].includes(palette.length))throw Error("Use one or four colors");
  const disabled=rgb(style==="original"?disabledColor:"#9993ac");
  if(style!=="original"){disabledOpacity=.25;nightBrightness=.75;disabledNightOpacity=.4}
  const normal=new Uint8ClampedArray(data),off=new Uint8ClampedArray(data.length),night=new Uint8ClampedArray(data.length),offNight=new Uint8ClampedArray(data.length);
  const rad=angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
  for(let y=0;y<TILE;y++)for(let x=0;x<TILE;x++){
    const i=(y*TILE+x)*4,a=data[i+3];if(!a)continue;
    const u=(x-box.x)/Math.max(1,box.width-1)-.5,v=(y-box.y)/Math.max(1,box.height-1)-.5;
    const p=clamp(u*c+v*s+.5),q=clamp(-u*s+v*c+.5);
    for(let k=0;k<3;k++){
      if(palette)normal[i+k]=palette.length===1?palette[0][k]:(1-q)*((1-p)*palette[0][k]+p*palette[1][k])+q*((1-p)*palette[2][k]+p*palette[3][k]);
      off[i+k]=offNight[i+k]=disabled[k];night[i+k]=normal[i+k]*clamp(nightBrightness);
    }
    off[i+3]=a*clamp(disabledOpacity);night[i+3]=a;offNight[i+3]=a*clamp(disabledNightOpacity);
  }
  return {"icon.png":normal,"icon_disabled.png":off,...(count===4?{"icon_night.png":night,"icon_disabled_night.png":offNight}:{})};
}
