// Four licensed Pixabay tracks and close-up sound effects. The wind,
// river bed and birds are positioned independently of the action samples.
const Score=(()=>{
 let ctx,master,enabled=true,ambient,river,riverPan,bed,bird=0,step=0,scene=-1,mix=.65,music=true,lastEffect=-1
 const rnd=(a,b)=>a+(b-a)*Math.random()
 // Four composed movements. There is at most one active and one outgoing
 // track. Music and the recording have separate gain paths, so the playback
 // head never needs to be restarted when the narrator takes a breath.
 const pieces=['woods','discover','summit','one']
 let current=null,requested='',fetching=null,stem=null,quiet=null,enabledTrack=false
 let retry=0
 const movements=stage=>stage<6?0:stage<10?1:stage<13?2:3
 function fade(item,seconds=1.7){
  if(!item)return
  const t=ctx.currentTime,p=item.gain.gain
  if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t)
  else{const now=p.value;p.cancelScheduledValues(t);p.setValueAtTime(now,t)}
  p.linearRampToValueAtTime(.0001,t+seconds)
  item.audio.onended=()=>{item.audio.disconnect();item.gain.disconnect()}
  try{item.audio.stop(t+seconds+.02)}catch{}
 }
 function change(name){
  if(!ctx||!music||!enabled||current?.name===name||requested===name||retry>ctx.currentTime)return
  requested=name
  const ticket=fetching={}
  fetch('assets/audio/score/'+name+'.mp3').then(r=>{
   if(!r.ok)throw Error('音樂讀取失敗')
   return r.arrayBuffer()
  }).then(a=>ctx.decodeAudioData(a)).then(buffer=>{
   if(ticket!==fetching||!music||!enabled)return
   const audio=ctx.createBufferSource(),gain=ctx.createGain(),t=ctx.currentTime
   const before=current
   audio.buffer=buffer;audio.loop=true;audio.connect(gain);gain.connect(stem)
   gain.gain.setValueAtTime(.0001,t)
   gain.gain.linearRampToValueAtTime(1,t+(before?2.07:.86))
   audio.start()
   current={name,audio,gain};fade(before)
   requested='';enabledTrack=true
  }).catch(e=>{
   if(ticket!==fetching)return
   requested='';retry=ctx.currentTime+9
   console.warn('未能播放山水配樂',e)
  })
 }
 function volume(stage,paused){
  if(!stem)return
  if(!enabled||!music){
   requested='';fetching=null;fade(current,.28);current=null;enabledTrack=false;quiet=null
   return
  }
  const name=pieces[movements(stage)]
  if(requested&&requested!==name){requested='';fetching=null}
  change(name)
  const target=Recital.active?.074:paused?.212:stage<0?.285:.316
  if(target!==quiet){quiet=target;smooth(stem.gain,target,Recital.active?.065:.48)}
 }

 const levels=new WeakMap()
 const smooth=(param,value,seconds=.25)=>{
  if(Math.abs(value-levels.get(param))<.00005)return
  levels.set(param,value);param.setTargetAtTime(value,ctx.currentTime,seconds)
 }
 function attach(source,target,pan){
  if(ctx.createStereoPanner&&pan){
   let p=ctx.createStereoPanner();p.pan.value=pan;source.connect(p);p.connect(target)
  }else source.connect(target)
 }
 function landscape(name,output=master){
  const gain=ctx.createGain()
  gain.gain.value=0;gain.connect(output)
  sample(name).then(clip=>{
   const src=ctx.createBufferSource()
   src.buffer=clip;src.loop=true;src.connect(gain);src.start()
  })
  return gain
 }
 // Start fetching the short menu click while the title is on screen.
 const fetchSound=name=>fetch('assets/audio/effects/'+name+'.mp3').then(r=>r.arrayBuffer())
 const clickBytes=fetchSound('click'),files=new Map()
 const sample=name=>{
  if(!files.has(name)){
   const wav=(name==='click'?clickBytes:fetchSound(name)).then(bytes=>ctx.decodeAudioData(bytes))
   files.set(name,wav)
  }
  return files.get(name)
 }
 // Capture the intent time. A late footstep after the player has stopped
 // walking is more distracting than a missing sound during initial buffering.
 let pouring=null,sequence=0,foot=0,lastButton=-1
 function finishPour(){
  sequence++
  if(!pouring)return
  const {source,gain}=pouring,t=ctx.currentTime
  gain.gain.setTargetAtTime(.00001,t,.021)
  source.stop(t+.115);pouring=null
 }
 async function sampleAt(name,level,rate=1,pan=0){
  const when=ctx.currentTime, token=sequence
  const clip=await sample(name)
  if(!enabled||name!=='click'&&ctx.currentTime-when>.45||name==='pour'&&token!==sequence)return
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=clip;source.playbackRate.value=rate
  gain.gain.value=level
  source.connect(gain);attach(gain,master,pan)
  if(name==='pour')pouring={source,gain}
  source.onended=()=>{if(pouring?.source===source)pouring=null;source.disconnect();gain.disconnect()}
  source.start()
 }
 const interactive='sweep pour sip row cut pack write sit'.split(' ')
 const surfaces=['earth','grass','boards','rock','ford']
 function preload(){
  for(const name of ['click','page','collect','bird',...surfaces.flatMap(n=>[n+1,n+2]),...interactive])sample(name)
 }
 function walkSound(ground){
  const left=(++foot%2)===1
  const k=surfaces.indexOf(ground)
  sampleAt(ground+(left?'1':'2'),[.26,.33,.25,.26,.28][k],rnd(.94,1.05),left?-.114:.114)
 }
 function start(){
  if(!enabled)return
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)()
    master=ctx.createGain();master.gain.value=mix;master.connect(ctx.destination);sample('click');Recital.attach(ctx,master)
    stem=ctx.createGain();stem.gain.value=.001;stem.connect(master)
    preload()
    ambient=landscape('forest')
    riverPan=ctx.createStereoPanner();riverPan.connect(master)
    river=landscape('stream',riverPan)
    bed=landscape('wind')
    bird=ctx.currentTime+3.5
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   volume(scene,false)
  }catch{}
 }
 function config(opts){
  enabled=opts.sound;mix=opts.volume/100;music=opts.music;Recital.config(opts)
  if(ctx){smooth(master.gain,enabled?mix:0,.08);volume(scene,false)}
 }
 function act(kind){
  if(!ctx||!enabled)return
  if(kind==='pack')return sampleAt('pack',.32,rnd(.91,1.09),.08)
  if(kind==='chop')return sampleAt('cut',.34,rnd(.92,1.05),.16)
  if(kind==='paddle')return sampleAt('row',.38,rnd(.94,1.04),.27)
  if(kind==='collect')return sampleAt('collect',.22,1)
  if(kind==='step')return walkSound('earth')
  const t=ctx.currentTime
  if(t-lastButton<.052&&kind!=='page')return
  lastButton=t
  if(kind==='page')sampleAt('page',.27,rnd(.96,1.04))
  else sampleAt('click',kind==='error'?.27:.26,({enter:.97,close:.91,error:.75})[kind]||1)
 }
 function update(E,playing,paused){
  if(!ctx||!enabled)return
  let t=ctx.currentTime,k=playing?E.index:-1,R=playing?E.region:{},film=E?.mode==='film'
  if(k!==scene){
   scene=k;step=0;lastEffect=-1;previous=-1;finishPour()
  }
  const air=(Recital.active?.49:1)*(paused?.58:1)
  smooth(ambient.gain,air*(R.forest?.101:R.hill?.068:R.boat?.021:.012),.65)
  smooth(bed.gain,air*(R.peak?.101:R.forest?.028:R.boat?.061:.019),.78)
  const lateral=R.forest?R.curve(E.cam.position.z)-E.cam.position.x:0
  const dist=Math.abs(lateral)
  smooth(riverPan.pan,R.forest?.77*Math.tanh(lateral*.56)*E.cam.matrixWorld.elements[0]:0,.14)
  smooth(river.gain,air*(R.boat?.085:R.forest?.146/(1+dist*.41):.00001))
  volume(k,paused)
  if(!playing||paused){if(pouring)finishPour();return}
  if(t>=bird&&!Recital.active&&(R.forest||R.hill)){sampleAt('bird',.084,rnd(.89,1.08),rnd(-.72,.72));bird=t+rnd(9,24)}
  if(!film&&Math.abs(E.walkT-step)>Math.PI){
   step=E.walkT
   const ground=R.walk.surfaceKind(E.pos.x,E.pos.z)
   walkSound(ground)
  }
  if(film){
   const f=E.progress,action=E.action,delta=f-previous
   const crossed=at=>previous<at&&f>=at&&delta<.18
   if(f!==previous){
    if(k===3){
     if(crossed(.086))sampleAt('sweep',.39,1,-.18)
     if(crossed(.205))sampleAt('sit',.3)
     if(crossed(.496))sampleAt('sip',.31)
    }
    if(k===13&&crossed(.568))sampleAt('sip',.31)
    if(k===4&&!action&&(crossed(.568)||crossed(.637)))act('pack')
    if(k===9&&crossed(.456))sampleAt('sit',.34)
    if(!action&&k===7&&[.17,.35,.54].some(crossed))act('paddle')
    if(!action&&k===8&&[.214,.354,.489].some(crossed))act('chop')
    if(k===15&&f>.47&&f<.79&&t-lastEffect>.25){
     sampleAt('write',.26,rnd(.89,1.14),.07);lastEffect=t
    }
   }
   const flow=k===3&&f>.303&&f<.435||k===13&&f>.204&&f<.432
   const running=flow&&(!action||action.flow>.24&&!action.failed)
   if(running&&!pouring&&t-lastPour>.2){
    lastPour=t;sampleAt('pour',.35,k===3?1.05:.92,-.15)
   }
   if(!running&&pouring)finishPour()
   previous=f
  }else{
   if(pouring)finishPour()
   previous=-1
  }
 }
 let previous=-1,lastPour=-1
 function hush(){if(ctx)document.hidden?ctx.suspend().catch(()=>{}):enabled&&ctx.resume().catch(()=>{})}
 document.addEventListener('visibilitychange',hush)
 return {config,start,update,act,get track(){return enabledTrack?current?.name:''},get level(){return stem?.gain.value||0},get status(){return ctx?.state||'idle'}}
})()
