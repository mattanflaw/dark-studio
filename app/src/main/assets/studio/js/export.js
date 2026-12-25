// ---- Export WAV : on rejoue le beat hors-ligne (rendu propre, sans craquements) puis on l'envoie à Android pour l'enregistrer ----
function toWav(b){const ch=b.numberOfChannels,n=b.length,sr=b.sampleRate,bytes=n*ch*2,v=new DataView(new ArrayBuffer(44+bytes)),w=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
 w(0,'RIFF');v.setUint32(4,36+bytes,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,ch,true);v.setUint32(24,sr,true);v.setUint32(28,sr*ch*2,true);v.setUint16(32,ch*2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,bytes,true);
 const d=[];for(let c=0;c<ch;c++)d.push(b.getChannelData(c));let o=44;
 for(let i=0;i<n;i++)for(let c=0;c<ch;c++){const x=Math.max(-1,Math.min(1,d[c][i]));v.setInt16(o,x<0?x*32768:x*32767,true);o+=2}
 return new Uint8Array(v.buffer)}
const b64=u=>{let t='';for(let i=0;i<u.length;i+=8192)t+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(t)};
function toMp3(b){const sr=b.sampleRate,l=b.getChannelData(0),rr=b.numberOfChannels>1?b.getChannelData(1):l,enc=new lamejs.Mp3Encoder(2,sr,192),parts=[],cv=a=>{const x=new Int16Array(a.length);for(let i=0;i<a.length;i++){const v=Math.max(-1,Math.min(1,a[i]));x[i]=v<0?v*32768:v*32767}return x},L=cv(l),R=cv(rr);
 for(let i=0;i<L.length;i+=1152){const d=enc.encodeBuffer(L.subarray(i,i+1152),R.subarray(i,i+1152));if(d.length)parts.push(d)}
 const f=enc.flush();if(f.length)parts.push(f);let n=0;parts.forEach(a=>n+=a.length);const u=new Uint8Array(n);let o=0;parts.forEach(a=>{u.set(a,o);o+=a.length});return u}
async function exportWav(song){
 const say=t=>$(song?'exs2':'exs').textContent=t,mp3=$(song?'exf2':'exf').value==='mp3',tEl=$(song?'ttl2':'ttl');
 if(!window.NexusFile)return say('Export is only available inside NEXUS.');
 if(songOn)endSong(true);audio();if(!B||Object.keys(B).length<6)return say('Sounds are still loading, try again in a second.');
 if(mp3&&!window.lamejs)return say('MP3 encoder not available in this build: choose WAV.');
 if(song&&!bk.bass){try{await bakeNow()}catch(e){}}
 const reps=song?1:+$('exr').value,sr=ctx.sampleRate,steps=song?songLen():S.loop*reps,dur=steps*sd();
 if(dur>420||(!song&&dur>150))return say('Too long: use fewer loops or a shorter song.');
 say(song?'Rendering the song…':'Rendering…');await new Promise(r=>setTimeout(r,30));
 const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,oc=new OC(2,Math.ceil(sr*(dur+2)),sr),keep=[ctx,out,shaper];
 ctx=oc;const comp=oc.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;comp.attack.value=.005;comp.release.value=.15;
 const up=oc.createGain();up.gain.value=.9;const lim=oc.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=6;lim.ratio.value=12;lim.attack.value=.001;lim.release.value=.08;
 comp.connect(up);up.connect(lim);lim.connect(oc.destination);out=comp;
 const bl=bassChain(oc,out);shaper=bl.shaper;if(!song)for(let rep=0;rep<reps;rep++)duckBass(bl.duck,S,rep*S.loop*sd());
 if(song){for(let g=0;g<steps;g++)songStep(g,g*sd())}
 else for(let rep=0;rep<reps;rep++)for(let st=0;st<S.loop;st++){const t=(rep*S.loop+st)*sd();
  TR.forEach(([k])=>{const v=S.pat[k][st];if(v&&!S.mute[k])hit(k,t,v,sd(),st%2?.82:1)});
  S.bass.forEach(n=>{if(n.s===st)bass(n,t)});if(!S.mp.mute)S.mel.forEach(n=>{if(n.s===st)playMel(n,t)})}
 const p=oc.startRendering();[ctx,out,shaper]=keep;
 try{const buf=await p;say(mp3?'Encoding MP3 (can take a minute for a full song)…':'Preparing file…');await new Promise(r=>setTimeout(r,30));
  const wav=mp3?toMp3(buf):toWav(buf),ttl=(tEl.value||'beat').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'beat';
  localStorage.setItem('ttl',tEl.value);
  NexusFile.begin(ttl+(song?'-song':'')+'-'+S.bpm+'bpm-'+NN[S.key].replace('♯','s')+(S.mode==='Minor'?'m':'')+(mp3?'.mp3':'.wav'),mp3?'audio/mpeg':'audio/wav');
  for(let i=0;i<wav.length;i+=393216)NexusFile.chunk(b64(wav.subarray(i,i+393216)));
  say('Choose where to save the file…');NexusFile.finish()}catch(e){say('Export failed.')}}
$('ttl').value=localStorage.getItem('ttl')||'';$('ex').onclick=()=>exportWav(false);$('ex2').onclick=()=>exportWav(true);$('ttl2').value=localStorage.getItem('ttl')||'';$('bb').onclick=()=>window.NexusFile&&NexusFile.open('https://biepbop.nl');window.onExported=ok=>$('exs').textContent=ok?'Saved ✓':'Export cancelled.';
