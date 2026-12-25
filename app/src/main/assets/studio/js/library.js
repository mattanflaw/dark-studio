// ================= BIBLIOTHÈQUE (page 2) =================
// Chaque style a des règles ; les éléments sont générés avec une graine fixe : toujours les mêmes à chaque ouverture.
const STYLES=[
 {id:'mel',name:'Melancholic',bpm:'85–100',R:{kk:[1,2],ks:[7,10,13],sn:[8],cl:0,hg:2,hd:.05,rl:1,rm:2,op:[14],pc:0,d8:.3,lg:.7,sl:.4,sy:.7},pg:[0,1,6,8],ry:[0,3,4],in:['Piano','Bell'],pf:'Clean',st:.35,gl:.2},
 {id:'dark',name:'Dark',bpm:'120–140',R:{kk:[2,3],ks:[3,6,7,10,11,13],sn:[8],cl:1,hg:2,hd:.15,rl:2,rm:3,op:[6,14],pc:.2,d8:.5,lg:.5,sl:.5,sy:.7},pg:[0,2,3,11],ry:[0,1,2],in:['Strings','Pad'],pf:'Dirty',st:.6,gl:.22},
 {id:'trap',name:'Hard trap',bpm:'140–150',R:{kk:[2,4],ks:[3,7,10,11,13],sn:[8],cl:1,hg:2,hd:.3,rl:3,rm:4,op:[6,14],pc:.2,d8:.55,lg:.45,sl:.4,sy:.7},pg:[0,5,6,9],ry:[1,2],in:['Strings','Bell'],pf:'Hard',st:.75,gl:.15},
 {id:'boom',name:'Boom bap',bpm:'85–95',R:{kk:[1,2],ks:[7,10,13],sn:[4,12],cl:0,hg:2,hd:.1,rl:0,rm:2,op:[14],pc:.1,d8:.3,lg:.5,sl:.1,sy:.8},pg:[1,8,9,4],ry:[1,2],in:['Piano'],pf:'Clean',st:.3,gl:.1},
 {id:'emo',name:'Emotional',bpm:'70–90',R:{kk:[1,2],ks:[7,10,13],sn:[8],cl:0,hg:4,hd:0,rl:0,rm:2,op:[14],pc:0,d8:.25,lg:.8,sl:.3,sy:.7},pg:[0,6,7,10],ry:[0,4,3],in:['Strings','Pad'],pf:'Clean',st:.3,gl:.25},
 {id:'agg',name:'Aggressive',bpm:'140–160',R:{kk:[3,4],ks:[3,6,7,10,11,13,14],sn:[8],cl:1,hg:1,hd:0,rl:3,rm:4,op:[6,14],pc:.3,d8:.7,lg:.25,sl:.6,sy:.8},pg:[3,5,11,2],ry:[2,1],in:['Bell','Strings'],pf:'Hard',st:.85,gl:.18},
 {id:'pic',name:'Picasso-like',bpm:'112',fixed:true}];
const hash=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0},pickOf=(r,a)=>a[Math.floor(r()*a.length)];
function genBeatCore(r,R){const P=Object.fromEntries(TR.map(([k])=>[k,Array(32).fill(0)]));
 for(let b=0;b<2;b++){const o=b*16;if(r()<.9)P.kick[o]=1;const n=R.kk[0]+Math.floor(r()*(R.kk[1]-R.kk[0]+1));for(let g=0;g<n;g++)P.kick[o+pickOf(r,R.ks)]=1;
  R.sn.forEach(x=>{P.snare[o+x]=1;if(R.cl)P.clap[o+x]=1});
  for(let i=0;i<16;i++){if(i%R.hg===0)P.hat[o+i]=1;else if(r()<R.hd)P.hat[o+i]=1}
  for(let k=0;k<R.rl;k++)P.hat[o+Math.floor(r()*16)]=2+Math.floor(r()*(R.rm-1));
  if(R.op.length&&r()<.6)P.open[o+pickOf(r,R.op)]=1;if(r()<R.pc)P.perc[o+pickOf(r,[5,13])]=1}
 return P}
function gen808Core(r,R,beat){const sc=MODES.Minor.concat([12]),W=x=>x===0||x===12?5:x===7?2.5:x===3||x===10?2:1,
 pick=()=>{const w=sc.map(W),t=w.reduce((a,b)=>a+b);let u=r()*t;for(let i=0;i<sc.length;i++){u-=w[i];if(u<=0)return sc[i]}return 0},notes=[];
 for(let b=0;b<2;b++){const o=b*16,kicks=[];for(let i=0;i<16;i++)if(beat.kick[o+i])kicks.push(i);
  const set=new Set();if(r()<.85)set.add(0);const want=Math.max(1,Math.round(1+R.d8*4+r()*1.2-.4));let guard=0;
  while(set.size<want&&guard++<40)set.add(kicks.length&&r()<R.sy?pickOf(r,kicks):Math.floor(r()*16));
  const st=[...set].sort((a,c)=>a-c);
  st.forEach((s,i)=>{const full=(i<st.length-1?st[i+1]:16)-s;notes.push([s+o,Math.max(1,r()<R.lg?full:Math.round(full*(.5+r()*.4))),s===0&&r()<.6?0:pick(),i>0&&r()<R.sl?1:0])})}
 return notes}
const LIB=[];
STYLES.filter(x=>!x.fixed).forEach(st=>{const beats=[],basses=[];
 for(let i=1;i<=5;i++){const bt=genBeatCore(rng(hash(st.id+'b'+i)),st.R);beats.push(bt);basses.push(gen808Core(rng(hash(st.id+'s'+i)),st.R,bt))}
 const mels=[0,1,2,3].map(i=>({prog:st.pg[i%st.pg.length],rhy:st.ry[i%st.ry.length],inst:st.in[i%st.in.length]})),base={style:st.id,prof:st.pf,sat:st.st,glide:st.gl};
 for(let i=0;i<4;i++)LIB.push({...base,id:st.id+'-k'+(i+1),type:'kit',name:st.name+' · Kit '+(i+1),beat:beats[i],bass:basses[i],mel:mels[i]});
 beats.forEach((b,i)=>LIB.push({style:st.id,id:st.id+'-b'+(i+1),type:'beat',name:st.name+' · Beat '+(i+1),beat:b}));
 basses.forEach((b,i)=>LIB.push({...base,id:st.id+'-s'+(i+1),type:'808',name:st.name+' · 808 '+(i+1),bass:b}));
 mels.forEach((m,i)=>LIB.push({style:st.id,id:st.id+'-m'+(i+1),type:'mel',name:st.name+' · Melody '+(i+1),mel:m}))});
(function(){const pc=expand(STY[Object.keys(STY)[0]]),core=Object.fromEntries(TR.map(([k])=>[k,pc.pat[k].slice(0,32)])),line=[[0,7,0,0],[10,4,0,0],[16,6,3,0],[23,3,0,1],[26,6,7,1]],pb={style:'pic',prof:'Dirty',sat:.6,glide:.25};
 LIB.push({...pb,id:'pic-kit',type:'kit',name:'Picasso-like · Kit',beat:core,bass:line,mel:{prog:0,rhy:1,inst:'Piano'}},{style:'pic',id:'pic-b',type:'beat',name:'Picasso-like · Beat',beat:core},{...pb,id:'pic-s',type:'808',name:'Picasso-like · 808',bass:line},
  {style:'pic',id:'pic-m1',type:'mel',name:'Picasso-like · Chords (Piano)',mel:{prog:0,rhy:1,inst:'Piano'}},{style:'pic',id:'pic-m2',type:'mel',name:'Picasso-like · Chords (Strings)',mel:{prog:2,rhy:0,inst:'Strings'}});
 VAR.forEach(([n,notes,full],i)=>{const c=[];if(full)notes.forEach(x=>c.push(x));else for(let b=0;b<2;b++)notes.forEach(([s0,l,o,g])=>c.push([s0+16*b,l,o,g]));LIB.push({...pb,id:'pic-v'+i,type:'808',name:'Picasso · 808 · '+n,bass:c})})})();
// Nettoyage demandé : on retire les kits listés (avec leurs beats, 808 et mélodies de même numéro) ; Drill et Slow trap disparaissent ; Dark ne change pas
const CUT={mel:[1,3],trap:[2,3,4],boom:[1,4],emo:[1,4],agg:[1,2,3]};
for(let i=LIB.length-1;i>=0;i--){const it=LIB[i],m=/^(\w+)-([kbsm])(\d+)$/.exec(it.id);if(m&&CUT[m[1]]&&CUT[m[1]].includes(+m[3]))LIB.splice(i,1)}
{const k=LIB.findIndex(x=>x.id==='pic-kit');if(k>=0)LIB.splice(k,1)}
const tilePat=core=>Object.fromEntries(TR.map(([k])=>[k,Array.from({length:L},(_,i)=>core[k][i%32])]));
function tileBass(notes,T){const R0=29+((T.key-5+12)%12),o2=[];for(let o=0;o<T.loop;o+=32)notes.forEach(([s0,l,off,g])=>{const st=s0+o;if(st<T.loop)o2.push({s:st,l:Math.min(l,T.loop-st),m:R0+off,g})});return o2}
function applyTo(T,it){const nm=T.nm=Object.assign({beat:'—',bass:'—',mel:'—'},T.nm);
 if(it.beat){T.pat=tilePat(it.beat);nm.beat=it.name}
 if(it.bass){T.bass=tileBass(it.bass,T);if(it.prof){T.prof=it.prof;T.sat=it.sat;T.glide=it.glide;T.b8=it.b8||null}nm.bass=it.name}
 if(it.mel){T.mp={prog:it.mel.prog,rhy:it.mel.rhy,inst:it.mel.inst,oct:0,mute:0};T.mel=buildMelFor(T);nm.mel=it.name}}
function paintNames(){$('nmD').textContent=S.nm.beat;$('nm8').textContent=S.nm.bass;$('nmM').textContent=S.nm.mel}
function toast(t){const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',1800)}
function loadItem(it){stopPreview();snap();applyTo(S,it);sel=-1;vi=-1;if(shaper)shaper.curve=curve();save();paintAll();toast('Loaded: '+it.name)}
// Écoute : seul, ou avec mon beat actuel (on remplace temporairement l'état, puis on le restaure)
function blankLike(){const T=JSON.parse(JSON.stringify(S));T.pat=blank();T.bass=[];T.mel=[];T.mp={prog:-1,rhy:0,inst:'Piano',oct:0,mute:0};T.nm={beat:'—',bass:'—',mel:'—'};return T}
function stopPreview(){clearTimeout(pvTimer);if(!previewing)return;const b=previewing;stopPlay();S=savedS;savedS=null;previewing=null;if(b.dataset.t)b.textContent=b.dataset.t;bk={};rebake();paintAll()}
async function preview(it,withMine,btn){const was=previewing;stopPreview();if(was===btn)return;audio();
 if(!B||Object.keys(B).length<6)await new Promise(r=>setTimeout(r,400));
 const T=withMine?JSON.parse(JSON.stringify(S)):blankLike();applyTo(T,it);stopPlay();savedS=S;S=T;previewing=btn;btn.textContent='■';bk={};
 try{await bakeNow()}catch(e){}if(previewing!==btn)return;step=0;startPlay();pvTimer=setTimeout(stopPreview,S.loop*sd()*2000+400)}
// Affichage
let lf={type:'all',style:'all',q:''};
const mineL=()=>{try{return JSON.parse(localStorage.getItem('mine')||'[]')}catch(e){return[]}},favL=()=>{try{return JSON.parse(localStorage.getItem('favs')||'[]')}catch(e){return[]}};
const nn=o=>NN[(S.key+o)%12],rowTxt=(a,o)=>{let t='';for(let i=0;i<16;i++)t+=a[o+i]?(a[o+i]>1?a[o+i]:'█'):'·';return t};
function prevTxt(it){const o=[];
 if(it.beat)o.push('K '+rowTxt(it.beat.kick,0)+'\nS '+rowTxt(it.beat.snare,0)+'\nH '+rowTxt(it.beat.hat,0));
 if(it.bass)o.push('808 '+it.bass.slice(0,5).map(([s0,l,of,g])=>(g?'↗':'')+nn(of)).join(' ▸ ')+(it.bass.length>5?' …':''));
 if(it.mel)o.push(PROGS[it.mel.prog][1].map(([of,t])=>nn(of)+CS[t]).join(' · ')+'  ('+RHY[it.mel.rhy][0]+', '+it.mel.inst+')');
 return o.join('\n')}
function card(it){const d=document.createElement('div');d.className='card',st=STYLES.find(x=>x.id===it.style);
 const h=document.createElement('b');h.textContent=it.name;const tg=document.createElement('div');tg.className='tg';tg.textContent=(st?st.name+' · '+st.bpm+' BPM':'My creation')+' · '+({kit:'Kit',beat:'Beat','808':'808',mel:'Melody'})[it.type];
 const pr=document.createElement('pre');pr.textContent=prevTxt(it);const rw=document.createElement('div');rw.className='row';
 const mkb=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.dataset.t=t;b.onclick=()=>f(b);rw.append(b);return b};
 mkb('▶ Solo',b=>preview(it,false,b));mkb('▶ + mine',b=>preview(it,true,b));
 const fv=favL();mkb(fv.includes(it.id)?'⭐':'☆',b=>{let f=favL();f=f.includes(it.id)?f.filter(x=>x!==it.id):f.concat(it.id);localStorage.setItem('favs',JSON.stringify(f));b.textContent=f.includes(it.id)?'⭐':'☆';b.dataset.t=b.textContent});
 if(it.style==='mine')mkb('🗑',()=>{if(confirm('Delete this creation?')){localStorage.setItem('mine',JSON.stringify(mineL().filter(x=>x.id!==it.id)));renderLib()}});
 mkb('Load',()=>loadItem(it));d.append(h,tg,pr,rw);return d}
function chips(box,list,key){box.textContent='';list.forEach(([v,t])=>{const b=document.createElement('button');b.textContent=t;b.className='tab'+(lf[key]===v?' on':'');b.onclick=()=>{lf[key]=v;renderLib()};box.append(b)})}
function renderLib(){chips($('lty'),[['all','All'],['kit','Kits'],['beat','Beat'],['808','808'],['mel','Melody'],['fav','⭐'],['mine','Mine']],'type');
 chips($('lst'),[['all','All styles']].concat(STYLES.map(x=>[x.id,x.name])),'style');
 const f=favL(),its=LIB.concat(mineL()).filter(it=>(lf.type==='all'||lf.type===it.type||(lf.type==='fav'&&f.includes(it.id))||(lf.type==='mine'&&it.style==='mine'))&&(lf.style==='all'||lf.style===it.style)&&(!lf.q||it.name.toLowerCase().includes(lf.q))),box=$('lcards');
 box.textContent='';if(!its.length){box.textContent='Nothing here yet.';return}its.forEach(it=>box.append(card(it)))}
$('lq').oninput=()=>{lf.q=$('lq').value.toLowerCase();renderLib()};
function page(n){if(n!==2)stopPreview();if(n!==3&&songOn)endSong(true);['pg1','pg2','pg3','pg4'].forEach((id,k)=>$(id).style.display=k+1===n?'flex':'none');['n1','n2','n3','n4'].forEach((id,k)=>$(id).className='tab'+(k+1===n?' on':''));if(n===2)renderLib();if(n===3)renderSong();if(n===4)renderLab()}
$('n1').onclick=()=>page(1);$('n2').onclick=()=>page(2);$('n3').onclick=()=>page(3);$('n4').onclick=()=>page(4);
document.querySelectorAll('.lib').forEach(b=>b.onclick=()=>{lf.type=b.dataset.t;page(2)});
$('lrd').onclick=()=>{const pool=STYLES.filter(x=>!x.fixed&&(lf.style==='all'||lf.style===x.id)),st=pool.length?pickOf(Math.random,pool):STYLES[1],r=rng(newSeed()),bt=genBeatCore(r,st.R);
 loadItem({id:'roll',type:'kit',style:st.id,name:st.name+' · 🎲',beat:bt,bass:gen808Core(r,st.R,bt),mel:{prog:pickOf(r,st.pg),rhy:pickOf(r,st.ry),inst:pickOf(r,st.in)},prof:st.pf,sat:st.st,glide:st.gl})};
$('lsv').onclick=()=>{const name=prompt('Name your creation');if(!name)return;const R0=29+((S.key-5+12)%12);
 const it={id:'mine-'+Date.now(),type:'kit',style:'mine',name:name.slice(0,30),beat:Object.fromEntries(TR.map(([k])=>[k,S.pat[k].slice(0,32)])),bass:S.bass.filter(n=>n.s<32).map(n=>[n.s,n.l,n.m-R0,n.g]),prof:S.prof,sat:S.sat,glide:S.glide,b8:S.b8};
 if(S.mp.prog>=0)it.mel={prog:S.mp.prog,rhy:S.mp.rhy,inst:S.mp.inst};const m=mineL();m.push(it);localStorage.setItem('mine',JSON.stringify(m));lf.type='mine';lf.style='all';renderLib();toast('Saved to My creations')};
