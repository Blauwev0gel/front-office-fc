// Real 0.125-degree land/water grid. Art occupies larger separate 16px cells.
// 4x screen projection retains original physical world size and movement.
const REG_SCALE=4,REG_TILE=T*REG_SCALE,REG_FRAMES=__ATLAS_FRAMES__, ART_TILE=16;
const wrapCell=x=>((x%W)+W)%W;
const regLand=(x,y)=>land(wrapCell(x),y);
const regHash=(x,y)=>{let n=Math.imul(wrapCell(x)+12345,374761393)+Math.imul(y+23456,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
function regionalView(){let cx=Math.round(s.x*REG_SCALE),cy=Math.round(clamp(s.y*REG_SCALE,112,H*REG_TILE-112));return {ox:cx-128,oy:cy-112,x:128,y:Math.round(s.y*REG_SCALE)-cy+112}}
function regSprite(key,x,y){const [a,b,w,h]=REG_FRAMES[key];g.drawImage(art.regionalAtlas,a,b,w,h,x,y,w,h)}
function regGround(x,y,X,Y){const [a,b]=REG_FRAMES.meadow;const u=((x*REG_TILE)%16+16)%16,v=((y*REG_TILE)%16+16)%16;g.drawImage(art.regionalAtlas,a+u,b+v,REG_TILE,REG_TILE,X,Y,REG_TILE,REG_TILE)}
let regPorts=null;
function regionalPortAnchors(){
 if(regPorts)return regPorts;
 regPorts=ports.map((p,i)=>{
  const px=Math.floor((p.lon+180)/WORLD.cellDegrees),py=Math.floor((WORLD.topLatitude-p.lat)/WORLD.cellDegrees),bx=Math.floor(p.x/T),by=Math.floor(p.y/T);let best=null;
  for(let y=by-24;y<=by+24;y++)for(let x=bx-24;x<=bx+24;x++){
   if(!regLand(x,y))continue;
   const d=Math.hypot(x-bx,y-by)+.16*Math.hypot(worldDX(x*T,px*T)/T,y-py);
   if(!best||d<best.d)best={x:wrapCell(x),y,d};
  }
  return {i,x:best?best.x*REG_TILE+REG_TILE/2:p.x*REG_SCALE,y:best?best.y*REG_TILE+REG_TILE/2:p.y*REG_SCALE,land:!!best};
 });return regPorts;
}
function regBiome(x,y){
 const lat=WORLD.topLatitude-(y+.5)*.5,lon=-180+(x+.5)*.5;
 let a=Math.sin(x*.108+y*.06)+Math.cos(y*.185-x*.04)+.45*Math.sin(x*.36-y*.26),b=Math.cos(x*.167+y*.105)+Math.sin(y*.27-x*.05);
 if(lon>-10&&lon<1&&lat>35&&lat<44){if(lon>-7.8&&lat>36.7&&(a+b*.45>-.1||lat>40))return 'ridge';if(lat>38.2&&a+b*.25>-.8)return 'forest'}
 if(Math.abs(lat)>65)return 'plain';if(b>.8)return 'ridge';
 if(a>-.25&&Math.abs(lat)<63&&!(Math.abs(lat)>15&&Math.abs(lat)<30&&b<.5))return 'forest';return 'plain'
}
function drawRegional(){
 const v=regionalView(),P=REG_TILE,x0=Math.floor(v.ox/P),y0=Math.floor(v.oy/P),x1=Math.floor((v.ox+255)/P),y1=Math.floor((v.oy+223)/P);
 for(let y=Math.floor(v.oy/32);y<=Math.floor((v.oy+223)/32);y++)for(let x=Math.floor(v.ox/32);x<=Math.floor((v.ox+255)/32);x++)regSprite('sea',x*32-v.ox,y*32-v.oy);
 for(let ay=Math.floor(y0/4);ay<=Math.floor(y1/4);ay++)for(let ax=Math.floor(x0/4);ax<=Math.floor(x1/4);ax++){
  let all=true;for(let dy=0;dy<4;dy++)for(let dx=0;dx<4;dx++)if(!regLand(ax*4+dx,ay*4+dy))all=false;
  if(all)regSprite('meadow',ax*16-v.ox,ay*16-v.oy);
  else for(let dy=0;dy<4;dy++)for(let dx=0;dx<4;dx++){let x=ax*4+dx,y=ay*4+dy;if(regLand(x,y))regGround(x,y,x*P-v.ox,y*P-v.oy)}
 }
 // A narrow shoreline follows every 4px geographic cell. A pale waterline is
 // sampled from original coastal foam; short rock segments only at rocky edges.
 const foam=REG_FRAMES.foam,rock=REG_FRAMES.rock;
 for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++){
  if(!regLand(x,y))continue;const X=x*P-v.ox,Y=y*P-v.oy;
  for(const [dx,dy,rot] of [[0,1,0],[-1,0,Math.PI/2],[0,-1,Math.PI],[1,0,-Math.PI/2]]){
   if(regLand(x+dx,y+dy))continue;
   g.save();g.translate(X+P/2,Y+P/2);g.rotate(rot);
   g.drawImage(art.regionalAtlas,...foam,-P/2,P/2,P,1);
   if(regHash(x,y)>.77||(!regLand(x+1,y+dy)||!regLand(x-1,y+dy))&&regHash(x,y)>.53)
    g.drawImage(art.regionalAtlas,...rock,-P/2,P/2-2,P,2);
   g.restore();
  }
 }
 const anchors=regionalPortAnchors(),factor=ART_TILE/P;
 const isInterior=(ax,ay,w=1,h=1)=>{
  for(let dy=0;dy<h*factor;dy++)for(let dx=0;dx<w*factor;dx++)if(!regLand(ax*factor+dx,ay*factor+dy))return false;
  return !anchors.some(p=>Math.abs(worldDX(p.x/REG_SCALE,(ax*ART_TILE+w*ART_TILE/2)/REG_SCALE))*REG_SCALE<w*ART_TILE/2+9&&Math.abs(p.y-(ay*ART_TILE+h*ART_TILE/2))<h*ART_TILE/2+9)
 };
 const ax0=Math.floor(v.ox/16)-1,ay0=Math.floor(v.oy/16)-1,ax1=Math.floor((v.ox+255)/16),ay1=Math.floor((v.oy+223)/16);
 for(let y=ay0;y<=ay1;y++)for(let x=ax0;x<=ax1;x++){
  let biome=regBiome(((x%(W/factor))+W/factor)%(W/factor),y),h=regHash(x,y);
  if(biome==='forest'&&isInterior(x,y))regSprite(['forestA','forestB','forestC'][Math.floor(h*3)],x*16-v.ox,y*16-v.oy);
  if(biome==='ridge'&&isInterior(x,y,2,1)&&((x+y)%2===0)&&h>.16)regSprite(h>.55?'ridgeA':'ridgeB',x*16-v.ox,y*16-v.oy);
 }
 for(const p of anchors){let X=128+worldDX(p.x/REG_SCALE,s.x)*REG_SCALE,Y=p.y-v.oy;if(X>-20&&X<276&&Y>-20&&Y<244)regSprite('port',Math.round(X)-9,Math.round(Y)-10)}
 drawShip(v.x,v.y)
}
