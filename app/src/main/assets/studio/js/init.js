// Boutons 🎲 de la page Pad : dans le style choisi
STYLES.filter(x=>!x.fixed).forEach(x=>sg.add(new Option('Style: '+x.name,x.id)));
function styleGen(kind){snap();const st=STYLES.find(x=>x.id===sg.value),r=rng(newSeed());
 if(kind==='808'){S.bass=tileBass(gen808Core(r,st.R,{kick:S.pat.kick.slice(0,32)}),S);S.nm.bass=st.name+' · 🎲';S.prof=st.pf;S.b8=null;S.sat=st.st;S.glide=st.gl;vi=-1}
 else if(kind==='drums'){S.pat=tilePat(genBeatCore(r,st.R));for(let b=3;b<S.loop/16;b+=4)fillBar(S.pat,b*16,r);S.nm.beat=st.name+' · 🎲'}
 else{S.mp={prog:pickOf(r,st.pg),rhy:pickOf(r,st.ry),inst:pickOf(r,st.in),oct:0,mute:0};S.mel=buildMelFor(S);S.nm.mel=st.name+' · 🎲'}
 sel=-1;if(shaper)shaper.curve=curve();save();paintAll()}
{const o8=$('g8').onclick,od=$('gd').onclick,om=$('mgn').onclick;$('g8').onclick=()=>sg.value?styleGen('808'):o8();$('gd').onclick=()=>sg.value?styleGen('drums'):od();$('mgn').onclick=()=>sg.value?styleGen('mel'):om()}
SN.forEach(n=>$('nbn').add(new Option(n,n)));[1,2,4,8,16].forEach(n=>$('nbb').add(new Option(n+' bars',n)));
const ed1=f=>{snap();f(S.song[sb]);save();renderSong()};
$('nbn').onchange=()=>ed1(b=>b.n=$('nbn').value);$('nbb').onchange=()=>ed1(b=>b.bars=+$('nbb').value);
$('nbd').onchange=()=>ed1(b=>b.d=+$('nbd').value);$('nb8').onchange=()=>ed1(b=>b.b=+$('nb8').value);$('nbm').onchange=()=>ed1(b=>b.m=+$('nbm').value);
$('nbf').onclick=()=>ed1(b=>b.fill=b.fill?0:1);$('nbv').onclick=()=>ed1(b=>b.v=b.v?0:1);$('nbx').onclick=()=>ed1(b=>b.fade=b.fade?0:1);
$('nbl').onclick=()=>{if(sb>0){snap();const a=S.song;[a[sb-1],a[sb]]=[a[sb],a[sb-1]];sb--;save();renderSong()}};
$('nbr').onclick=()=>{if(sb<S.song.length-1){snap();const a=S.song;[a[sb+1],a[sb]]=[a[sb],a[sb+1]];sb++;save();renderSong()}};
$('nbc').onclick=()=>{snap();S.song.splice(sb+1,0,{...S.song[sb]});sb++;save();renderSong()};
$('nbk').onclick=()=>{if(S.song.length>1){snap();S.song.splice(sb,1);sb=Math.min(sb,S.song.length-1);save();renderSong()}};
$('nba').onclick=()=>{snap();S.song.splice(sb+1,0,{n:'Verse',bars:8,d:1,b:1,m:1,fill:0,fade:0,v:0});sb++;save();renderSong()};
$('stp').onchange=()=>{const k=$('stp').value;if(k&&confirm('Replace the current structure?')){snap();S.song=SONGT[k]();sb=0;save();renderSong()}$('stp').selectedIndex=0};
$('sp').onclick=startSong;
undoBtn();paintAll();
