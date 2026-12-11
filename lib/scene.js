// 四季風景（扁平分層＋墨線）與小圖示，給莊園首頁用
const IC={
 fish:'<path d="M3 12c3-5 9-6 13-3l5-3v12l-5-3c-4 3-10 2-13-3z" fill="currentColor" stroke="#2b2622" stroke-width="1.4"/><circle cx="8" cy="11" r="1.3" fill="#2b2622"/>',
 fruit:'<circle cx="12" cy="14" r="7" fill="currentColor" stroke="#2b2622" stroke-width="1.4"/><path d="M12 7c0-2 1-3 3-4" stroke="#2b2622" stroke-width="1.6" fill="none"/><path d="M12 7c2-2 5-1 5 0-2 1-4 1-5 0z" fill="#7aa35a" stroke="#2b2622" stroke-width="1"/>',
 bowl:'<path d="M3 11h18c0 5-4 8-9 8s-9-3-9-8z" fill="currentColor" stroke="#2b2622" stroke-width="1.4"/><path d="M8 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4" stroke="#2b2622" stroke-width="1.5" fill="none"/>',
 coin:'<circle cx="12" cy="12" r="8" fill="currentColor" stroke="#2b2622" stroke-width="1.4"/><circle cx="12" cy="12" r="5" fill="none" stroke="#2b2622" stroke-width="1"/>',
 home:'<path d="M3 11l9-7 9 7v9H3z" fill="currentColor" stroke="#2b2622" stroke-width="1.4"/><rect x="10" y="14" width="4" height="6" fill="#2b2622"/>'};
const QC={fish:"#7fa7c9",fruit:"#d97a76",bowl:"#e3c27a",coin:"#dea53c",home:"#c9a98a"};
const icon=(k,c)=>`<svg viewBox="0 0 24 24" style="color:${c}">${IC[k]}</svg>`;
const gecko=a=>`<svg viewBox="2 4 36 40" style="width:100%;height:100%"><ellipse cx="20" cy="23" rx="12" ry="9" fill="#d9a45b" stroke="#2b2622" stroke-width="1.6"/><circle cx="13" cy="18" r="4" fill="#fffaf0" stroke="#2b2622" stroke-width="1.4"/><circle cx="27" cy="18" r="4" fill="#fffaf0" stroke="#2b2622" stroke-width="1.4"/><circle cx="13.5" cy="18.5" r="1.8" fill="#2b2622"/><circle cx="26.5" cy="18.5" r="1.8" fill="#2b2622"/><path d="M16 26q4 3 8 0" stroke="#2b2622" stroke-width="1.4" fill="none"/><circle cx="11" cy="25" r="1.6" fill="${a}" opacity=".7"/><circle cx="29" cy="25" r="1.6" fill="${a}" opacity=".7"/></svg>`;
const tick=a=>`<svg class="tick" viewBox="0 0 22 22"><circle cx="11" cy="11" r="9.5" fill="${a}" stroke="#2b2622" stroke-width="1.5"/><path d="M6.5 11l3 3 6-6" stroke="#fff" stroke-width="2" fill="none"/></svg>`;
// seeded random
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
function tree(x,y,s,leaf,trunk,cap){return `<rect x="${x-2*s}" y="${y}" width="${4*s}" height="${12*s}" fill="${trunk}"/><ellipse cx="${x}" cy="${y-2*s}" rx="${11*s}" ry="${12*s}" fill="${leaf}"/>${cap?`<path d="M${x-11*s} ${y-4*s}q${11*s} -${20*s} ${22*s} 0q-${5*s} -${3*s} -${11*s} -${2*s}q-${6*s} ${1*s} -${11*s} ${2*s}z" fill="${cap}"/>`:""}`}
const SCENES={
 Winter(){seed=3;let t=`<rect width="320" height="380" fill="#3a3352" style="stroke:none"/><path d="M262 52a16 16 0 1 0 12 26a13 13 0 1 1-12-26z" fill="#f6f1d8"/>`;
  for(const [x,y,w] of [[40,90,60],[210,120,70],[120,60,40]]) t+=`<ellipse cx="${x}" cy="${y}" rx="${w/2}" ry="9" fill="#5a5378"/><ellipse cx="${x+10}" cy="${y-6}" rx="${w/3}" ry="9" fill="#5a5378"/>`;
  for(let i=0;i<34;i++) t+=`<circle cx="${rnd()*320}" cy="${rnd()*380}" r="${1+rnd()*1.6}" fill="#fff" opacity=".85"/>`;
  t+=`<path d="M0 200L60 130L100 170L160 110L215 175L260 140L320 190V230H0Z" fill="#4c5a7a"/><path d="M60 130L48 144L62 140L72 146ZM160 110L146 128L160 122L174 130ZM260 140L250 152L262 148L270 154Z" fill="#f1efe8"/>
  <path d="M0 220C80 195 170 230 320 205V380H0Z" fill="#dfe1e6"/><path d="M0 262C90 240 200 270 320 250V380H0Z" fill="#c5cad6"/>`;
  for(const [x,y,s] of [[30,238,1],[62,232,.9],[44,262,1.1],[96,256,.85]]) t+=tree(x,y,s,"#2f4a3a","#2b2622","#f4f5fc");
  t+=`<rect x="140" y="222" width="44" height="30" fill="#f6efe4"/><path d="M134 224L162 202L190 224Z" fill="#8a4a4a"/><rect x="157" y="236" width="10" height="16" fill="#2b2622"/>
  <rect x="226" y="232" width="70" height="26" rx="6" fill="#f1efe8" stroke="#8f97a8"/>
  <rect x="84" y="290" width="44" height="18" fill="#f6efe4"/><path d="M80 290h52l-6-10h-40z" fill="#6f8ab0"/>
  <path d="M0 330C80 318 160 336 320 322V380H0Z" fill="#8fa3b8"/><path d="M30 346h40M120 356h30M200 344h50" stroke="#f1efe8" stroke-width="3"/>`;return t},
 Spring(){seed=11;let t=`<rect width="320" height="380" fill="#e7e1c8" style="stroke:none"/><circle cx="258" cy="62" r="15" fill="#f6e7a5"/>
  <path d="M0 150C30 110 80 120 100 140C120 100 190 110 200 140C230 110 300 120 320 150V200H0Z" fill="#e9c3b8"/>`;
  for(const [x,y,w] of [[60,70,56],[200,95,64]]) t+=`<ellipse cx="${x}" cy="${y}" rx="${w/2}" ry="9" fill="#fff"/><ellipse cx="${x+8}" cy="${y-6}" rx="${w/3}" ry="9" fill="#fff"/>`;
  t+=`<path d="M0 196q20-20 40 0q20-24 44 0q22-22 46 0q24-22 48 0q22-20 44 0q24-22 48 0q22-20 50 0V214H0Z" fill="#56774a"/>
  <path d="M0 210C90 196 200 222 320 204V380H0Z" fill="#a9c07f"/><path d="M0 268C100 250 210 280 320 258V380H0Z" fill="#8aa864"/>`;
  for(const [x,y,s] of [[30,236,1],[62,230,.9],[44,262,1.1],[96,254,.85]]) t+=tree(x,y,s,"#4b6b3a","#7a5233");
  t+=`<rect x="140" y="220" width="44" height="30" fill="#fffaf0"/><path d="M134 222L162 200L190 222Z" fill="#d97a76"/><rect x="157" y="234" width="10" height="16" fill="#7a5233"/>
  <rect x="226" y="230" width="70" height="28" rx="6" fill="#e8c6b8"/>`;
  for(let i=0;i<18;i++){const x=230+rnd()*62,y=234+rnd()*20;t+=`<circle cx="${x}" cy="${y}" r="2.4" fill="${rnd()>.5?"#d97a76":"#a08cc8"}"/>`}
  t+=`<rect x="84" y="290" width="44" height="18" fill="#fffaf0"/><path d="M80 290h52l-6-10h-40z" fill="#d97a76"/>
  <path d="M0 330C80 318 160 336 320 322V380H0Z" fill="#7f9fa0"/><path d="M30 346h40M120 356h30M200 344h50" stroke="#e8f3f6" stroke-width="3"/>
  <path d="M210 160q-8-12 0-14q6 4 0 14q8-10 12-4q-4 6-12 4z" fill="#f2a5c4" stroke="#2b2622" stroke-width=".8"/>`;return t},
 Summer(){seed=5;let t=`<rect width="320" height="380" fill="#b9d4cf" style="stroke:none"/><circle cx="252" cy="62" r="18" fill="#fbe49a"/>`;
  for(const [x,y,w] of [[50,80,64],[190,110,70],[290,150,40]]) t+=`<ellipse cx="${x}" cy="${y}" rx="${w/2}" ry="10" fill="#fff"/><ellipse cx="${x+8}" cy="${y-7}" rx="${w/3}" ry="10" fill="#fff"/>`;
  t+=`<path d="M0 190q30-16 60 0q30-14 60 0V206H0ZM230 190q30-16 60 0q15-8 30-4V206H230Z" fill="#4f7a45"/>
  <path d="M0 204H320V226H0Z" fill="#5d9a98"/>
  <path d="M0 220C90 206 200 230 320 212V380H0Z" fill="#9fbc72"/><path d="M0 270C100 254 210 282 320 262V380H0Z" fill="#86a85e"/>`;
  for(const [x,y,s] of [[30,236,1],[62,230,.9],[44,262,1.1],[96,254,.85]]) t+=tree(x,y,s,"#3f6a3a","#7a5233");
  t+=`<rect x="140" y="220" width="44" height="30" fill="#fffaf0"/><path d="M134 222L162 200L190 222Z" fill="#d06a4c"/><rect x="157" y="234" width="10" height="16" fill="#7a5233"/>
  <rect x="226" y="230" width="70" height="28" rx="6" fill="#e3c27a"/>
  <rect x="84" y="290" width="44" height="18" fill="#fffaf0"/><path d="M80 290h52l-6-10h-40z" fill="#5d9a98"/>
  <path d="M0 316C80 306 160 322 320 310V330H0Z" fill="#e8d6ae"/><path d="M0 326C80 316 160 334 320 320V380H0Z" fill="#5f9c9a"/><path d="M0 344C80 334 160 350 320 338V380H0Z" fill="#8dbcb5"/>
  <path d="M246 316l14-30v30z" fill="#fffaf0" stroke="#2b2622" stroke-width="1"/><path d="M236 318h34l-5 7h-24z" fill="#d06a4c"/>`;return t},
 Autumn(){seed=9;let t=`<rect width="320" height="380" fill="#ead2a6" style="stroke:none"/><circle cx="250" cy="66" r="17" fill="#f6b860"/>`;
  for(const [x,y,w] of [[60,80,60],[200,108,60]]) t+=`<ellipse cx="${x}" cy="${y}" rx="${w/2}" ry="9" fill="#fff6e6"/><ellipse cx="${x+8}" cy="${y-6}" rx="${w/3}" ry="9" fill="#fff6e6"/>`;
  t+=`<path d="M0 170C60 120 120 150 170 160C220 120 280 130 320 150V220H0Z" fill="#d9a05a"/><path d="M0 196C80 160 170 200 320 176V230H0Z" fill="#c47a3a"/>
  <path d="M0 214C90 200 200 226 320 208V380H0Z" fill="#b59a54"/><path d="M0 270C100 254 210 282 320 262V380H0Z" fill="#9c7e40"/>`;
  for(const [x,y,s] of [[30,236,1],[62,230,.9],[44,262,1.1],[96,254,.85]]) t+=tree(x,y,s,rnd()>.5?"#c4673a":"#a8482f","#6b4a33");
  t+=`<rect x="140" y="220" width="44" height="30" fill="#fff6e6"/><path d="M134 222L162 200L190 222Z" fill="#9a3f2c"/><rect x="157" y="234" width="10" height="16" fill="#6b4a33"/>
  <rect x="226" y="230" width="70" height="28" rx="6" fill="#d39a4e"/>`;
  for(let i=0;i<4;i++) t+=`<path d="M232 ${238+i*6}h58" stroke="#c98a32" stroke-width="2"/>`;
  t+=`<rect x="84" y="290" width="44" height="18" fill="#fff6e6"/><path d="M80 290h52l-6-10h-40z" fill="#c4673a"/>
  <path d="M0 330C80 318 160 336 320 322V380H0Z" fill="#8aa0a6"/><path d="M30 346h40M120 356h30M200 344h50" stroke="#dfe8ee" stroke-width="3"/>`;
  for(let i=0;i<10;i++){const x=rnd()*320,y=60+rnd()*140;t+=`<ellipse cx="${x}" cy="${y}" rx="5" ry="2.6" transform="rotate(${rnd()*180} ${x} ${y})" fill="${rnd()>.5?"#c4673a":"#9a3f2c"}"/>`}
  return t}
};
const BUSH={};
for(const k of ["Winter","Spring","Summer","Autumn"]) BUSH[k]=()=>{seed=21;const c={Winter:["#2f4a3a","#3b5a46"],Spring:["#4b6b3a","#5f8248"],Summer:["#3f6a3a","#557d43"],Autumn:["#8a4a2a","#a8622f"]}[k];
 const fl={Winter:["#f1efe8"],Spring:["#e58a8a","#f1d27a","#fff6e6"],Summer:["#f1d27a","#e58a8a"],Autumn:["#e3b04a","#c4673a"]}[k];let t="";
 for(let i=0;i<16;i++){const x=rnd()*320,y=262+rnd()*30;t+=`<circle cx="${x}" cy="${y}" r="2.2" fill="${fl[i%fl.length]}" stroke="#2b2622" stroke-width=".8"/>`}
 return t};
export { IC, QC, icon, tick, SCENES, BUSH };
