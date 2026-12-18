// Far Horizons geographic cell: 1/16 degree. Screen: 4 native pixels/cell,
// 16px terrain metatiles. Original assets; geographical land mask is authoritative.
const REG_SCALE=4,REG_TILE=T*REG_SCALE,REG_FRAMES=__ATLAS_FRAMES__, ART_TILE=16;
const wrapCell=x=>((x%W)+W)%W;
const regLand=(x,y)=>land(wrapCell(x),y);
const regHash=(x,y)=>{let n=Math.imul(wrapCell(x)+12345,374761393)+Math.imul(y+23456,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
const biomeRows=WORLD.biomeRle.split('/').map(row=>row.split(',').map(pair=>{let [v,n]=pair.split(':');return v.repeat(+n)}).join(''));
const shoals=new Set(WORLD.shoals);
function regionalView(){let cx=Math.round(s.x*REG_SCALE),cy=Math.round(clamp(s.y*REG_SCALE,112,H*REG_TILE-112));return {ox:cx-128,oy:cy-112,x:128,y:Math.round(s.y*REG_SCALE)-cy+112}}
function regSprite(key,x,y){const [a,b,w,h]=REG_FRAMES[key];g.drawImage(art.regionalAtlas,a,b,w,h,x,y,w,h)}
const regClass=(x,y)=>+((biomeRows[y]||'')[((x%1440)+1440)%1440]||0);
function regBiome(x,y){
 let c=regClass(x,y),lat=WORLD.topLatitude-(y+.5)*.25,lon=-180+(((x%1440)+1440)%1440+.5)*.25;
 // Real Natural Earth physical regions override visual vegetation. Coastal
 // Netherlands is predominantly plains, not randomly generated mountains.
 if(c===1)return 'ridge';if(c===2)return 'desert';if(c===3||Math.abs(lat)>67)return 'cold';
 if(lon>2.5&&lon<8&&lat>50.5&&lat<54.2)return 'plain';
 const a=Math.sin(x*.108+y*.06)+Math.cos(y*.185-x*.04)+.45*Math.sin(x*.36-y*.26);
 if(Math.abs(lat)>8&&Math.abs(lat)<32&&a<.6)return 'plain';
 if(a>-.15||Math.abs(lat)<8)return 'forest';return 'plain';
}
function regGround(x,y,X,Y){const kind=regBiome(Math.floor(x/4),Math.floor(y/4)),a=kind==='desert'?64:kind==='cold'?80:48;const u=((x*4)%16+16)%16,v=((y*4)%16+16)%16;g.drawImage(art.worldSurface,a+u,v,4,4,X,Y,4,4)}
let regPorts=null;
function regionalPortAnchors(){
 if(regPorts)return regPorts;
 regPorts=ports.map((p,i)=>{
  const px=Math.floor((p.lon+180)/WORLD.cellDegrees),py=Math.floor((WORLD.topLatitude-p.lat)/WORLD.cellDegrees),bx=Math.floor(p.x/T),by=Math.floor(p.y/T);let best=null;
  // Anchor on represented coast near this port's navigable roadstead; original
  // city coordinate remains separate for river ports.
  for(let y=by-12;y<=by+12;y++)for(let x=bx-12;x<=bx+12;x++){
   if(!regLand(x,y))continue;
   const d=Math.hypot(x-bx,y-by)+.27*Math.hypot(worldDX(x*T,px*T)/T,y-py);
   if(!best||d<best.d)best={x:wrapCell(x),y,d};
  }
  return {i,x:best?best.x*REG_TILE+REG_TILE/2:p.x*REG_SCALE,y:best?best.y*REG_TILE+REG_TILE/2:p.y*REG_SCALE,land:!!best};
 });return regPorts;
}
function drawRegional(){
 const v=regionalView(),P=REG_TILE,x0=Math.floor(v.ox/P),y0=Math.floor(v.oy/P),x1=Math.floor((v.ox+255)/P),y1=Math.floor((v.oy+223)/P);
 const phase=Math.floor(tick/18)%3;
 for(let y=Math.floor(v.oy/16);y<=Math.floor((v.oy+223)/16);y++)for(let x=Math.floor(v.ox/16);x<=Math.floor((v.ox+255)/16);x++)g.drawImage(art.worldSurface,phase*16,0,16,16,x*16-v.ox,y*16-v.oy,16,16);
 for(let ay=Math.floor(y0/4);ay<=Math.floor(y1/4);ay++)for(let ax=Math.floor(x0/4);ax<=Math.floor(x1/4);ax++){
  let all=true;for(let dy=0;dy<4;dy++)for(let dx=0;dx<4;dx++)if(!regLand(ax*4+dx,ay*4+dy))all=false;
  const kind=regBiome(ax,ay),a=kind==='desert'?64:kind==='cold'?80:48;
  if(all)g.drawImage(art.worldSurface,a,0,16,16,ax*16-v.ox,ay*16-v.oy,16,16);
  else for(let dy=0;dy<4;dy++)for(let dx=0;dx<4;dx++){let x=ax*4+dx,y=ay*4+dy;if(regLand(x,y))regGround(x,y,x*P-v.ox,y*P-v.oy)}
 }
 // Real historical tidal flats remain shallow passage cells (not invented land).
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(shoals.has(y*W+wrapCell(x))){fill(x*P-v.ox,y*P-v.oy,4,4,'#396bbd');fill(x*P-v.ox+(x+y)%2,y*P-v.oy+1,2,1,'#73c5ef')}
 // All inner and outer corners of the true coastline, from one 512-mask atlas.
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  let mask=0,bit=1;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++,bit*=2)if(regLand(x+dx,y+dy))mask|=bit;
  if(mask===0||mask===511)continue;
  g.drawImage(art.worldShore,(mask%32)*4,Math.floor(mask/32)*4,4,4,x*P-v.ox,y*P-v.oy,4,4);
 }
 const anchors=regionalPortAnchors(),factor=4;
 const isInterior=(ax,ay,w=1,h=1)=>{
  for(let dy=0;dy<h*factor;dy++)for(let dx=0;dx<w*factor;dx++)if(!regLand(ax*factor+dx,ay*factor+dy))return false;
  return !anchors.some(p=>Math.abs(worldDX(p.x/REG_SCALE,(ax*ART_TILE+w*ART_TILE/2)/REG_SCALE))*REG_SCALE<w*ART_TILE/2+9&&Math.abs(p.y-(ay*ART_TILE+h*ART_TILE/2))<h*ART_TILE/2+9)
 };
 const ax0=Math.floor(v.ox/16)-1,ay0=Math.floor(v.oy/16)-1,ax1=Math.floor((v.ox+255)/16),ay1=Math.floor((v.oy+223)/16);
 for(let y=ay0;y<=ay1;y++)for(let x=ax0;x<=ax1;x++){
  let biome=regBiome(x,y),h=regHash(x,y);
  if(biome==='forest'&&isInterior(x,y)&&h>.16)regSprite(['forestA','forestB','forestC'][Math.floor(h*3)],x*16-v.ox,y*16-v.oy);
  if(biome==='ridge'&&isInterior(x,y,2,1)&&((x+y)%2===0)&&h>.16)regSprite(h>.55?'ridgeA':'ridgeB',x*16-v.ox,y*16-v.oy);
 }
 for(const p of anchors){let X=128+worldDX(p.x/REG_SCALE,s.x)*REG_SCALE,Y=p.y-v.oy;if(X>-20&&X<276&&Y>-20&&Y<244)g.drawImage(art.harborMarker,Math.round(X)-8,Math.round(Y)-8)}
 drawShip(v.x,v.y)
}
