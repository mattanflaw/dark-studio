// ================= MORCEAU (page 3) : Intro – Hook – Verse – Bridge – Hook – Verse – Outro =================
const SONGT={gold:goldSong,short:()=>goldSong().filter((x,i)=>[0,1,2,4,6].includes(i)),loop:()=>[{n:'Loop',bars:8,d:1,b:1,m:1,fill:0,fade:0,v:0}]};
const songLen=()=>S.song.reduce((a,b)=>a+b.bars*16,0),fmtT=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function locate(g){let a=0;for(let i=0;i<S.song.length;i++){const n=S.song[i].bars*16;if(g<a+n)return{i,q:g-a,blk:S.song[i]};a+=n}const i=S.song.length-1;return{i,q:0,blk:S.song[i]}}
// Un segment de la 808 ou des accords pré-calculés, du pas c sur 'steps' pas, avec un volume qui va de gA à gB
function seg(buf,t,c,steps,natural,gA,gB){const s0=ctx.createBufferSource(),g=ctx.createGain(),e=t+steps*sd();s0.buffer=buf;s0.connect(g);g.connect(out);
 g.gain.setValueAtTime(Math.max(gA,.0001),t);
 if(natural)g.gain.linearRampToValueAtTime(Math.max(gB,.0001),e);else{g.gain.linearRampToValueAtTime(Math.max(gB,.0001),Math.max(t+.001,e-.03));g.gain.linearRampToValueAtTime(.0001,e)}
 s0.start(t,c*sd(),steps*sd()+(natural?1.6:.05))}
function songStep(g,t){const {q,blk}=locate(g),total=blk.bars*16,c=((blk.v?S.loop/2:0)+q)%S.loop,last=total-1;
 if(blk.d)TR.forEach(([k])=>{if(blk.d===2&&k!=='hat'&&k!=='open')return;const v=S.pat[k][c];if(v&&!S.mute[k])hit(k,t,v,sd(),(c%2?.82:1)*(.9+Math.random()*.2))});
 if(blk.fill&&q>=last-3){const j=q-(last-3);hit('hat',t,3+(j>1?1:0),sd());if(j>=2)hit('snare',t,1,sd(),.7)}
 if(q===0||c===0){const left=total-q,steps=Math.min(left,S.loop-c),natural=left>=S.loop-c,f=x=>blk.fade?1-x/total:1;
  if(blk.b&&bk.bass)seg(bk.bass,t,c,steps,natural,1,1);
  if(blk.m&&bk.mel&&!S.mp.mute)seg(bk.mel,t,c,steps,natural,blk.m*f(q),blk.m*f(q+steps))}}
function songMark(g){const {i,q,blk}=locate(g);$('sinfo').textContent=blk.n+' · bar '+(Math.floor(q/16)+1)+'/'+blk.bars;document.querySelectorAll('#tl button').forEach((b,k)=>b.classList.toggle('pl',k===i))}
function songTick(){while(nextS<ctx.currentTime+.2){const g=gStep;if(g>=songLen()){endSong(false);return}songStep(g,nextS);setTimeout(()=>songMark(g),Math.max(0,(nextS-ctx.currentTime)*1000));nextS+=sd();gStep++}}
async function startSong(){if(songOn){endSong(true);return}stopPreview();if(on)stopPlay();audio();if(!bk.bass)try{await bakeNow()}catch(e){}
 songReal=out;sbus=ctx.createGain();sbus.connect(songReal);out=sbus;songOn=true;gStep=0;nextS=ctx.currentTime+.08;$('sp').textContent='■ Stop song';songTick();songTimer=setInterval(songTick,25)}
function endSong(hard){if(!songOn)return;songOn=false;clearInterval(songTimer);const b=sbus;out=songReal;if(hard)b.gain.setTargetAtTime(0,ctx.currentTime,.02);setTimeout(()=>{try{b.disconnect()}catch(e){}},hard?400:4000);
 $('sp').textContent='▶ Play song';document.querySelectorAll('#tl button').forEach(x=>x.classList.remove('pl'));renderSong()}
function renderSong(){const tl=$('tl');tl.textContent='';S.song.forEach((b,i)=>{const x=document.createElement('button');x.textContent=b.n+' '+b.bars;x.className='tab'+(i===sb?' on':'');x.style.minWidth=Math.max(54,b.bars*7)+'px';x.onclick=()=>{sb=i;renderSong()};tl.append(x)});
 if(sb>=S.song.length)sb=0;const b=S.song[sb];$('nbn').value=b.n;$('nbb').value=b.bars;$('nbd').value=b.d;$('nb8').value=b.b;$('nbm').value=b.m;
 [['nbf','fill'],['nbv','v'],['nbx','fade']].forEach(([id,k])=>$(id).className='fx'+(b[k]?' sel':''));
 if(!songOn)$('sinfo').textContent=S.song.reduce((a,x)=>a+x.bars,0)+' bars · '+fmtT(songLen()*sd())}
var SN=['Intro','Hook','Verse','Bridge','Outro','Break','Drop'];
