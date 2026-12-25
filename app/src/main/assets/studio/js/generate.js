// ---- 20 variantes de 808 : [pas, durée, demi-tons depuis la tonique, glisse depuis la note précédente] ----
const VAR=[['Pillar',[[0,16,0,0]]],['Two breaths',[[0,12,0,0],[13,3,0,0]]],['Breathing',[[0,8,0,0],[11,4,0,0]]],['Rising fifth',[[0,8,0,0],[8,8,7,1]]],['Dark descent',[[0,5,3,0],[5,5,2,1],[10,6,0,1]]],
 ['Follow the kick',[[0,6,0,0],[7,3,0,0],[10,6,0,0]]],['Double hit',[[0,2,0,0],[3,2,0,0],[6,10,0,0]]],['Off-beat',[[2,3,0,0],[6,3,0,0],[10,3,0,0],[14,2,0,0]]],['Dotted',[[0,3,0,0],[3,3,0,0],[6,3,0,0],[9,3,0,0],[12,4,0,0]]],['Stutter',[[0,1,0,0],[2,1,0,0],[4,1,0,0],[6,1,0,0],[8,8,0,0]]],
 ['F–Ab',[[0,8,0,0],[8,8,3,1]]],['F–Eb',[[0,8,0,0],[8,8,10,1]]],['Chromatic walk',[[0,3,8,0],[3,3,9,1],[6,3,10,1],[9,3,11,1],[12,4,12,1]]],['Octave jump',[[0,6,0,0],[8,8,12,1]]],['Slow arpeggio',[[0,5,0,0],[5,5,3,0],[10,6,7,0]]],
 ['Dive',[[0,2,12,0],[2,14,0,1]]],['Slide chain',[[0,4,0,0],[4,4,3,1],[8,4,7,1],[12,4,3,1]]],['Silence then drop',[[8,2,12,0],[10,6,0,1]]],['Across the bar',[[0,6,0,0],[10,12,3,0],[24,8,0,0]],1],['Trap run',[[0,6,0,0],[8,3,0,0],[12,1,0,0],[13,1,0,0],[14,1,0,0],[15,1,3,1]]]];
const root0=()=>29+((S.key-5+12)%12);
let vi=-1;
function applyVar(i){snap();vi=(i+VAR.length)%VAR.length;const [name,notes,full]=VAR[vi],R=root0(),per=full?32:16;S.bass=[];
 for(let o=0;o<S.loop;o+=per)notes.forEach(([s0,l,o2,g])=>{const s=s0+o;if(s<S.loop)S.bass.push({s,l:Math.min(l,S.loop-s),m:R+o2,g})});
 sel=-1;save();paintAll();$('vn').textContent=(vi+1)+'/20 · '+name}
$('vx').onclick=()=>applyVar(vi+1);$('vp').onclick=()=>applyVar(vi-1);
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const newSeed=()=>Math.floor(Math.random()*1e6),val=id=>+$(id).value/100;
const fillBar=(P,o,r)=>{for(let i=12;i<16;i++)P.hat[o+i]=3+(i>13?1:0);P.snare[o+14]=1;if(r()<.6)P.snare[o+15]=1};
function gen808(seed){const r=rng(seed),R=root0(),sc=MODES[S.mode].concat([12]),W=x=>x===0||x===12?5:x===7?2.5:x===3||x===10?2:1,nb2=S.loop/16;
 const pick=()=>{const w=sc.map(W),t=w.reduce((a,b)=>a+b);let u=r()*t;for(let i=0;i<sc.length;i++){u-=w[i];if(u<=0)return sc[i]}return 0};
 const kicks=[];for(let i=0;i<16;i++)if(S.pat.kick[i])kicks.push(i);
 const bar=()=>{const set=new Set();if(r()<.85)set.add(0);const want=Math.max(1,Math.round(1+val('d8')*5+r()*1.5-.5));let guard=0;
  while(set.size<want&&guard++<40)set.add(kicks.length&&r()<val('sy8')?kicks[Math.floor(r()*kicks.length)]:Math.floor(r()*16));
  const st=[...set].sort((a,b)=>a-b);
  return st.map((s,i)=>{const full=(i<st.length-1?st[i+1]:16)-s;return{s,l:Math.max(1,r()<.35?full:Math.round(full*(.6+r()*.4))),o:s===0&&r()<.6?0:pick(),g:i>0&&r()<val('sl8')?1:0}})};
 const arr=[];for(let k=0;k<nb2;k++)arr.push(k>=2&&r()<.5?arr[k-2].map(n=>({...n,o:r()<.3?pick():n.o})):bar());
 S.bass=[];arr.forEach((b,k)=>b.forEach(n=>{if(k%4===3&&n.s>=13)return;S.bass.push({s:n.s+16*k,l:n.l,m:R+n.o,g:n.g})}))}
function genDrums(seed){const r=rng(seed),P=blank(),ks=[3,6,7,10,11,13,14];
 for(let b=0;b<S.loop/16;b++){const o=b*16;if(r()<.9)P.kick[o]=1;const n=2+Math.floor(r()*3);for(let g=0;g<n;g++)P.kick[o+ks[Math.floor(r()*ks.length)]]=1;
  P.snare[o+8]=P.clap[o+8]=1;for(let i=0;i<16;i+=2)P.hat[o+i]=1;for(let i=1;i<16;i+=2)if(r()<val('hd')*.45)P.hat[o+i]=1;
  for(let k=0,m=Math.round(val('rl')*3);k<m;k++)P.hat[o+Math.floor(r()*16)]=2+Math.floor(r()*3);
  if(r()<.9)P.open[o+14]=1;if(r()<.35)P.perc[o+[5,13][Math.floor(r()*2)]]=1;if(b%4===3)fillBar(P,o,r)}
 S.pat=P}
// Evolve : les 2 premières mesures restent le cœur, les suivantes varient un peu, avec une relance toutes les 4 mesures
function evolve(){if(S.loop<48)return;snap();const r=rng(newSeed()),R=root0(),sc=MODES[S.mode].concat([12]),pk=()=>sc[Math.floor(r()*sc.length)];
 for(let b=2;b<S.loop/16;b++){const o=b*16,src=(b%2)*16;
  TR.forEach(([k])=>{for(let i=0;i<16;i++)S.pat[k][o+i]=S.pat[k][src+i]});
  if(r()<.5)S.pat.kick[o+[3,6,10,11,13][Math.floor(r()*5)]]=1;
  if(r()<.3){const j=[7,10,13].find(x=>S.pat.kick[o+x]);if(j!==undefined)S.pat.kick[o+j]=0}
  for(let k=0;k<2;k++)if(r()<.5)S.pat.hat[o+Math.floor(r()*16)]=2+Math.floor(r()*3);
  if(r()<.5)S.pat.open[o+(r()<.5?6:14)]=1;if(r()<.25)S.pat.perc[o+[5,13][Math.floor(r()*2)]]=1;
  if(b%4===3)fillBar(S.pat,o,r)}
 const core=S.bass.filter(n=>n.s<32);S.bass=core.slice();
 for(let b=2;b<S.loop/16;b++){const o=b*16,src=(b%2)*16;core.filter(n=>n.s>=src&&n.s<src+16).forEach(n=>{if(b%4===3&&n.s-src>=13)return;S.bass.push({s:n.s-src+o,l:n.l,m:r()<.3?R+pk():n.m,g:r()<.2?(n.g?0:1):n.g})})}
 sel=-1;save();paintAll()}
$('g8').onclick=()=>{snap();const s=newSeed();gen808(s);$('sd8').textContent='seed '+s;vi=-1;$('vn').textContent='Random';sel=-1;save();paintAll()};
$('gd').onclick=()=>{snap();const s=newSeed();genDrums(s);$('sdd').textContent='seed '+s;save();paintAll()};
$('ev').onclick=evolve;
$('rst').onclick=()=>{if(confirm('Restore the Picasso-like style? This replaces the current beat.')){snap();S=expand(STY[Object.keys(STY)[0]]);sel=-1;vi=-1;if(shaper)shaper.curve=curve();save();paintAll()}};
['sat','gt','bpm'].forEach(id=>$(id).addEventListener('pointerdown',snap));
$('un').onclick=undo;
