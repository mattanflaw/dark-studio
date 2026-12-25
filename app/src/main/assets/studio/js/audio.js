// ---- Sound ----
const sat=(k)=>{const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(x*k)/Math.tanh(k)}return c};
const curve=()=>sat(1+S.sat*9);
const distCurve=()=>{const k=1+P8().dist*8,n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.max(-1,Math.min(1,x*k))}return c};
// Chaîne de la 808 : saturation -> distorsion -> coupe-bas 28 Hz -> shelf grave (depth/sub) -> passe-bas -> niveau -> ducking sur les kicks
function bassChain(c,dest){const P=P8(),sh=c.createWaveShaper(),ds=c.createWaveShaper(),hp=c.createBiquadFilter(),ls=c.createBiquadFilter(),lp=c.createBiquadFilter(),bg=c.createGain(),dk=c.createGain();
 sh.oversample='2x';sh.curve=curve();ds.oversample='2x';ds.curve=distCurve();hp.type='highpass';hp.frequency.value=28;ls.type='lowshelf';ls.frequency.value=P.subHz*1.8;ls.gain.value=P.depth*8;lp.type='lowpass';lp.frequency.value=5000;bg.gain.value=.55;
 sh.connect(ds);ds.connect(hp);hp.connect(ls);ls.connect(lp);lp.connect(bg);bg.connect(dk);dk.connect(dest);return{shaper:sh,duck:dk,nodes:[sh,ds,hp,ls,lp,bg,dk]}}
// Interaction kick / 808 : la 808 baisse un instant à chaque kick pour laisser passer le coup
function duckBass(dk,T,t0){const a=P8(T).duck;if(a<=.01)return;for(let s=0;s<T.loop;s++)if(T.pat.kick[s]&&!T.mute.kick){const t=t0+s*sd();dk.gain.setTargetAtTime(1-a*.85,t,.004);dk.gain.setTargetAtTime(1,t+.035,.07)}}
function liveRefresh(){if(!ctx||!out||previewing)return;try{if(bassLive)bassLive.nodes.forEach(n=>n.disconnect())}catch(e){}bassLive=bassChain(ctx,out);shaper=bassLive.shaper}
function audio(){if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});
 const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;comp.attack.value=.005;comp.release.value=.15;
 const up=ctx.createGain();up.gain.value=.9;const lim=ctx.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=6;lim.ratio.value=12;lim.attack.value=.001;lim.release.value=.08;
 comp.connect(up);up.connect(lim);lim.connect(ctx.destination);out=comp;
 nb=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const n=Math.floor(ctx.sampleRate*.4),ir=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const x=ir.getChannelData(c);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}
IR=ir;
 bassLive=bassChain(ctx,out);shaper=bassLive.shaper;bakeAll();rebake()}ctx.resume()}
function noise(t,dur,type,f,q,vol,send=0,dest=out){const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=nb;fl.type=type;fl.frequency.value=f;fl.Q.value=q;
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl);fl.connect(g);g.connect(dest);
 if(send){const x=ctx.createGain();x.gain.value=send;g.connect(x);x.connect(rv)}s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
function tone(t,f0,f1,dur,vol,type='sine',dest=out){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.4);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.02)}
// Hi-hat à la façon des boîtes à rythmes : 6 oscillateurs carrés filtrés
function metal(t,dur,vol){const g=ctx.createGain(),bp=ctx.createBiquadFilter(),hp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=10000;bp.Q.value=.6;hp.type='highpass';hp.frequency.value=7000;
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);bp.connect(hp);hp.connect(g);g.connect(out);
 [205.3,369.6,304.4,522.7,540,800].forEach(f=>{const o=ctx.createOscillator();o.type='square';o.frequency.value=f;o.connect(bp);o.start(t);o.stop(t+dur+.02)})}
function synth(k,t,v=1){
 if(k==='kick'){tone(t,190,48,.55,.9*v,'sine',ds);tone(t,58,44,.5,.45*v,'sine',ds);noise(t,.012,'highpass',3500,1,.3*v)}
 else if(k==='snare'){noise(t,.2,'highpass',1500,.7,.45*v,.3,ds);noise(t,.12,'bandpass',4500,1,.2*v);tone(t,185,150,.12,.35*v,'triangle',ds);tone(t,330,220,.07,.12*v)}
 else if(k==='clap'){[0,.010,.021,.031].forEach(o=>noise(t+o,.018,'bandpass',1500,1.5,.45*v,.35));noise(t+.04,.2,'bandpass',1100,1,.3*v,.4)}
 else if(k==='hat')metal(t,.045,.045*v);
 else if(k==='open')metal(t,.3,.035*v);
 else if(k==='perc'){tone(t,1300,650,.07,.4*v,'square');noise(t,.05,'bandpass',3000,2,.2*v)}}
// Les sons de batterie sont calculés UNE fois hors-ligne, puis simplement rejoués : très léger pour le processeur
function bakeOne(name,dur){const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,sr=ctx.sampleRate,oc=new OC(1,Math.ceil(sr*dur),sr),keep=[ctx,out,rv,ds];
 ctx=oc;out=oc.createGain();out.connect(oc.destination);
 rv=oc.createConvolver();rv.buffer=IR;const rg=oc.createGain();rg.gain.value=.5;rv.connect(rg);rg.connect(out);
 ds=oc.createWaveShaper();ds.curve=sat(3);ds.connect(out);
 synth(name,0,1);const p=oc.startRendering();[ctx,out,rv,ds]=keep;return p}
function bakeAll(){const D={kick:.7,snare:.8,clap:.8,hat:.12,open:.45,perc:.2},T={kick:.95,snare:.8,clap:.7,hat:.35,open:.3,perc:.5};B={};
 Object.entries(D).forEach(([k,d])=>bakeOne(k,d).then(b=>{const x=b.getChannelData(0);let m=0;for(let i=0;i<x.length;i++)m=Math.max(m,Math.abs(x[i]));const g=T[k]/(m||1);for(let i=0;i<x.length;i++)x[i]*=g;B[k]=b}).catch(()=>{}))}
function smp(b,t,vol,off=0){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;g.gain.value=vol;s.connect(g);g.connect(out);s.start(t,off)}
function hit(k,t,n=1,s=.1,v=1){if(!B||!B[k])return;
 if(k==='hat'){const m=Math.max(1,n);for(let i=0;i<m;i++)smp(B.hat,t+i*s/m,v*(1-.12*i))}else smp(B[k],t,v)}
// 808 : sinus + triangle + carré filtré, clic d'attaque, chute de hauteur, saturation (3 profils)
function voice808(f,t,dur,fromM,vel=1){const P=P8(),o=ctx.createOscillator(),o2=ctx.createOscillator(),o3=ctx.createOscillator(),g=ctx.createGain(),m2=ctx.createGain(),m3=ctx.createGain(),f3=ctx.createBiquadFilter();
 o.type='sine';o2.type='triangle';o3.type='square';f3.type='lowpass';f3.frequency.value=700;
 const f0=fromM!=null?hz(fromM):f*(1+P.tr*1.2),gt=fromM!=null?P.glide:.04,drift=(Math.random()*2-1)*P.pv*25,at=P.atk/1000,rl=P.rel/1000;
 [o,o2,o3].forEach(x=>{x.detune.value=drift;x.frequency.setValueAtTime(f0,t);x.frequency.exponentialRampToValueAtTime(f,t+gt)});
 m2.gain.value=P.harm*.8;m3.gain.value=P.harm*.4;o2.connect(m2);o3.connect(f3);f3.connect(m3);o.connect(g);m2.connect(g);m3.connect(g);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.7*vel,t+at);g.gain.exponentialRampToValueAtTime(Math.max(.02,P.sus)*.7*vel,t+Math.max(at+.02,dur));g.gain.exponentialRampToValueAtTime(.0001,t+dur+rl);
 if(fromM==null&&P.tr>0)tone(t,f*4,f*1.5,.03,P.tr*.7*vel,'sine',out);
 g.connect(shaper);[o,o2,o3].forEach(x=>{x.start(t);x.stop(t+dur+rl+.05)})}
// ---- Accords : progressions sombres, rythmes, sons ----
const CT={m:[0,3,7],M:[0,4,7],m7:[0,3,7,10],M7:[0,4,7,11],d7:[0,4,7,10],dim:[0,3,6]},CS={m:'m',M:'',m7:'m7',M7:'maj7',d7:'7',dim:'dim'};
const PROGS=[['i – VI – III – VII',[[0,'m'],[8,'M'],[3,'M'],[10,'M']]],['i – iv – v – i',[[0,'m'],[5,'m'],[7,'m'],[0,'m']]],['i – VII – VI – V (andalouse)',[[0,'m'],[10,'M'],[8,'M'],[7,'M']]],
 ['i – ♭II (hijaz)',[[0,'m'],[1,'M'],[0,'m'],[1,'M']]],['i – VI – iv – V',[[0,'m'],[8,'M'],[5,'m'],[7,'M']]],['i – iv – VII – III',[[0,'m'],[5,'m'],[10,'M'],[3,'M']]],
 ['i – III – VII – VI',[[0,'m'],[3,'M'],[10,'M'],[8,'M']]],['i – v – VI – iv',[[0,'m'],[7,'m'],[8,'M'],[5,'m']]],['i – VI – VII – i',[[0,'m'],[8,'M'],[10,'M'],[0,'m']]],
 ['i – iv – i – V',[[0,'m'],[5,'m'],[0,'m'],[7,'M']]],['m7 – m7 – 7 – maj7 (jazzy)',[[0,'m7'],[5,'m7'],[10,'d7'],[3,'M7']]],['i – ♭II – i – VII',[[0,'m'],[1,'M'],[0,'m'],[10,'M']]]];
const RHY=[['Hold',cl=>[[0,cl,'all']]],['Pulse',cl=>{const a=[];for(let t=0;t<cl;t+=4)a.push([t,4,'all']);return a}],
 ['Stabs',cl=>{const a=[];for(let b=0;b<cl;b+=16)[0,3,6,10].forEach(o=>{if(b+o<cl)a.push([b+o,o===6?3:2,'all'])});return a}],
 ['Arp',cl=>{const a=[];for(let t=0,i=0;t<cl;t+=2,i++)a.push([t,3,i]);return a}],['Strum',cl=>[0,1,2,3].map(i=>[i,Math.max(1,cl-i),i])]];
const INS=['Piano','Bell','Strings','Pad'];
function voicing(off,type,key=S.key){const root=48+(key+off)%12,ns=CT[type].map(i=>root+i);while(Math.max(...ns)>67){ns[ns.indexOf(Math.max(...ns))]-=12}return ns.sort((a,b)=>a-b)}
function buildMelFor(T){if(T.mp.prog<0)return[];const P=PROGS[T.mp.prog][1],cl=T.loop/P.length,ev=[];
 P.forEach(([off,type],ci)=>{const ns=voicing(off,type,T.key),s0=ci*cl;RHY[T.mp.rhy][1](cl).forEach(([st,l,w])=>{(w==='all'?ns:[ns[w%ns.length]]).forEach(m=>ev.push({s:s0+st,l:Math.min(l,cl-st),m:m+12*T.mp.oct}));if(w==='all'&&T.mp.inst!=='Bell')ev.push({s:s0+st,l:Math.min(l,cl-st),m:36+(T.key+off)%12+12*T.mp.oct,v:.7})})});return ev}
function buildMel(){S.mel=buildMelFor(S)}
function voiceMel(f,t,dur,v,pan=0){const I=S.mp.inst,g=ctx.createGain(),pn=ctx.createStereoPanner(),end=t+Math.max(.2,dur),O=[];pn.pan.value=pan;g.connect(pn);pn.connect(out);
 if(mrv){const sg=ctx.createGain();sg.gain.value=.55;g.connect(sg);sg.connect(mrv)}
 const osc=(type,fr,vol,det,dest)=>{const o=ctx.createOscillator(),x=ctx.createGain();o.type=type;o.frequency.value=fr;o.detune.value=det;x.gain.value=vol;o.connect(x);x.connect(dest);O.push(o);return o};
 const env=(at,rl,vol)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+at);g.gain.setValueAtTime(vol,Math.max(t+at,end));g.gain.exponentialRampToValueAtTime(.0001,end+rl);return end+rl+.05};
 let stop=end+.3;
 if(I==='Piano'){const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(5000,f*10),t);lp.frequency.exponentialRampToValueAtTime(Math.max(600,f*2.2),t+1.6);lp.connect(g);
  osc('sine',f,.9,-4,lp);osc('sine',f,.9,4,lp);osc('triangle',f*2,.28,0,lp);osc('sine',f*3,.1,3,lp);osc('sine',f/2,.35,0,lp);
  const nz=ctx.createBufferSource(),nf=ctx.createBiquadFilter(),ng=ctx.createGain();nz.buffer=nb;nf.type='bandpass';nf.frequency.value=2200;nf.Q.value=1.2;ng.gain.setValueAtTime(.8*v,t);ng.gain.exponentialRampToValueAtTime(.001,t+.03);nz.connect(nf);nf.connect(ng);ng.connect(g);nz.start(t,Math.random()*.5);nz.stop(t+.05);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.09*v,t+.006);g.gain.exponentialRampToValueAtTime(.0006,t+2.4);stop=t+2.5}
 else if(I==='Bell'){const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=6000;lp.connect(g);
  const c=osc('sine',f,1,0,lp),c2=osc('sine',f,.6,7,lp),m=ctx.createOscillator(),mg=ctx.createGain();m.frequency.value=f*3.5;mg.gain.setValueAtTime(f*2.2,t);mg.gain.exponentialRampToValueAtTime(f*.08,t+1.4);m.connect(mg);mg.connect(c.frequency);mg.connect(c2.frequency);O.push(m);osc('sine',f*2,.2,0,lp);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.09*v,t+.004);g.gain.exponentialRampToValueAtTime(.0006,t+3);stop=t+3.1}
 else if(I==='Strings'){const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;lp.Q.value=.6;lp.connect(g);const lf=ctx.createOscillator(),lg=ctx.createGain();lf.frequency.value=5.2;lg.gain.value=7;lf.connect(lg);O.push(lf);
  [-14,-5,5,14].forEach(d=>{const o=osc('sawtooth',f,.5,d,lp);lg.connect(o.detune)});osc('sine',f/2,.35,0,lp);stop=env(.16,.4,.05*v)}
 else{const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=850;lp.Q.value=.8;lp.connect(g);const lf=ctx.createOscillator(),lg=ctx.createGain();lf.frequency.value=.25;lg.gain.value=300;lf.connect(lg);lg.connect(lp.frequency);O.push(lf);
  [-18,-9,0,9,18].forEach(d=>osc('sawtooth',f,.35,d,lp));osc('triangle',f*2,.18,3,lp);osc('sine',f/2,.35,0,lp);stop=env(.55,.9,.045*v)}
 O.forEach(o=>{o.start(t);o.stop(stop)})}
// La 808 et les accords sont calculés hors-ligne (une boucle entière), puis rejoués : presque aucune charge pendant la lecture
function renderPart(kind){const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,sr=ctx.sampleRate,dur=S.loop*sd(),oc=new OC(kind==='mel'?2:1,Math.ceil(sr*(dur+2.5)),sr),keep=[ctx,out,shaper];
 ctx=oc;out=oc.createGain();out.connect(oc.destination);
 if(kind==='bass'){const bl=bassChain(oc,out);shaper=bl.shaper;duckBass(bl.duck,S,0);S.bass.forEach(n=>bass(n,n.s*sd()))}
 else{const mi=oc.createGain(),ws=oc.createWaveShaper(),lp7=oc.createBiquadFilter(),rvm=oc.createConvolver(),wet=oc.createGain();
  ws.curve=sat(1.5);ws.oversample='2x';lp7.type='lowpass';lp7.frequency.value=7500;mi.connect(ws);ws.connect(lp7);lp7.connect(oc.destination);
  rvm.buffer=IR;wet.gain.value=.3;rvm.connect(wet);wet.connect(lp7);out=mi;mrv=rvm;S.mel.forEach(n=>playMel(n,n.s*sd()))}
 const p=oc.startRendering();[ctx,out,shaper]=keep;mrv=null;return p}
function rebake(){if(!ctx)return;clearTimeout(bkT);bkT=setTimeout(()=>{bakeNow().catch(()=>{})},180)}
async function bakeNow(){clearTimeout(bkT);const g=++bakeGen,r=await Promise.all([renderPart('bass'),renderPart('mel')]);if(g===bakeGen){bk.bass=r[0];bk.mel=r[1]}}
function playLoops(t,s){const o=s*sd();if(bk.bass)smp(bk.bass,t,1,o);if(bk.mel&&!S.mp.mute)smp(bk.mel,t,1,o)}
const playMel=(n,t)=>voiceMel(hz(n.m),t,n.l*sd(),(n.v||1)*(.9+Math.random()*.1),((n.m*7)%11)/11*1.2-.6);
const prevN=n=>{let b=null;S.bass.forEach(x=>{if(x.s<n.s&&(!b||x.s>b.s))b=x});return b};
const effLen=n=>{let l=n.l*P8().len;S.bass.forEach(x=>{if(x.s>n.s&&x.s-n.s<l)l=x.s-n.s});return Math.max(1,l)};
function bass(n,t){const p=n.g?prevN(n):null;voice808(hz(n.m),t,effLen(n)*sd(),p?p.m:null,.92+Math.random()*.08)}
