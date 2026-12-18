// Far Horizons original 8-pixel UI font. Each glyph fits one 8x8 cell.
// Seven deliberately drawn bitmap rows, with room for an eighth descender.
const FH_FONT={
'A':['01110','10001','10001','11111','10001','10001','10001'],
'B':['11110','10001','10001','11110','10001','10001','11110'],
'C':['01111','10000','10000','10000','10000','10000','01111'],
'D':['11110','10001','10001','10001','10001','10001','11110'],
'E':['11111','10000','10000','11110','10000','10000','11111'],
'F':['11111','10000','10000','11110','10000','10000','10000'],
'G':['01111','10000','10000','10111','10001','10001','01111'],
'H':['10001','10001','10001','11111','10001','10001','10001'],
'I':['11111','00100','00100','00100','00100','00100','11111'],
'J':['00111','00010','00010','00010','00010','10010','01100'],
'K':['10001','10010','10100','11000','10100','10010','10001'],
'L':['10000','10000','10000','10000','10000','10000','11111'],
'M':['10001','11011','10101','10101','10001','10001','10001'],
'N':['10001','11001','11001','10101','10011','10011','10001'],
'O':['01110','10001','10001','10001','10001','10001','01110'],
'P':['11110','10001','10001','11110','10000','10000','10000'],
'Q':['01110','10001','10001','10001','10101','10010','01101'],
'R':['11110','10001','10001','11110','10100','10010','10001'],
'S':['01111','10000','10000','01110','00001','00001','11110'],
'T':['11111','00100','00100','00100','00100','00100','00100'],
'U':['10001','10001','10001','10001','10001','10001','01110'],
'V':['10001','10001','10001','10001','01010','01010','00100'],
'W':['10001','10001','10001','10101','10101','11011','10001'],
'X':['10001','10001','01010','00100','01010','10001','10001'],
'Y':['10001','10001','01010','00100','00100','00100','00100'],
'Z':['11111','00001','00010','00100','01000','10000','11111'],
'a':['00000','00000','01110','00001','01111','10001','01111'],
'b':['10000','10000','10110','11001','10001','10001','11110'],
'c':['00000','00000','01111','10000','10000','10000','01111'],
'd':['00001','00001','01101','10011','10001','10001','01111'],
'e':['00000','00000','01110','10001','11111','10000','01111'],
'f':['00111','01000','11110','01000','01000','01000','01000'],
'g':['00000','00000','01111','10001','10001','01111','00001','11110'],
'h':['10000','10000','10110','11001','10001','10001','10001'],
'i':['00100','00000','01100','00100','00100','00100','01110'],
'j':['00010','00000','00110','00010','00010','00010','10010','01100'],
'k':['10000','10000','10010','10100','11000','10100','10010'],
'l':['01100','00100','00100','00100','00100','00100','01110'],
'm':['00000','00000','11010','10101','10101','10101','10101'],
'n':['00000','00000','10110','11001','10001','10001','10001'],
'o':['00000','00000','01110','10001','10001','10001','01110'],
'p':['00000','00000','11110','10001','10001','11110','10000','10000'],
'q':['00000','00000','01111','10001','10001','01111','00001','00001'],
'r':['00000','00000','10110','11001','10000','10000','10000'],
's':['00000','00000','01111','10000','01110','00001','11110'],
't':['01000','01000','11110','01000','01000','01000','00111'],
'u':['00000','00000','10001','10001','10001','10011','01101'],
'v':['00000','00000','10001','10001','10001','01010','00100'],
'w':['00000','00000','10001','10001','10101','10101','01010'],
'x':['00000','00000','10001','01010','00100','01010','10001'],
'y':['00000','00000','10001','10001','10001','01111','00001','11110'],
'z':['00000','00000','11111','00010','00100','01000','11111'],
'0':['01110','10001','10011','10101','11001','10001','01110'],
'1':['00100','01100','00100','00100','00100','00100','01110'],
'2':['01110','10001','00001','00010','00100','01000','11111'],
'3':['11110','00001','00001','01110','00001','00001','11110'],
'4':['00010','00110','01010','10010','11111','00010','00010'],
'5':['11111','10000','10000','11110','00001','00001','11110'],
'6':['01110','10000','10000','11110','10001','10001','01110'],
'7':['11111','00001','00010','00100','01000','01000','01000'],
'8':['01110','10001','10001','01110','10001','10001','01110'],
'9':['01110','10001','10001','01111','00001','00001','01110'],
' ':[],'.':['00000','00000','00000','00000','00000','00100','00100'],
',':['00000','00000','00000','00000','00000','00100','00100','01000'],
':':['00000','00000','00100','00100','00000','00100','00100'],
';':['00000','00000','00100','00000','00000','00100','00100','01000'],
'!':['00100','00100','00100','00100','00100','00000','00100'],
'?':['01110','10001','00001','00010','00100','00000','00100'],
'/':['00001','00001','00010','00100','01000','10000','10000'],
'-':['00000','00000','00000','11111'],
'+':['00000','00100','00100','11111','00100','00100'],
'(' :['00010','00100','01000','01000','01000','00100','00010'],
')' :['01000','00100','00010','00010','00010','00100','01000'],
"'":['00100','00100','01000'],
'"':['01010','01010'],
'&':['01100','10010','10100','01000','10101','10010','01101'],
'%':['11001','11010','00100','01000','10110','00110'],
'=':['00000','00000','11111','00000','11111'],
'>' :['10000','01000','00100','00010','00100','01000','10000'],
'<' :['00010','00100','01000','10000','01000','00100','00010'],
'·':['00000','00000','00000','00100'],
};
// BG3-inspired four slots: transparent + ink + paper + highlight. RGB555-expanded.
const FH_UI={ink:'#291908',paper:'#e6d6ad',light:'#f7efde',advance:8};
function fhString(t){return String(t).replace(/[’‘]/g,"'").replace(/[–—]/g,'-').normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function fhText(t,x,y,col=FH_UI.ink){t=fhString(t);g.fillStyle=col;for(let i=0;i<t.length;i++){let glyph=FH_FONT[t[i]]??FH_FONT['?'];glyph.forEach((row,j)=>{for(let k=0;k<6;k++)if(row[[0,1,2,2,3,4][k]]==='1')g.fillRect(x+1+i*8+k,y+j,1,1)})}}
function fhWrap(t,max){let out=[],line='';for(let word of fhString(t).split(/\s+/)){while(word.length>max){if(line){out.push(line);line=''}out.push(word.slice(0,max));word=word.slice(max)}if(line&&line.length+word.length+1>max){out.push(line);line=''}line+=(line?' ':'')+word;}if(line)out.push(line);return out.length?out:[''];}
// 8x8 9-slice tiles, transparent outer notch; original double-rule nautical stationery.
// Each of these nine 8x8 tiles is hand-authored from the shared four-slot palette.
// A square manuscript border with inset light dashes, not a copied game frame.
const FH_FRAME=[
 ['..IIIIII','.ILLLLLL','ILIIIIII','ILIPPPPP','ILIPPPPP','ILIPLPPP','ILIPPPPP','ILIPPPPP'],
 ['IIIIIIII','LLLLLLLL','IIIIIIII','PPPPPPPP','PPPPPPPP','LLLPPPPP','PPPPPPPP','PPPPPPPP'],
 ['IIIIII..','LLLLLLI.','IIIIILII','PPPPPIII','PPPPPIII','PPPLPIII','PPPPPIII','PPPPPIII'],
 ['ILIPPPPP','ILIPPPPP','ILIPPPPP','ILIPPPPP','ILIPPPPP','ILIPLPPP','ILIPPPPP','ILIPPPPP'],
 ['PPPPPPPP','PPPPPPPP','PPPPPPPP','PPPPPPPP','PPPPPPPP','PPPPPPPP','PPPPPPPP','PPPPPPPP'],
 ['PPPPPIII','PPPPPIII','PPPLPIII','PPPPPIII','PPPPPIII','PPPPPIII','PPPPPIII','PPPPPIII'],
 ['ILIPPPPP','ILIPPPPP','ILIPPLPP','ILIPPPPP','ILIIIIII','ILLLLLLL','.IIIIIII','..IIIIII'],
 ['PPPPPPPP','PPPPPPPP','PPPLLLPP','PPPPPPPP','IIIIIIII','LLLLLLLL','IIIIIIII','IIIIIIII'],
 ['PPPPPIII','PPPPPIII','PPLPPIII','PPPPPIII','IIIIILII','LLLLLLII','IIIIIIII','IIIIIII.']
];
let fhFrameAtlas=null;
function fhFrame(x,y,w,h){if(!fhFrameAtlas){fhFrameAtlas=document.createElement('canvas');fhFrameAtlas.width=24;fhFrameAtlas.height=24;let q=fhFrameAtlas.getContext('2d');const colors={I:FH_UI.ink,L:FH_UI.light,P:FH_UI.paper};FH_FRAME.forEach((tile,i)=>tile.forEach((row,j)=>[...row].forEach((v,k)=>{if(v!=='.'){q.fillStyle=colors[v];q.fillRect(i%3*8+k,Math.floor(i/3)*8+j,1,1)}})))}for(let yy=0;yy<h;yy+=8)for(let xx=0;xx<w;xx+=8){let sx=xx===0?0:xx===w-8?16:8,sy=yy===0?0:yy===h-8?16:8;g.drawImage(fhFrameAtlas,sx,sy,8,8,x+xx,y+yy,8,8)}}
function fhChoice(label,x,y,w,active){if(active){fill(x,y-3,w,13,FH_UI.light);fill(x,y-3,2,13,FH_UI.ink);fhText('>',x+4,y)}fhText(label,x+16,y)}
function fhMenu(){let m=menu();if(s.menu==='chart'){fhChart();return;}if(s.menu==='dock'){fhDock(m);return;}const info=m.lines.flatMap(v=>fhWrap(v,28));const labels=m.items.map(v=>fhWrap(v[0],26));let total=labels.reduce((n,a)=>n+a.length,0);let statCount=info.length;const maxRows=Math.max(2,Math.floor((192-24-statCount*16-(statCount?8:0))/16));let first=0;while(labels.slice(first,s.sel+1).reduce((n,a)=>n+a.length,0)>maxRows&&first<s.sel)first++;let shown=[],n=0;for(let i=first;i<labels.length;i++){if(n+labels[i].length>maxRows)break;shown.push(i);n+=labels[i].length;}const h=24+statCount*16+(statCount?8:0)+n*16+8;const y=216-h;fhFrame(8,y,240,h);fhText(m.title,16,y+8);fill(16,y+20,224,1,FH_UI.ink);let yy=y+24;for(let v of info.slice(0,statCount)){fhText(v,16,yy);yy+=16}if(statCount){fill(16,yy-3,224,1,FH_UI.ink);yy+=8}for(let i of shown){let a=labels[i];a.forEach((v,j)=>{if(j===0)fhChoice(v,16,yy,224,s.sel===i);else{if(s.sel===i)fill(18,yy-3,222,13,FH_UI.light);fhText(v,32,yy)}yy+=16})}if(first||shown[shown.length-1]<labels.length-1){const page=(s.sel+1)+'/'+labels.length;fhText(page,240-page.length*8,y+8)} }
function fhDock(m){
 // The status ledger and the command list occupy distinct columns.
 const y=96;fhFrame(8,y,240,120);fhText('Harbour master',16,y+8);fill(16,y+20,224,1,FH_UI.ink);fill(88,y+24,1,88,FH_UI.ink);
 const stats=[['Food',s.food+'/24'],['Crew',String(s.crew)],['Hull',s.hull+'/100']];stats.forEach(([k,v],i)=>{fhText(k,16,y+24+i*32);fhText(v,16,y+40+i*32)});
 const display=['Set sail','World passage','Buy 5 food (20g)','Hire crew (15g)','Close'];for(let i=0;i<m.items.length;i++)fhChoice(display[i],96,y+28+i*16,144,s.sel===i);
}
function fhChart(){fhFrame(8,8,240,208);const from=fhWrap('From: '+ports[s.port].name,28);const to=fhWrap(s.destination!==null?'To: '+ports[s.destination].name:'Gold: ports  White: ship',28);const cx=16,cy=48,cw=224,ch=88-(to.length-1)*8;fhText('World chart',16,16);from.forEach((l,i)=>fhText(l,16,24+i*8));if(!chartArt){chartArt=document.createElement('canvas');chartArt.width=720;chartArt.height=314;let q=chartArt.getContext('2d'),im=q.createImageData(720,314);for(let y=0;y<314;y++)for(let x=0;x<720;x++){let k=(y*720+x)*4,c=land(Math.floor((x+.5)*W/720),Math.floor((y+.5)*H/314))?[74,156,81]:[49,89,165];im.data.set([...c,255],k)}q.putImageData(im,0,0)}g.drawImage(chartArt,cx,cy,cw,ch);const pr=p=>[Math.round(cx+p.x/worldWidth*cw),Math.round(cy+p.y/worldHeight*ch)];for(let p of ports){let [x,y]=pr(p);fill(x,y,1,1,'#ffcf58')}let [x,y]=pr(s.scene==='regional'?s:ports[s.port]);fill(x-1,y-1,3,3,'#fff8ea');if(s.destination!==null&&ports[s.destination]){let [a,b]=pr(ports[s.destination]);fill(a-1,b-1,3,3,'#f8a55a')}to.forEach((l,i)=>fhText(l,16,cy+ch+8+i*8));fhChoice(s.scene==='regional'?'Plot course':'Sail world',16,160,224,s.sel===0);fhChoice('Close',16,176,224,s.sel===1);fhText('A Select    B Back',16,200)}
// Same dialogue actions, callbacks and pages; reflow long lines into smaller pages.
const fhSpeakOriginal=speak;
speak=function(who,pages,after){let portrait=who==='Harbour Helper'||who==='Merchant'||who==='Navigator';let max=portrait?19:28;let paged=pages.flatMap(p=>{let lines=fhWrap(p,max);let o=[];for(let i=0;i<lines.length;i+=2)o.push(lines.slice(i,i+2).join('\n'));return o});fhSpeakOriginal(who,paged,after)};
dialoguePaper=function(d){let portrait=d.who==='Harbour Helper'||d.who==='Merchant'?art.merchantPortrait:d.who==='Navigator'?art.navigatorPortrait:null;const x=8,y=152;fhFrame(x,y,240,64);let tx=16;if(portrait){fhFrame(8,128,72,88);g.drawImage(portrait,12,132,64,80);tx=88;}fhText(d.who,tx,y+8);fill(tx,y+19,240-tx,1,FH_UI.ink);let lines=d.pages[d.index].split('\n');lines.forEach((l,i)=>fhText(l,tx,y+24+i*16));fill(232,208,5,1,FH_UI.ink);fill(233,209,3,1,FH_UI.ink);fill(234,210,1,1,FH_UI.ink)};
