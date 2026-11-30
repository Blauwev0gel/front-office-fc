'use strict';
/* ================= CORE: state, rng, helpers, data ================= */
let S = null;               // the one game state
const $ = s => document.querySelector(s);
function rnd(){ S.rs=(S.rs+0x6D2B79F5)|0; let t=S.rs; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const rf=(a,b)=>a+rnd()*(b-a);
const pick=a=>a[Math.floor(rnd()*a.length)];
const chance=p=>rnd()<p;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function gauss(){ let u=0; while(!u)u=rnd(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*rnd()); }
function wpick(arr,wf){ let tot=0; const ws=arr.map(x=>{const w=Math.max(0,wf(x)||0); tot+=w; return w;}); if(tot<=0) return null; let r=rnd()*tot; for(let i=0;i<arr.length;i++){ r-=ws[i]; if(r<=0) return arr[i]; } return arr[arr.length-1]; }
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function uid(p){ return p+(S.nid++); }
function hash(s){ let h=2166136261; s=String(s); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619);} return h>>>0; }
function hrand(seed){ let t=(hash(seed)+0x6D2B79F5)|0; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }
function money(n){ const s=n<0?'-':''; n=Math.abs(Math.round(n)); return s+'£'+(n>=1e6?(n/1e6).toFixed(n>=1e7?1:2)+'m':n>=1e3?(n/1e3).toFixed(n>=1e5?0:1)+'k':n); }
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sum=(a,f=x=>x)=>a.reduce((s,x)=>s+f(x),0);
const avg=(a,f=x=>x)=>a.length?sum(a,f)/a.length:0;
const sign=n=>n>0?'+'+n:''+n;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);

/* ---------- names & places ---------- */
const MFN='John James David Robert Michael William Richard Thomas Paul Mark Gary Steven Ian Neil Alan Kevin Lee Darren Stuart Graham Colin Barry Keith Terry Martin Andy Peter Simon Craig Wayne Dean Ryan Jamie Danny Carl Tony Nigel Derek Ray Stan Frank Harry George Alfie Billy Joe Sam Ben Tom Jack Luke Chris Matt Adam Liam Owen Glen Phil Ron Vic Les Jimmy Bobby Eddie Dougie Rory Callum Kieran Shaun Ross Gordon Duncan Fraser Ewan Hamish Declan Ciaran Niall Conor Marco Luca Henrik Lars Jan Pieter Didier Sven Dragan Milan Tomas'.split(' ');
const FFN='Mary Susan Margaret Linda Patricia Elizabeth Karen Sarah Helen Julie Alison Claire Fiona Jane Ann Joan Carol Diane Sandra Wendy Tracey Nicola Emma Louise Rachel Joanne Lisa Amanda Kate Lucy Sophie Grace Ellie Hannah Amy Beth Rose Iris Edith Agnes Moira Shona Kirsty Morag Eileen Bridget Siobhan Gemma Kelly Laura Megan Chloe Olivia Isla Freya Harriet Imogen'.split(' ');
const SUR='Smith Jones Taylor Brown Wilson Evans Thomas Johnson Roberts Walker Wright Robinson Thompson White Hughes Edwards Green Hall Wood Harris Lewis Martin Jackson Clarke Clark Turner Hill Scott Cooper Morris Ward Moore King Watson Baker Harrison Morgan Patel Young Allen Mitchell James Anderson Phillips Lee Bell Parker Davis Kelly Shaw Bennett Cook Carter Murphy Richardson Bailey Collins Hughes Price Murray Fraser Campbell Stewart Reid Ross Gray Hamilton Kerr Burns Dunn Doyle Byrne Quinn Nolan Gallagher Fletcher Hartley Ashworth Brennan Crossley Haworth Pickering Lumb Sutcliffe Tattersall Whitworth Ormerod Holroyd Greenwood Booth Barraclough Kershaw Duckworth Pilling Nuttall Ramsbottom Thorne Blackwood Calloway Fenwick Garside Hollins Marchbank Pennock Rushworth Stainthorpe Varley Wainwright Yardley'.split(' ');
const TOWNS=[
['Calderton',9,'W'],['Ashbury',4,'N'],['Brackenford',5,'E'],['Dunmore',3,'N'],['Eskbridge',6,'S'],['Fellhaven',3,'N'],['Garrowby',4,'E'],['Holmfirth Vale',5,'W'],['Irwell',7,'W'],['Jarrowgate',6,'E'],
['Kettlewick',3,'N'],['Langstone',5,'S'],['Marsden Bay',4,'E'],['Northcliffe',8,'N'],['Oakhampton',5,'S'],['Penmarsh',4,'W'],['Queensferry',6,'N'],['Ravensworth',5,'E'],['Saltburn Cross',4,'E'],['Thornbury',6,'S'],
['Ulverdale',3,'W'],['Varnham',5,'S'],['Wexley',6,'S'],['Yarborough',4,'E'],['Aldermoor',5,'N'],['Blackstone',7,'W'],['Coldharbour',4,'S'],['Denholme',3,'W'],['Elmswell',4,'S'],['Foxleigh',5,'E'],
['Greystoke',3,'N'],['Harrowgate',6,'N'],['Ironbridge',6,'W'],['Kingsmere',8,'S'],['Lowther',3,'N'],['Millbrook',5,'W'],['Netherby',4,'N'],['Oldcastle',7,'E'],['Portmarch',9,'E'],['Redmire',4,'W'],
['Stonebridge',6,'S'],['Tarnside',3,'N'],['Upton Moss',4,'W'],['Westerhope',5,'N'],['Whitlow',4,'E'],['Abbotsford',5,'S'],['Brightwater',6,'S'],['Coalbrook',5,'W'],['Drayford',4,'E'],['Easterly',3,'E'],
['Fordham',5,'S'],['Gildersome',4,'W'],['Hexley',5,'N'],['Ivybridge',4,'S'],['Kirkhallam',5,'N'],['Ledgerwood',4,'E'],['Morecombe Sands',5,'W'],['Newmarch',7,'N'],['Otterburn',3,'N'],['Pelham',5,'S'],
['Rothmoor',4,'E'],['Sedgefield',5,'E'],['Tynemarch',8,'N'],['Wolverham',6,'W'],['Bramleigh',4,'S'],['Crowther',4,'W']
];
const SUFFIX=['United','City','Town','Rovers','Athletic','Albion','Wanderers','County','Borough','Rangers','FC','Villa','Argyle','Harriers','Swifts','Corinthians'];
const PALETTE=['#c8102e','#ffffff','#0b3d91','#111111','#ffd200','#1f7a3a','#7a1f5c','#f47920','#6cace4','#8b0000','#003b2e','#c0c0c0','#5b2c83','#e30613'];
const PATTERNS=['plain','stripes','hoops','halves','sash'];

/* ---------- football constants ---------- */
const POS=['GK','DF','MF','FW'];
const POSN={GK:'Goalkeeper',DF:'Defender',MF:'Midfielder',FW:'Forward'};
const FORMS={'4-4-2':{GK:1,DF:4,MF:4,FW:2},'4-3-3':{GK:1,DF:4,MF:3,FW:3},'3-5-2':{GK:1,DF:3,MF:5,FW:2},'5-3-2':{GK:1,DF:5,MF:3,FW:2},'4-5-1':{GK:1,DF:4,MF:5,FW:1}};
const DIVN=['Division One','Division Two','Division Three','Division Four'];
const DIVAB=[72,61,51,43];

const DIVREP=[[70,95],[50,72],[34,54],[18,38]];
const TV=[60000,22000,9000,5000];
const TIXBASE=[16,12,9,7];
const DIVMULT=[2.2,1.5,1.15,1];
const PRIZE=[2000000,600000,200000,60000];
const CUPNAME='Northmarch Cup';
const CUP_PRIZE=[5000,10000,20000,50000,120000,300000];
const CUP_ROUNDS=['First Round','Second Round','Third Round','Quarter-Final','Semi-Final','Final'];
const SEASON_WEEKS=46, CUP_WEEKS=[10,16,22,29,36,42], BREAK_WEEKS=[14,25,33,39];
const SUMMER_WIN=[1,2,3,4,5], WINTER_WIN=[26,27,28];
const SCHED=(()=>{ const a=[null]; let r=0,c=0; for(let w=1;w<=SEASON_WEEKS;w++){ if(w<6||w>45) a.push({t:'none'}); else if(CUP_WEEKS.includes(w)) a.push({t:'cup',r:c++}); else if(BREAK_WEEKS.includes(w)) a.push({t:'none'}); else a.push({t:'league',r:r++}); } return a; })();
const inWindow=w=>SUMMER_WIN.includes(w)||WINTER_WIN.includes(w);

/* ---------- people constants ---------- */
const ROLES=['manager','dof','youth','commercial','finance'];
const ROLEN={manager:'Manager',dof:'Director of Football',youth:'Head of Youth',commercial:'Commercial Director',finance:'Finance Director'};
const DEPTN={manager:'First Team',dof:'Recruitment',youth:'Academy',commercial:'Commercial',finance:'Finance'};
const TRAITS={
 Ambitious:'Wants a bigger stage; may leave for one.', Loyal:'Sticks with people who treat them well.', Greedy:'Money speaks loudest.', Honest:'Hates shady dealings.',
 Schemer:'Plays politics behind closed doors.', Proud:'Resents interference and public criticism.', Humble:'Easy to work with, slow to complain.', Temperamental:'Blows hot and cold.',
 Calm:'Steady under pressure.', Visionary:'Thinks in decades, loves bold plans.', Traditionalist:'Distrusts change and commercialism.', Charming:'Wins people over.', Stubborn:'Rarely changes their mind.',
 Diligent:'Gets things done properly.', Reckless:'Takes risks, sometimes foolish ones.', Frail:'Health is a worry.'
};
const PTRAITS=['Professional','Temperamental','Loyal','Ambitious','Leader','Lazy','Flair','Steady'];
const AMBN={control:'Seize control',profit:'Profit',glory:'Glory',community:'Community'};
const SKILLN={biz:'Business',cha:'Charisma',cun:'Cunning',foot:'Football'};
const MANDATES={
 manager:{obj:{label:'Season objective',opts:{promotion:'Win promotion',tophalf:'Top-half finish',survive:'Avoid relegation',youth:'Blood the youngsters'}}},
 dof:{focus:{label:'Recruitment focus',opts:{potential:'Young potential',proven:'Proven quality',bargain:'Bargain hunting',local:'Local players'}},
      sell:{label:'Selling policy',opts:{balance:'Sell surplus',keep:'Keep the core',sell:'Cash in on offers'}}},
 youth:{focus:{label:'Academy focus',opts:{local:'Local roots',regional:'Regional scouting',fast:'Fast-track graduates'}}},
 commercial:{tix:{label:'Ticket pricing',opts:{affordable:'Affordable',balanced:'Balanced',premium:'Premium'}},
      spon:{label:'Sponsor strategy',opts:{local:'Local partners',bidder:'Highest bidder'}}},
 finance:{stance:{label:'Financial stance',opts:{prudent:'Prudent',balanced:'Balanced',bold:'Bold'}}}
};
const PHIL={ // natural philosophy of each role, compared with mandate
 manager:{key:'obj',opts:['promotion','tophalf','youth']}, dof:{key:'focus',opts:['potential','proven','bargain','local']},
 youth:{key:'focus',opts:['local','regional','fast']}, commercial:{key:'spon',opts:['local','bidder']}, finance:{key:'stance',opts:['prudent','balanced','bold']}
};

/* ---------- facilities ---------- */
const FAC={
 stadium:{n:'Stadium',max:8,cap:[0,2000,4000,7000,11000,16000,24000,34000,48000],cost:[0,0,120000,350000,900000,2200000,5000000,11000000,22000000],wk:[0,0,12,18,24,30,38,44,52],plan:3,desc:'Capacity. Bigger grounds need planning permission and a board vote.'},
 training:{n:'Training Ground',max:5,cost:[0,0,60000,220000,650000,1600000],wk:[0,0,8,14,22,30],desc:'Player development and fewer injuries. Needs a good manager and coaching staff to pay off.'},
 academy:{n:'Youth Academy',max:5,cost:[0,0,50000,180000,520000,1300000],wk:[0,0,8,14,20,28],desc:'Quality of youth intake. Only as good as your Head of Youth.'},
 medical:{n:'Medical Centre',max:3,cost:[0,40000,150000,450000],wk:[0,6,12,20],desc:'Fewer and shorter injuries.'},
 shop:{n:'Club Shop',max:3,cost:[0,30000,110000,350000],wk:[0,4,8,14],desc:'Merchandise income. Depends on reputation and the commercial team.'},
 hospitality:{n:'Hospitality Suites',max:3,cost:[0,80000,300000,900000],wk:[0,8,14,22],req:{stadium:3},desc:'Matchday corporate income. Requires a decent stadium.'}
};
const facCap=c=>Math.round(FAC.stadium.cap[c.fac.stadium]*(c.mine&&S.my&&S.my.org?condCapMul():1)*(S.rules&&S.rules.allSeater&&c.div<=1?0.85:1)*(c.mine&&S.my&&S.my.tempCap&&S.year<=S.my.tempCap.y?1.15:1));

/* ---------- businesses (personal wealth) ---------- */
const BIZ={
 pub:{n:'Pub',price:90000,inc:1400,syn:'Matchday pub: fans +, small gate boost.'},
 construction:{n:'Construction Firm',price:400000,inc:4200,syn:'Club building projects 15% cheaper (press may call it a conflict of interest).'},
 printing:{n:'Printing Works',price:160000,inc:1700,syn:'Prints the Gazette: press slowly warms to you.'},
 dealership:{n:'Car Dealership',price:300000,inc:3400,syn:'Can sponsor the club.'},
 brewery:{n:'Brewery',price:550000,inc:5200,syn:'Can sponsor the club; council frowns slightly.'},
 property:{n:'Property Developer',price:700000,inc:6200,syn:'Stadium projects 10% cheaper; council distrusts you.'},
 sports:{n:'Sports Shop',price:120000,inc:1500,syn:'Merchandise income +20%.'},
 radio:{n:'Local Radio Station',price:250000,inc:2200,syn:'Fans and press slowly warm to you.'}
};
const BIZNAMES={pub:['The Red Lion','The Kings Arms','The Turnstile','The Crown & Anchor','The Black Bull'],construction:['Builders Ltd','& Sons Construction','Civil Works'],printing:['Press & Print','Typeworks'],dealership:['Motors','Autos'],brewery:['Brewery','Ales'],property:['Estates','Developments'],sports:['Sports','Kit & Boot'],radio:['FM','Radio']};
