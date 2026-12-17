// Far Horizons native regional sailing viewport. Navigation and collision stay in logical T=4 coordinates.
// All terrain artwork is cropped 1:1 from the existing original coastal illustration, not drawn in code.
const REG_SCALE=4, REG_TILE=T*REG_SCALE, REG_FRAMES=__ATLAS_FRAMES__;
const wrapCell=x=>((x%W)+W)%W;
const regLand=(x,y)=>land(wrapCell(x),y);
const regHash=(x,y)=>{let n=Math.imul(wrapCell(x)+12345,374761393)+Math.imul(y+23456,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
function regionalView(){
 let cx=Math.round(s.x*REG_SCALE),cy=Math.round(clamp(s.y*REG_SCALE,112,H*REG_TILE-112));
 return {ox:cx-128,oy:cy-112,x:128,y:Math.round(s.y*REG_SCALE)-cy+112};
}
function regSprite(key,x,y){
 const [a,b,w,h]=REG_FRAMES[key];g.drawImage(art.regionalAtlas,a,b,w,h,x,y,w,h);
}
function regGround(x,y,X,Y){
 // Texture anchored to integer terrain grid, no scrolling shimmer.
 regSprite('meadow',X,Y);
}
let regPorts=null;
function regionalPortAnchors(){
 if(regPorts)return regPorts;
 regPorts=ports.map((p,i)=>{
  const px=Math.floor((p.lon+180)/WORLD.cellDegrees),py=Math.floor((WORLD.topLatitude-p.lat)/WORLD.cellDegrees);
  const bx=Math.floor(p.x/T),by=Math.floor(p.y/T);
  // Visual settlement goes on the closest land to the actual berth and historical coordinate.
  // Keep actual navigable berth, arrival radius, routing and docking untouched.
  let best=null;
  for(let y=by-5;y<=by+5;y++)for(let x=bx-5;x<=bx+5;x++){
   if(!regLand(x,y))continue;
   const d=Math.hypot(x-bx,y-by)+.16*Math.hypot(worldDX(x*T,px*T)/T,y-py);
   if(!best||d<best.d)best={x:wrapCell(x),y,d};
  }
  return {i,x:best?best.x*REG_TILE+REG_TILE/2:p.x*REG_SCALE,y:best?best.y*REG_TILE+REG_TILE/2:p.y*REG_SCALE,land:!!best};
 });
 return regPorts;
}
function regBiome(x,y){
 // Smooth, deterministic terrain bands; no periodic single-tree dots. Placeholder terrain distribution,
 // not historically surveyed elevation or vegetation. Regional ecology varies by latitude.
 const lat=WORLD.topLatitude-(y+.5)*WORLD.cellDegrees;
 let a=Math.sin(x*.108+y*.06)+Math.cos(y*.185-x*.04)+.45*Math.sin(x*.36-y*.26);
 let b=Math.cos(x*.167+y*.105)+Math.sin(y*.27-x*.05);
 const lon=-180+(wrapCell(x)+.5)*WORLD.cellDegrees;
 if(lon>-10&&lon<1&&lat>35&&lat<44){
  if(lon>-7.8&&lat>36.7&&(a+b*.45>-.1||lat>40))return 'ridge';
  if(lat>38.2&&a+b*.25>-.8)return 'forest';
 }
 if(Math.abs(lat)>65)return 'plain';
 if(b>.68)return 'ridge';
 if(a>-.45&&Math.abs(lat)<63&&!(Math.abs(lat)>15&&Math.abs(lat)<30&&b<.5))return 'forest';
 return 'plain';
}
function drawRegional(){
 const v=regionalView(),P=REG_TILE,x0=Math.floor(v.ox/P),y0=Math.floor(v.oy/P);
 const x1=Math.floor((v.ox+255)/P),y1=Math.floor((v.oy+223)/P);
 // Render just visible viewport + overhanging assets. Water phase stable in world coordinates.
 for(let y=Math.floor(v.oy/32);y<=Math.floor((v.oy+223)/32);y++)for(let x=Math.floor(v.ox/32);x<=Math.floor((v.ox+255)/32);x++)regSprite('sea',x*32-v.ox,y*32-v.oy);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const X=x*P-v.ox,Y=y*P-v.oy;
  if(regLand(x,y))regGround(x,y,X,Y);
 }
 // Use actual neighbor topology (including seam wrap), clip shore art to blocked cells.
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  if(!regLand(x,y))continue;
  const X=x*P-v.ox,Y=y*P-v.oy;
  const N=!regLand(x,y-1),E=!regLand(x+1,y),S=!regLand(x,y+1),W0=!regLand(x-1,y);
  if(N)regSprite('shoreN',X,Y);
  if(W0)regSprite('shoreW',X,Y);
  if(E)regSprite('shoreE',X+P-6,Y);
  if(S)regSprite('shoreS',X,Y+P-6);
  // Concave inside corners are small cropped fragments of the same coast art.
  const [a,b]=REG_FRAMES.shoreS;
  for(const [dx,dy,edge1,edge2] of [[-1,-1,W0,N],[1,-1,E,N],[-1,1,W0,S],[1,1,E,S]]){
   if(!edge1&&!edge2&&!regLand(x+dx,y+dy))g.drawImage(art.regionalAtlas,a+4,b,5,5,X+(dx<0?0:P-5),Y+(dy<0?0:P-5),5,5);
  }
 }
 const anchors=regionalPortAnchors(),portCells=new Set(anchors.map(p=>Math.floor(p.x/P)+','+Math.floor(p.y/P)));
 const inland=(x,y)=>regLand(x,y)&&regLand(x-1,y)&&regLand(x+1,y)&&regLand(x,y-1)&&regLand(x,y+1)&&!portCells.has(wrapCell(x)+','+y);
 // Adjacent forest tiles are actual native forest patches, grouped in a biome.
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  if(inland(x,y)&&regBiome(x,y)==='forest')regSprite(['forestA','forestB','forestC'][Math.floor(regHash(x,y)*3)],x*P-v.ox,y*P-v.oy);
 }
 // Mountain clusters are intact original mountain compositions at natural 32×21 / 31×17.
 // Only draw on an entirely inland 2×2 patch. No overlap into navigable water.
 for(let y=y0-2;y<=y1;y++)for(let x=x0-2;x<=x1;x++){
  if(wrapCell(x)%2||((y+Math.floor(wrapCell(x)/2))%2!==0)||regBiome(x,y)!=='ridge'||regHash(x,y)<.12)continue;
  if([[0,0],[1,0],[0,1],[1,1]].every(([dx,dy])=>inland(x+dx,y+dy)))regSprite(regHash(x,y)<.5?'ridgeA':'ridgeB',x*P-v.ox+3,y*P-v.oy);
 }
 for(const p of anchors){
  let X=128+worldDX(p.x/REG_SCALE,s.x)*REG_SCALE,Y=p.y-v.oy;
  if(X>-20&&X<276&&Y>-20&&Y<244)regSprite('port',Math.round(X)-9,Math.round(Y)-10);
 }
 drawShip(v.x,v.y);
}
