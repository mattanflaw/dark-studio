// ================= 808 LAB (page 4) =================
const LAB=[['depth','Depth',0,1,.01,v=>Math.round(v*100)+'%'],['subHz','Sub frequency',35,90,1,v=>v+' Hz'],['dist','Distortion',0,1,.01,v=>Math.round(v*100)+'%'],['sat','Saturation',0,1,.01,v=>Math.round(v*100)+'%'],
 ['harm','Harmonics',0,1,.01,v=>Math.round(v*100)+'%'],['atk','Attack',2,60,1,v=>v+' ms'],['rel','Release',20,400,5,v=>v+' ms'],['sus','Sustain',.1,1,.01,v=>Math.round(v*100)+'%'],
 ['glide','Glide time',.05,.6,.01,v=>v.toFixed(2)+' s'],['len','Note length',.5,1.5,.05,v=>'x'+v.toFixed(2)],['pv','Pitch variation',0,1,.01,v=>Math.round(v*100)+'%'],
 ['move','Bass movement',0,1,.01,v=>Math.round(v*100)+'%'],['tr','Transient',0,1,.01,v=>Math.round(v*100)+'%'],['duck','Kick / 808 ducking',0,1,.01,v=>Math.round(v*100)+'%']];
Object.keys(B8).forEach(k=>$('lpf').add(new Option(k,k)));
LAB.forEach(([k,n,lo,hi,st,fmt])=>{const r=document.createElement('div'),lb=document.createElement('label'),inp=document.createElement('input'),v=document.createElement('span');
 r.className='lrow';lb.textContent=n;inp.type='range';inp.min=lo;inp.max=hi;inp.step=st;inp.id='lb_'+k;v.id='lv_'+k;
 inp.addEventListener('pointerdown',()=>snap());
 inp.oninput=()=>{const x=+inp.value;if(k==='sat')S.sat=x;else if(k==='glide')S.glide=x;else{S.b8=S.b8||{};S.b8[k]=x}v.textContent=fmt(x);if(shaper)shaper.curve=curve();save();liveRefresh()};
 r.append(lb,inp,v);$('lsl').append(r)});
function paintLab(){const P=P8();$('lpf').value=profName(S.prof);LAB.forEach(([k,n,lo,hi,st,fmt])=>{$('lb_'+k).value=P[k];$('lv_'+k).textContent=fmt(P[k])});
 $('linfo').textContent=S.bass.length+' notes in the 808 line · loaded: '+S.nm.bass}
function renderLab(){paintLab()}
$('lpf').onchange=()=>{snap();S.prof=$('lpf').value;S.b8=null;S.sat=B8[S.prof].sat;S.glide=B8[S.prof].glide;save();liveRefresh();paintAll()};
$('lrs').onclick=()=>{snap();S.b8=null;S.sat=B8[profName(S.prof)].sat;S.glide=B8[profName(S.prof)].glide;save();liveRefresh();paintAll();toast('808 module reset')};
async function previewState(T,btn){const was=previewing;stopPreview();if(was===btn)return;audio();if(!B||Object.keys(B).length<6)await new Promise(r=>setTimeout(r,400));
 stopPlay();savedS=S;S=T;previewing=btn;if(!btn.dataset.t)btn.dataset.t=btn.textContent;btn.textContent='■';bk={};
 try{await bakeNow()}catch(e){}if(previewing!==btn)return;step=0;startPlay();pvTimer=setTimeout(stopPreview,S.loop*sd()*2000+400)}
$('lpv1').onclick=()=>{const T=blankLike();T.bass=JSON.parse(JSON.stringify(S.bass));T.prof=S.prof;T.sat=S.sat;T.glide=S.glide;T.b8=S.b8?{...S.b8}:null;previewState(T,$('lpv1'))};
$('lpv2').onclick=()=>{const T=JSON.parse(JSON.stringify(S));T.mp.mute=1;previewState(T,$('lpv2'))};
$('lrg').onclick=()=>{snap();const P=P8(),seed=newSeed(),r=rng(seed),R={d8:.25+P.move*.55,lg:Math.max(.15,.8-P.move*.5),sl:P.move*.8,sy:.8};
 S.bass=tileBass(gen808Core(r,R,{kick:S.pat.kick.slice(0,32)}),S);S.nm.bass='808 Lab · seed '+seed;vi=-1;sel=-1;save();paintAll();$('lseed').textContent='seed '+seed+' (same seed + same settings = same 808 line)'};
$('lfv').onclick=()=>{const name=prompt('Name this 808');if(!name)return;const R0=29+((S.key-5+12)%12);
 const it={id:'mine-'+Date.now(),type:'808',style:'mine',name:name.slice(0,30),bass:S.bass.filter(n=>n.s<32).map(n=>[n.s,n.l,n.m-R0,n.g]),prof:S.prof,sat:S.sat,glide:S.glide,b8:S.b8};
 const m=mineL();m.push(it);localStorage.setItem('mine',JSON.stringify(m));toast('Saved in Library > Mine')};
