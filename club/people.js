// Faces for everyone at the club: drawn portraits generated from a person's id or name.
// The same person always gets the same face. Pure presentation: no game state is read
// or written here; callers pass the seed, the age and how the person is dressed.
(function(root){
"use strict";
function h(str,salt){let x=2166136261;const s=String(str)+"|"+salt;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619);}return ((x>>>0)%100000)/100000;}
const pick=(arr,r)=>arr[Math.min(arr.length-1,Math.floor(r*arr.length))];
const SKIN=["#f7d7bd","#efc6a3","#e2ad85","#c98e62","#a86f47","#7a4c2e","#5a3720"];
const HAIR=["#1d1714","#2e2019","#4a3122","#6b4428","#9a6a3c","#c89b5d","#d8b46e","#a2492a"];
const BG=["#e9efe6","#e8ecf2","#f1ebe1","#ece6f0","#e6eeee"];
// Nation shifts the likely skin tones; everyone else is varied.
const NATION_SKIN={ENG:[0,0,1,1,1,2,3,4,5],SCO:[0,0,1,1,2],IRL:[0,0,1,1,2],WAL:[0,0,1,1,2],NIR:[0,0,1,1,2],NLD:[0,1,1,2,3,5],FRA:[0,1,2,3,4,5,6],ESP:[1,2,2,3],ITA:[1,2,2,3],DEU:[0,1,1,2,4],NGA:[5,6,6],GHA:[5,6,6],JAM:[4,5,6]};
function face(seed,o={}){
  const size=o.size||48,age=o.age||28,kit=o.kit||"#1d5c38",kit2=o.kit2||"#ffffff",role=o.role||"player";
  const tones=NATION_SKIN[o.nation]||[0,1,2,3,4,5,6],skin=SKIN[pick(tones,h(seed,"skin"))];
  const grey=age>=48?Math.min(1,(age-44)/20):0,hairR=h(seed,"hair");
  let hair=pick(skin===SKIN[5]||skin===SKIN[6]?HAIR.slice(0,3):HAIR,h(seed,"hc"));if(grey>.5)hair="#9a9a96";else if(grey>0)hair="#6f6a64";
  const style=age>=40&&h(seed,"bald")<.35?"bald":pick(["short","crop","side","curly","long","buzz"],hairR);
  const beard=age>=22&&h(seed,"beard")<(role==="staff"?.45:.28),stubble=!beard&&h(seed,"stub")<.25;
  const eye=h(seed,"eye")<.15?"#3b6aa0":"#2a1d16",brow=h(seed,"brow")<.5?1.6:2.2,wide=h(seed,"wide")*2.2,jaw=13+wide;
  const mouth=h(seed,"mouth")<.5?"M27 40 Q32 43 37 40":"M27.5 40.5 Q32 42 36.5 40.5";
  const lines=age>=36?`<path d="M25 18 Q32 16.5 39 18" stroke="rgba(80,50,30,.35)" stroke-width=".8" fill="none"/>`+(age>=48?`<path d="M25.5 20.5 Q32 19 38.5 20.5" stroke="rgba(80,50,30,.3)" stroke-width=".8" fill="none"/>`:""):"";
  const H={
    short:`<path d="M${32-jaw} 26 Q${32-jaw} 10 32 10 Q${32+jaw} 10 ${32+jaw} 26 Q${32+jaw-2} 17 32 16 Q${32-jaw+2} 17 ${32-jaw} 26Z" fill="${hair}"/>`,
    crop:`<path d="M${32-jaw+1} 22 Q${32-jaw+1} 11 32 11 Q${32+jaw-1} 11 ${32+jaw-1} 22 Q32 15 ${32-jaw+1} 22Z" fill="${hair}"/>`,
    side:`<path d="M${32-jaw} 27 Q${31-jaw} 9 34 9 Q${33+jaw} 10 ${32+jaw} 25 Q${32+jaw-3} 15 26 17 Q${32-jaw+2} 20 ${32-jaw} 27Z" fill="${hair}"/>`,
    curly:[...Array(9)].map((_,i)=>{const a=Math.PI*(1.05+i*0.11),r=jaw+1.5;return `<circle cx="${(32+Math.cos(a)*r).toFixed(1)}" cy="${(25+Math.sin(a)*r).toFixed(1)}" r="4.2" fill="${hair}"/>`;}).join("")+`<ellipse cx="32" cy="15" rx="${jaw-2}" ry="5" fill="${hair}"/>`,
    long:`<path d="M${31-jaw} 34 Q${30-jaw} 9 32 9 Q${34+jaw} 9 ${33+jaw} 34 L${31+jaw} 34 Q${31+jaw} 17 32 17 Q${33-jaw} 17 ${33-jaw} 34Z" fill="${hair}"/>`,
    buzz:`<path d="M${32-jaw+1} 23 Q${32-jaw+1} 12 32 12 Q${32+jaw-1} 12 ${32+jaw-1} 23 Q32 17 ${32-jaw+1} 23Z" fill="${hair}" opacity=".55"/>`,
    bald:`<path d="M${32-jaw} 26 Q${32-jaw} 21 ${32-jaw+2} 20" stroke="${hair}" stroke-width="3" fill="none"/><path d="M${32+jaw} 26 Q${32+jaw} 21 ${32+jaw-2} 20" stroke="${hair}" stroke-width="3" fill="none"/>`};
  const body=role==="staff"
    ?`<path d="M8 64 Q10 49 32 47 Q54 49 56 64Z" fill="${kit}"/><path d="M26 47 L32 56 L38 47Z" fill="#fff"/><path d="M31 50 L33 50 L34 60 L32 62 L30 60Z" fill="${kit2}"/>`
    :role==="fan"
    ?`<path d="M8 64 Q10 49 32 47 Q54 49 56 64Z" fill="${kit}"/><path d="M20 49 Q32 54 44 49 L44 53 Q32 58 20 53Z" fill="${kit2}"/>`
    :`<path d="M8 64 Q10 49 32 47 Q54 49 56 64Z" fill="${kit}"/><path d="M27 47 Q32 52 37 47" stroke="${kit2}" stroke-width="2" fill="none"/>${o.number!=null?`<text x="32" y="62" text-anchor="middle" font-size="9" font-weight="800" fill="${kit2}" font-family="Barlow Condensed,system-ui">${o.number}</text>`:""}`;
  const bg=o.bg||pick(BG,h(seed,"bg"));
  return `<svg class="face" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="${String(o.label||"").replace(/"/g,"")}"><circle cx="32" cy="32" r="32" fill="${bg}"/><clipPath id="c${size}"><circle cx="32" cy="32" r="32"/></clipPath><g clip-path="url(#c${size})">
    <rect x="28" y="38" width="8" height="10" fill="${skin}"/>${body}
    <ellipse cx="${32-jaw}" cy="28" rx="2.4" ry="3.4" fill="${skin}"/><ellipse cx="${32+jaw}" cy="28" rx="2.4" ry="3.4" fill="${skin}"/>
    <ellipse cx="32" cy="27" rx="${jaw}" ry="15" fill="${skin}"/>
    ${style==="long"?"":H[style]}${style==="long"?H.long:""}
    ${beard?`<path d="M${32-jaw+1} 29 Q${32-jaw+2} 42 32 43.5 Q${32+jaw-2} 42 ${32+jaw-1} 29 Q${32+jaw-3} 37 32 38 Q${32-jaw+3} 37 ${32-jaw+1} 29Z" fill="${hair}" opacity=".9"/>`:stubble?`<path d="M${32-jaw+2} 31 Q32 46 ${32+jaw-2} 31 Q32 41 ${32-jaw+2} 31Z" fill="${hair}" opacity=".25"/>`:""}
    <path d="M${26.5-wide/3} 23.5 L29.5 23" stroke="${hair}" stroke-width="${brow}" stroke-linecap="round"/><path d="M34.5 23 L${37.5+wide/3} 23.5" stroke="${hair}" stroke-width="${brow}" stroke-linecap="round"/>
    <ellipse cx="${28-wide/4}" cy="27.5" rx="1.5" ry="1.7" fill="${eye}"/><ellipse cx="${36+wide/4}" cy="27.5" rx="1.5" ry="1.7" fill="${eye}"/>
    <path d="M32 28 Q31 33 30.5 34 Q32 35 33.5 34" stroke="rgba(90,50,30,.45)" stroke-width="1" fill="none"/>
    <path d="${mouth}" stroke="#8a4b3a" stroke-width="1.4" fill="none" stroke-linecap="round"/>${lines}
    ${o.glasses||h(seed,"gl")<(age>=45?.3:.06)?`<g fill="none" stroke="#333" stroke-width="1"><circle cx="${28-wide/4}" cy="27.5" r="3.4"/><circle cx="${36+wide/4}" cy="27.5" r="3.4"/><path d="M${31.4-wide/4} 27.5 L${32.6+wide/4} 27.5"/></g>`:""}
  </g></svg>`;
}
root.Faces={face};
})(typeof globalThis==="object"?globalThis:this);
