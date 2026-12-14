// Runs the football world off the page so the screen stays responsive.
importScripts("engine.js","world.js","sim.js");
self.onmessage=async e=>{
  const {id,msg}=e.data;
  try{const result=await self.FrontOfficeSim.handle(msg,n=>self.postMessage({id,progress:n}));self.postMessage({id,result});}
  catch(err){self.postMessage({id,error:String(err&&err.message||err)});}
};
