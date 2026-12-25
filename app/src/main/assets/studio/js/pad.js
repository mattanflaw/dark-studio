// ---- Transport ----
function tick(){while(next<ctx.currentTime+.2){const s=step,t=next;
  TR.forEach(([k])=>{const v=S.pat[k][s];if(v&&!S.mute[k])hit(k,t,v,sd(),(s%2?.82:1)*(.9+Math.random()*.2))});
  if(bk.bass){if(s===0||firstTick)playLoops(t,s)}else{S.bass.forEach(n=>{if(n.s===s)bass(n,t)});if(!S.mp.mute)S.mel.forEach(n=>{if(n.s===s)playMel(n,t)})}
  firstTick=false;
  setTimeout(()=>mark(s),Math.max(0,(t-ctx.currentTime)*1000));next+=sd();step=(step+1)%S.loop}}
function clearPh(){phEls.forEach(d=>d.classList.remove('ph'));phEls=[]}
function mark(s){if(!on)return;clearPh();if(Math.floor(s/16)!==mv)return;const c=s%16;TR.forEach(([k])=>phEls.push(cells[k][c]));rc.forEach(r=>phEls.push(r[c]));rm.forEach(r=>phEls.push(r[c]));phEls.forEach(d=>d.classList.add('ph'))}
let starting=false;
async function startPlay(){if(starting||on)return;if(songOn)endSong(true);starting=true;audio();if(!bk.bass)try{await bakeNow()}catch(e){}starting=false;on=true;firstTick=true;play.textContent='⏸';next=ctx.currentTime+.05;anchorT=next;anchorS=step;tick();timer=setInterval(tick,25)}
function stopPlay(){on=false;clearInterval(timer);play.textContent='▶';clearPh()}
play.onclick=()=>on?stopPlay():startPlay();
rs.onclick=()=>{audio();step=0;anchorS=0;if(on){next=ctx.currentTime+.05;anchorT=next}clearPh()};
rec.onclick=()=>{recSnap=false;armed=!armed;rec.className=armed?'on':'';if(armed&&!on)startPlay()};
lp.onclick=()=>{snap();const a=[16,32,64,128];S.loop=a[(a.indexOf(S.loop)+1)%4];step%=S.loop;if(mv>=S.loop/16)mv=0;buildMel();save();paintAll()};
tap.onclick=()=>{const n=performance.now();if(taps.length&&n-taps[taps.length-1]>2000)taps=[];if(!taps.length)snap();taps.push(n);taps=taps.slice(-5);
 if(taps.length>1){const b=Math.round(60000/((taps[taps.length-1]-taps[0])/(taps.length-1)));setBpm(Math.max(60,Math.min(200,b)))}};
function setBpm(b){const p=on?pos():0;S.bpm=b;bpm.value=b;bv.textContent=b;if(on){anchorS=p;anchorT=ctx.currentTime}save()}
bpm.oninput=()=>setBpm(+bpm.value);
// ---- Drums UI ----
const cells={},board=$('board');
TR.forEach(([k,n])=>{const r=document.createElement('div');r.className='tr';const b=document.createElement('button');b.className='lb';b.textContent=n;b.id='lb'+k;b.onclick=()=>{snap();S.mute[k]=!S.mute[k];save();paintD()};r.append(b);cells[k]=[];
 for(let c=0;c<16;c++){const d=document.createElement('div');d.className='st';d.onclick=()=>tapD(k,c);r.append(d);cells[k][c]=d}board.append(r)});
TR.forEach(([k,n])=>{const b=document.createElement('button');b.className='pad';b.textContent=n;b.onpointerdown=e=>{e.preventDefault();audio();hit(k,ctx.currentTime,1,sd());if(armed&&on){recSnap1();const i=near();S.pat[k][i]=1;save();paintD()}};$('pads').append(b)});
function paintD(){TR.forEach(([k])=>{$('lb'+k).className='lb'+(S.mute[k]?' m':'');for(let c=0;c<16;c++){const v=S.pat[k][mv*16+c],d=cells[k][c];d.className='st'+(c%4===0&&c?' g':'')+(c%8<4?' b':'')+(v?' on2':'');d.textContent=v>1?v:''}})}
function tapD(k,c){audio();snap();const i=mv*16+c,a=S.pat[k];a[i]=k==='hat'?(a[i]+1)%5:a[i]?0:1;if(a[i])hit(k,ctx.currentTime,a[i],sd());save();paintD()}
// ---- 808 UI ----
const rc=[],roll=$('roll'),ROWS=13,base=()=>29+((S.key-5+12)%12)+12*oct,rowM=r=>base()+ROWS-1-r;
const nm=m=>NN[m%12]+(Math.floor(m/12)-1);
for(let r=0;r<ROWS;r++){const row=document.createElement('div');row.className='tr';const l=document.createElement('div');l.className='rl';l.id='rl'+r;row.append(l);rc[r]=[];
 for(let c=0;c<16;c++){const d=document.createElement('div');d.className='cc';d.onclick=()=>tap8(r,c);row.append(d);rc[r][c]=d}roll.append(row)}
[1,2,4,8,16].forEach(n=>{const b=document.createElement('button');b.textContent=n;b.style.flex='1';b.className=n===len?'sel':'';b.onclick=()=>{len=n;[...$('lens').children].forEach(x=>x.className=+x.textContent===n?'sel':'')};$('lens').append(b)});
for(let i=0;i<13;i++){const b=document.createElement('button');b.className='key';b.onpointerdown=e=>{e.preventDefault();audio();const m=base()+i;voice808(hz(m),ctx.currentTime,.6,null);
  if(armed&&on){recSnap1();const s=near();S.bass=S.bass.filter(n=>n.s!==s);S.bass.push({s,l:Math.min(len,S.loop-s),m,g:0});sel=S.bass.length-1;save();paint8()}};$('keys').append(b)}
const rm=[];(function(){const m=$('mini');for(let r=0;r<ROWS;r++){const row=document.createElement('div');row.className='mr';rm[r]=[];for(let c=0;c<16;c++){const d=document.createElement('div');d.className='mc';row.append(d);rm[r][c]=d}m.append(row)}})();
function paintMini(){const sc=MODES[S.mode],b0=base();
 for(let r=0;r<ROWS;r++){const m=rowM(r),deg=(m-S.key+120)%12;for(let c=0;c<16;c++)rm[r][c].className='mc'+(c%4===0&&c?' g':'')+(deg===0?' root':sc.includes(deg)?' in':'')}
 S.bass.forEach(n=>{const r=ROWS-1-(n.m-b0);if(r<0||r>=ROWS)return;for(let i=n.s;i<Math.min(n.s+n.l,L);i++){const c=i-mv*16;if(c<0||c>15)continue;rm[r][c].classList.add(i===n.s?'s':'t')}})}
$('mini').onclick=()=>$('ed').classList.add('show');$('edx').onclick=()=>$('ed').classList.remove('show');
$('cfb').onclick=()=>$('cf').classList.add('show');$('cfx').onclick=()=>$('cf').classList.remove('show');
function paint8(){const sc=MODES[S.mode],b0=base();
 for(let r=0;r<ROWS;r++){const m=rowM(r),deg=(m-S.key+120)%12;$('rl'+r).textContent=nm(m);$('rl'+r).className='rl'+(deg===0?' r':'');
  for(let c=0;c<16;c++){rc[r][c].textContent='';rc[r][c].className='cc'+(c%4===0&&c?' g':'')+(deg===0?' root':sc.includes(deg)?' in':'')}}
 S.bass.forEach((n,j)=>{const r=ROWS-1-(n.m-b0);if(r<0||r>=ROWS)return;
  for(let i=n.s;i<Math.min(n.s+n.l,L);i++){const c=i-mv*16;if(c<0||c>15)continue;const d=rc[r][c];d.classList.add(i===n.s?'s':'t');if(j===sel)d.classList.add('sl');d.textContent=i===n.s&&n.g?'↗':''}});
 [...$('keys').children].forEach((k,i)=>{const m=b0+i;k.textContent=nm(m);k.className='key'+([1,3,6,8,10].includes(m%12)?' sh':'')});
 $('oc').textContent='Octave: '+(oct>0?'+':'')+oct;$('sat').value=S.sat*100;$('gt').value=S.glide*100;pf.value=profName(S.prof);
 const n=S.bass[sel];$('info').textContent=n?nm(n.m)+' · '+n.l+' step'+(n.l>1?'s':'')+(n.g?' · glides from the previous note':''):'Tap an empty cell to add a note, tap a note to select it.';
 $('gl').className=n&&n.g?'sel':'';[gl,lm,lpl,dl].forEach(x=>x.disabled=!n);paintMini()}
function tap8(r,c){audio();const m=rowM(r),i=mv*16+c;let j=S.bass.findIndex(n=>n.m===m&&i>=n.s&&i<n.s+n.l);
 if(j<0){snap();S.bass=S.bass.filter(n=>n.s!==i);S.bass.push({s:i,l:Math.min(len,Math.max(1,S.loop-i)),m,g:0});j=S.bass.length-1;save()}
 sel=j;voice808(hz(m),ctx.currentTime,.6,null);paint8()}
gl.onclick=()=>{const n=S.bass[sel];if(n){snap();n.g=n.g?0:1;save();paint8()}};
lm.onclick=()=>{const n=S.bass[sel];if(n){snap();n.l=Math.max(1,n.l-1);save();paint8()}};
lpl.onclick=()=>{const n=S.bass[sel];if(n){snap();n.l=Math.min(S.loop-n.s,n.l+1);save();paint8()}};
dl.onclick=()=>{if(S.bass[sel]){snap();S.bass.splice(sel,1);sel=-1;save();paint8()}};
$('sat').oninput=()=>{S.sat=$('sat').value/100;if(shaper)shaper.curve=curve();save()};
$('gt').oninput=()=>{S.glide=$('gt').value/100;save()};
pf.onchange=()=>{snap();S.prof=pf.value;S.b8=null;S.sat=B8[pf.value].sat;S.glide=B8[pf.value].glide;save();paintAll()};
$('oc').onclick=()=>{oct=oct>=1?-1:oct+1;sel=-1;paint8()};
// ---- Global ----
function renderBars(){const b=$('bars');b.textContent='';for(let i=0;i<S.loop/16;i++){const x=document.createElement('button');x.textContent=i+1;x.className='tab'+(i===mv?' on':'');x.onclick=()=>{mv=i;paintAll()};b.append(x)}}
function paintAll(){if(mv>=S.loop/16)mv=0;paintD();paint8();renderBars();bpm.value=S.bpm;bv.textContent=S.bpm;ky.value=S.key;md.value=S.mode;pf.value=profName(S.prof);paintMel();if(typeof paintLab==='function')paintLab();paintNames();lp.textContent='Loop: '+(S.loop/16)+(S.loop>16?' bars':' bar')}
ky.onchange=()=>{snap();S.key=+ky.value;sel=-1;buildMel();save();paintAll()};md.onchange=()=>{snap();S.mode=md.value;buildMel();save();paintAll()};
sty.onchange=()=>{if(confirm('Load this style? It replaces the current beat.')){snap();S=expand(STY[sty.value]);sel=-1;if(shaper)shaper.curve=curve();save();paintAll()}};
clr.onclick=()=>{if(confirm('Clear everything?')){snap();S.pat=blank();S.bass=[];sel=-1;save();paintAll()}};
cp.onclick=()=>{if(mv>=S.loop/16-1)return;snap();const a=mv*16,b=a+16;TR.forEach(([k])=>{for(let i=0;i<16;i++)S.pat[k][b+i]=S.pat[k][a+i]});
 S.bass=S.bass.filter(n=>n.s<b||n.s>=b+16);S.bass.filter(n=>n.s>=a&&n.s<a+16).forEach(n=>S.bass.push({...n,s:n.s+16}));save();mv++;paintAll()};
PROGS.forEach(([n],i)=>mpg.add(new Option(n,i)));mpg.insertBefore(new Option('Progression ▾','-1'),mpg.firstChild);RHY.forEach(([n],i)=>mry.add(new Option(n,i)));INS.forEach(n=>$('min').add(new Option(n,n)));
function paintMel(){mpg.value=S.mp.prog;mry.value=S.mp.rhy;$('min').value=S.mp.inst;$('moc').textContent='Oct '+(S.mp.oct>0?'+':'')+S.mp.oct;$('mmu').className='fx'+(S.mp.mute?' sel':'');
 $('mtx').textContent=S.mp.prog<0?'Pick a progression or roll the dice.':PROGS[S.mp.prog][1].map(([o,t])=>NN[(S.key+o)%12]+CS[t]).join(' · ')}
mpg.onchange=()=>{snap();S.mp.prog=+mpg.value;buildMel();save();paintAll()};
mry.onchange=()=>{snap();S.mp.rhy=+mry.value;buildMel();save();paintAll()};
$('min').onchange=()=>{snap();S.mp.inst=$('min').value;save()};
$('moc').onclick=()=>{snap();S.mp.oct=S.mp.oct>=1?-1:S.mp.oct+1;buildMel();save();paintAll()};
$('mmu').onclick=()=>{snap();S.mp.mute=S.mp.mute?0:1;save();paintAll()};
$('mcl').onclick=()=>{snap();S.mp.prog=-1;S.mel=[];save();paintAll()};
$('mgn').onclick=()=>{snap();let k;do{k=Math.floor(Math.random()*PROGS.length)}while(k===S.mp.prog&&PROGS.length>1);S.mp.prog=k;S.mp.rhy=Math.floor(Math.random()*RHY.length);buildMel();save();paintAll()};
