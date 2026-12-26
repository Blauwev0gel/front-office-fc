// Run "node club/package-web.cjs" whenever the client or operations modules change.
// Keep England data and the one football engine at their existing URLs.
const {execSync}=require("node:child_process");
const BUILD=(()=>{try{return "build "+execSync("git rev-parse --short HEAD").toString().trim()+" · "+new Date().toISOString().slice(0,10);}catch(e){return "build "+new Date().toISOString().slice(0,10);}})();
const fs=require("node:fs"),path=require("node:path");
const read=name=>fs.readFileSync(path.join(__dirname,name),"utf8");
const script=name=>{
 const source=read(name);
 if(/<\/script/i.test(source))throw Error("Unsafe inline script "+name);
 return "<script>\n"+source+"\n</script>";
};
const styles=read("chair.css").replace(/url\((staff|crowd)\.webp\)/g,(_,name)=>{
 const bytes=fs.readFileSync(path.join(__dirname,name+".webp"));
 return "url(data:image/webp;base64,"+bytes.toString("base64")+")";
});
const html=read("index.html")
 .replace('<link rel="stylesheet" href="chair.css">',()=>"<style>"+styles+"</style>")
 .replace('<script src="people.js"></script>',()=>["../engine/world.cjs","../engine/club.cjs","people.js"].map(script).join("\n"))
 .replace('<script src="app.js"></script>',()=>script("app.js"));
fs.writeFileSync(path.join(__dirname,"release.html"),html.replace('<span id="buildTag">dev build</span>','<span id="buildTag">'+BUILD+'</span>'));
