// (placée ici : les fichiers se chargent l'un après l'autre, donc une fonction utilisée au démarrage doit être définie avant)
function goldSong(){return[['Intro',4,{d:2,m:1,fill:1}],['Hook',8,{d:1,b:1,m:1,fill:1}],['Verse',16,{d:1,b:1,m:.6,fill:1}],['Bridge',8,{b:1,m:1,fill:1}],['Hook',8,{d:1,b:1,m:1,fill:1}],['Verse',16,{d:1,b:1,m:.6,fill:1,v:1}],['Outro',4,{m:1,fade:1}]]
 .map(([n,bars,o])=>({n,bars,d:0,b:0,m:0,fill:0,fade:0,v:0,...o}))}
const $=id=>document.getElementById(id),L=128;
const NN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const MODES={'Minor':[0,2,3,5,7,8,10],'Major':[0,2,4,5,7,9,11],'Phrygian':[0,1,3,5,7,8,10],'Harmonic minor':[0,2,3,5,7,8,11]};
// 808 Lab : 7 profils de départ (depth, sous-fréquence, distorsion, saturation, harmoniques, attaque/release en ms, sustain, glide en s, longueur, variation de hauteur, mouvement, transitoire, ducking kick)
const B8={'Clean Deep':{depth:.7,subHz:45,dist:0,sat:.25,harm:.15,atk:12,rel:60,sus:.6,glide:.15,len:1,pv:0,move:.3,tr:.15,duck:.5},
 'Distorted':{depth:.6,subHz:50,dist:.55,sat:.5,harm:.3,atk:8,rel:50,sus:.5,glide:.2,len:1,pv:.1,move:.4,tr:.35,duck:.5},
 'Memphis':{depth:.65,subHz:48,dist:.2,sat:.4,harm:.25,atk:6,rel:70,sus:.45,glide:.1,len:.8,pv:.05,move:.35,tr:.45,duck:.6},
 'Hard Punchy':{depth:.55,subHz:55,dist:.5,sat:.7,harm:.3,atk:4,rel:40,sus:.35,glide:.12,len:.7,pv:0,move:.4,tr:.7,duck:.65},
 'Long Sustained':{depth:.8,subHz:42,dist:.15,sat:.35,harm:.2,atk:18,rel:140,sus:.85,glide:.25,len:1.3,pv:.05,move:.3,tr:.2,duck:.4},
 'Sliding':{depth:.7,subHz:46,dist:.3,sat:.5,harm:.25,atk:10,rel:80,sus:.6,glide:.32,len:1.1,pv:.1,move:.7,tr:.3,duck:.5},
 'Dark Saturated':{depth:.75,subHz:44,dist:.45,sat:.75,harm:.35,atk:10,rel:90,sus:.6,glide:.22,len:1,pv:.12,move:.5,tr:.3,duck:.55}};
const profName=p=>B8[p]?p:({Clean:'Clean Deep',Dirty:'Dark Saturated',Hard:'Hard Punchy'})[p]||'Dark Saturated';
const P8=(T=S)=>Object.assign({},B8[profName(T.prof)],T.b8||{},{sat:T.sat,glide:T.glide});
const TR=[['kick','Kick'],['snare','Snare'],['clap','Clap'],['hat','Hi-hat'],['open','Open hat'],['perc','Perc']];
const hats=(over,all=2)=>{const h={};for(let i=0;i<32;i+=all)h[i]=1;return Object.assign(h,over)};
const mkS=o=>Object.assign({key:5,mode:'Minor',sat:.5,glide:.15,prof:'Dirty',perc:[],bass:[]},o);
// Style de départ à régler à l'oreille (base de 2 mesures, répétée sur toute la boucle)
const STY={'Picasso-like · F min · 112':mkS({bpm:112,kick:[0,7,10,16,23,26],snare:[8,24],clap:[8,24],hat:hats({7:2,15:3,23:2,31:4}),open:[14],sat:.6,glide:.25,bass:[[0,7,29,0],[10,4,29,0],[16,6,32,0],[23,3,29,1],[26,6,36,1]]})};
Object.keys(STY).forEach(k=>sty.add(new Option(k,k)));
NN.forEach((n,i)=>ky.add(new Option(n,i)));Object.keys(MODES).forEach(m=>md.add(new Option(m,m)));Object.keys(B8).forEach(m=>pf.add(new Option(m,m)));
const blank=()=>Object.fromEntries(TR.map(([k])=>[k,Array(L).fill(0)]));
function expand(p){const bs=Object.fromEntries(TR.map(([k])=>[k,Array(32).fill(0)]));
 TR.forEach(([k])=>{if(k==='hat')Object.entries(p.hat).forEach(([i,v])=>bs.hat[i]=v);else p[k].forEach(i=>bs[k][i]=1)});
 const pat=Object.fromEntries(TR.map(([k])=>[k,Array.from({length:L},(_,i)=>bs[k][i%32])])),loop=64,bass=[];
 for(let blk=0;blk<loop/32;blk++)p.bass.forEach(([s,l,m,g])=>bass.push({s:s+32*blk,l,m,g}));
 return{song:goldSong(),nm:{beat:'Picasso-like',bass:'Picasso-like',mel:'—'},mel:[],mp:{prog:-1,rhy:0,inst:'Piano',oct:0,mute:0},ver:2,bpm:p.bpm,key:p.key,mode:p.mode,pat,mute:{},bass,sat:p.sat,glide:p.glide,prof:p.prof,loop}}
let S;try{S=JSON.parse(localStorage.getItem('beat'))}catch(e){}
if(!S||!S.pat)S=expand(STY[Object.keys(STY)[0]]);
Object.assign(S,{song:S.song||goldSong(),nm:S.nm||{beat:'Picasso-like',bass:'Picasso-like',mel:'—'},mel:S.mel||[],mp:S.mp||{prog:-1,rhy:0,inst:'Piano',oct:0,mute:0},bass:S.bass||[],key:S.key??5,mode:S.mode||'Minor',sat:S.sat??.5,glide:S.glide??.15,loop:S.loop||32,mute:S.mute||{},prof:S.prof||'Dirty',b8:S.b8||null});
if(!S.ver){ // ancienne version : boucle de 1–2 mesures -> on la répète sur 4 mesures
 const old=S.loop,keep=S.bass.filter(n=>n.s<old);TR.forEach(([k])=>{const a=S.pat[k];S.pat[k]=Array.from({length:L},(_,i)=>a[i%old]||0)});
 S.bass=[];for(let o=0;o<64;o+=old)keep.forEach(n=>S.bass.push({...n,s:n.s+o}));S.loop=64;S.ver=2}
const save=()=>{if(!previewing)localStorage.setItem('beat',JSON.stringify(S));rebake()};
const H=[];let recSnap=false;
const state=()=>JSON.stringify({song:S.song,nm:S.nm,mel:S.mel,mp:S.mp,pat:S.pat,bass:S.bass,mute:S.mute,key:S.key,mode:S.mode,bpm:S.bpm,sat:S.sat,glide:S.glide,loop:S.loop,prof:S.prof,b8:S.b8});
function undoBtn(){$('un').disabled=!H.length;$('un').textContent='↶'+(H.length||'')}
function snap(){H.push(state());if(H.length>5)H.shift();undoBtn()}
const recSnap1=()=>{if(!recSnap){snap();recSnap=true}};
function undo(){const j=H.pop();if(!j)return;const p=on?pos():0;Object.assign(S,JSON.parse(j));sel=-1;if(on){anchorS=p;anchorT=ctx.currentTime}if(shaper)shaper.curve=curve();save();paintAll();undoBtn()}
let bassLive=null,mrv=null,songOn=false,gStep=0,nextS=0,songTimer,sbus,songReal,sb=0,previewing=null,savedS=null,pvTimer,IR,B=null,phEls=[],bk={},bakeGen=0,bkT,firstTick=false;
let ctx,out,nb,shaper,rv,ds,on=false,armed=false,step=0,next=0,timer,anchorT=0,anchorS=0,mv=0,tab='D',len=4,sel=-1,oct=0,taps=[];
const sd=()=>60/S.bpm/4,hz=m=>440*2**((m-69)/12);
const pos=()=>{const p=anchorS+(ctx.currentTime-anchorT)/sd();return((p%S.loop)+S.loop)%S.loop};
const near=()=>Math.round(pos())%S.loop;
