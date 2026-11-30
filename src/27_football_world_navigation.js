
/* Connect world navigation to the active Football screen, not legacy League. */
(function(){
 const domestic=vFootball;
 vFootball=function(){
   const scope=UI.worldScope||'domestic';
   if(scope!=='domestic')return vLeague();
   const h='<div class="chips">'+['domestic','world','europe'].map(x=>'<button class="'+(scope===x?'on':'')+'" data-a="worldScope" data-x="'+x+'">'+x.toUpperCase()+'</button>').join('')+'</div>';
   UI.worldCountry='NM';return h+domestic();
 };
})();
