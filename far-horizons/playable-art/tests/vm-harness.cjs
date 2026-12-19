const {createCanvas,Image}=require('@napi-rs/canvas');
const fs=require('fs'),vm=require('vm'),assert=require('assert');
async function loadGame(file) {
 const canvas=createCanvas(256,224),elements={game:canvas},listeners={};
 function elem(){return {hidden:false,textContent:'',dataset:{},children:[],classList:{add(){},remove(){}},append(b){this.children.push(b)},setAttribute(){},click(){if(this.onclick)this.onclick()},addEventListener(){},querySelectorAll(){return []},setPointerCapture(){},hasPointerCapture(){return true},contains(e){return this.children.includes(e)}}}
 const document={getElementById(id){return elements[id]??=elem()},createElement(tag){return tag==='canvas'?createCanvas(256,224):elem()},addEventListener(k,f){listeners[k]=f}};
 elements.loading=elem();
 const window={addEventListener(k,f){listeners[k]=f}};let raf;
 class Img extends Image{set src(s){super.src=Buffer.from(s.split(',')[1],'base64')}get src(){return super.src}}
 const store=new Map(),localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
 const context={document,window,Image:Img,requestAnimationFrame:f=>raf=f,console,localStorage,confirm:()=>true};
 vm.createContext(context);
 const html=fs.readFileSync(file,'utf8');
 const source=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 vm.runInContext(source.replace('window.FH={','window.FH={simulate:n=>{for(let i=0;i<n;i++)update()},rawPeople:peopleByScene,rooms:ROOMS,doors:DOORS,'),context);
 for(let i=0;i<200&&!elements.loading.hidden;i++)await new Promise(r=>setTimeout(r,10));
 assert(elements.loading.hidden,elements.loading.textContent);
 const F=window.FH;let frame=0;
 function advance(n){F.simulate(n);F.draw()}
 function press(k,n){listeners.keydown({key:k,preventDefault(){}});advance(n);listeners.keyup({key:k});advance(1)}
 function pointer(dir,n){let el=elements.pad.children.find(x=>x.dataset.dir===dir);assert(el);el.onpointerdown({pointerId:1,preventDefault(){}});advance(n);el.onpointerup();advance(1)}
 function dialog(){let n=0;while(F.state.dialog&&n++<12)F.interact();assert(n<12)}
 function choose(label){let m=F.menu();let i=m.items.findIndex(p=>p[0].includes(label));assert(i>=0,JSON.stringify(m.items.map(p=>p[0]))+' missing '+label);F.state.sel=i;F.interact()}
 function snap(file){F.draw();fs.writeFileSync(file,canvas.toBuffer('image/png'))}
 return {F,canvas,advance,press,pointer,dialog,choose,snap,listeners,elements};
}
module.exports={loadGame};
