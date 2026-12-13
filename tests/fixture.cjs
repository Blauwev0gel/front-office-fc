"use strict";
// Synthetic test world only; not a proposed game balance or shipped database.
module.exports=function fixture(){
 const ids=["a","b","c","d"], league={id:"ENG-X",name:"Regional test division",country:"ENG",tier:10,size:4,clubs:ids};
 const clubs=ids.map((id,i)=>({id,name:["Northport","Westfield","Eastbank","Riverside"][i],league:league.id,country:"ENG",tier:10,rating:35+i,capacity:800,players:Array.from({length:22},(_,j)=>({id:id+j,name:id+j,age:22,pos:j<3?"GK":j<10?"DF":j<17?"MF":"FW",rating:35+i+j%3,value:500,wage:10,contractEnd:2029,real:false}))}));
 return {meta:{clubCount:4},clubs,leagues:[league]};
};
