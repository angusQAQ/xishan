// Inputs drive the actual frame of each body and prop. The sky and foliage
// continue in real time while a traveller is thinking about the next gesture.
const Play=(()=>{
 const $=k=>document.getElementById(k)
 const {abs,min,max,hypot}=Math,unit=x=>max(0,min(1,x))
 const game={
  1:[[.575,.924,'canopy','入深林','向上拖動，仰望密林的樹冠','W','↑',1.87]],
  2:[
   [.15,.484,'spring','窮迴溪','沿溪找出從石隙流下的泉水','F','尋',1.66],
   [.729,.91,'rock','幽泉怪石','點出壓在泉眼上方的怪石','F','尋',1.05]
  ],
  3:[
   [.079,.172,'sweep','披草','按住向右掃開草葉','D','→',1.18],
   [.183,.237,'sit','而坐','向下拖動，屈膝坐下','S','↓',1.1],
   [.301,.437,'pour','傾壺','按住斟酒，入金色區後鬆手','F','傾',2.6],
   [.464,.542,'lift','飲酒','向上提杯飲酒','W','↑',1.21]
  ],
  4:[[.562,.705,'pack','收拾行裝','點選杯和壺，收入行囊','1 / 2','取',1]],
  6:[[.698,.862,'find','始指異之','在群峰中點選高出眾山的西山','F','望',.71]],
  7:[[.138,.694,'row','過湘江','向下划槳三次，橫渡瀟水','S','↓',2.76]],
  8:[[.184,.594,'cut','斫榛莽','按節奏點擊三次，斫開叢莽','F','斫',2.64]],
  9:[[.052,.171,'climb','攀援','向下拖動，借力攀上岩台','S','↓',1.21]],
  10:[[.413,.837,'zoom','尺寸千里','向下滾動滑鼠滾輪，拉遠視野','S','−',5.6]],
  11:[[.19,.42,'river','縈青繚白','在青山之間，點出白色河道','F','尋',.72]],
  12:[[.097,.723,'horizon','莫得其涯','向右環顧天際，尋找山與天的盡頭','D','→',3.52]],
  13:[[.198,.433,'pour','引觴滿酌','按住斟滿，入金色區後鬆手','F','傾',3],[.493,.648,'lift','頹然就醉','向上提杯，望向夕陽','W','↑',1.38]],
  15:[[.473,.771,'write','為之文以志','按住由右向左運筆，記下此遊','A','←',2.68]]
 }
 const search=new Set(['find','river','spring','rock'])
 const shift=(i,j)=>({canopy:'KeyW',horizon:'KeyD',spring:'KeyF',rock:'KeyF',sweep:'KeyD',sit:'KeyS',pour:'KeyF',lift:'KeyW',row:'KeyS',cut:'KeyF',climb:'KeyS',zoom:'KeyS',write:'KeyA',find:'KeyF',river:'KeyF'})[game[i]?.[j]?.[2]]
 let E=null,deck=[],task=null,cursor=0,held=false,assisted=false,pointer=null,begin=0
 let f0=0,active=false,lastHit=0,underway=false
 const P=new THREE.Vector3()
 function pin(el,pos,dy=0){
  P.copy(pos).project(E.cam)
  el.hidden=P.z>1||P.z<0
  const x=max(45,min(innerWidth-45,(P.x+1)*innerWidth*.5)),y=max(innerHeight*.15,min(innerHeight*.665,(1-P.y)*innerHeight*.5+dy))
  el.style.left=x+'px';el.style.top=y+'px'
  return {x,y}
 }
 function updatePins(){
  const t=task
  if(!t)return
  const {type}=t
  if(type==='pack'){
   const {cup,jug}=E.seat
   ;[cup,jug].forEach((prop,n)=>{
    let el=$('take'+n)
    if(t.picked[n]||t.taking===n){el.hidden=true;return}
    pin(el,prop.localToWorld(new THREE.Vector3(0,n?.211:.144,0)),-max(39,min(71,innerHeight*.084)))
   })
  }
  if(search.has(type)){
   const water=E.region.spring
   let pos=type==='find'?E.region.westTop:type==='river'?E.channelAim:
    type==='spring'?water.fall:water.spring.clone().add(new THREE.Vector3(.065,.096,-.192))
   if(!pos)pos=E.callouts?.[0]?.point
   if(pos){
    t.spot=pin($('pinTarget'),pos)
    $('pinTarget').style.opacity=String(t.hits||t.wait>4?1:.16)
   }
  }
 }
 function panel(t){
  const el=$('gesture')
  const isTap=t.type==='cut'||t.type==='row'
  const pick=t.type==='pack'
  el.className='task-'+t.type
  $('verb').textContent=t.title
  $('job').textContent=t.message
  $('keyAlternative').innerHTML=matchMedia('(pointer:coarse)').matches?'':('或按 <kbd>'+t.key+'</kbd>')
  $('gestureGlyph').innerHTML=Journal.icon(({canopy:'up',spring:'focus',rock:'focus',sweep:'next',sit:'down',pour:'pour',lift:'up',pack:'pack',find:'focus',row:'down',cut:'cut',climb:'down',zoom:'zoom',river:'focus',horizon:'next',write:'back'})[t.type]||'hand')
  $('touchKey').setAttribute('aria-label',t.message)
  $('touchKey').disabled=pick
  $('targetRange').hidden=t.type!=='pour'
  $('progressRule').hidden=pick
  $('pulseMarks').innerHTML=isTap?'<i></i><i></i><i></i>':''
  $('gestureDone').hidden=true
  $('takes').hidden=!pick
  $('take0').hidden=$('take1').hidden=true
  $('pinTarget').hidden=true
  el.hidden=false
  document.body.classList.add('performing')
 }
 function enter(row){
  const [from,to,type,title,message,key,symbol,time]=row
  task={from,to,type,title,message,key,symbol,time,wait:0,goal:0,value:0,hits:0,failed:false,done:false,complete:0,picked:[false,false],taking:-1,stroke:0,feedback:0,flow:0}
  E.action=task
  held=false;pointer=null;begin=0;lastHit=-1000
  panel(task)
  if(type==='pour')$('targetRange').style.left='74%'
 }
 function release(){
  const t=task
  held=false;pointer=null
  if(t?.type==='pour'&&!t.failed&&!t.done){
   if(t.value>=.727&&t.value<=.993){
    t.feedback=0;t.done=true;t.goal=1
    $('job').textContent='酒已斟好'
   }else if(t.value>.01&&t.value<.727){
    $('job').textContent='杯未滿，繼續按住斟酒'
    t.feedback=1.23
   }
  }
 }
 function reset(){
  held=false;pointer=null;task=null
  if(E)E.action=null
  $('gesture').hidden=true;$('takes').hidden=true;$('pinTarget').hidden=true
  document.body.classList.remove('performing')
 }
 function stop(){reset();active=false;E=null;deck=[];cursor=0}
 function init(engine,assist){
  stop();E=engine;active=true;assisted=assist
  deck=assisted?[]:game[E.index]||[]
  f0=0
 }
 function pickup(n){
  const t=task
  if(!t||t.type!=='pack'||t.picked[n]||t.taking!==-1||t.done)return
  t.taking=n;t.takeTime=0
  Score.act('pack')
  $('job').textContent='收起'+(n?'酒壺':'銀杯')
 }
 function hit(){
  const t=task
  if(t.hits>=3||t.goal-t.value>.105||t.failed||t.done)return
  if(performance.now()-lastHit<160)return
  lastHit=performance.now()
  t.hits++;t.goal=t.hits/3
  if(t.type==='row')Score.act('paddle');else Score.act('chop')
 }
 function down(x,y,key=false,button=false){
  if(!task||task.done)return
  const t=task
  if(t.type==='pack')return
  if(t.type==='cut'){hit();return}
  if(search.has(t.type)){
   if(key||button||t.spot&&hypot(t.spot.x-x,t.spot.y-y)<max(47,innerWidth*(t.type==='spring'?.081:.064))){
    t.goal=1;t.done=true
    $('job').textContent={river:'「白」借指江水',find:'西山卓然獨立',spring:'「窮」是走到盡頭。這裏藏着一泓幽泉。',rock:'岩石形狀奇異，石下有泉。'}[t.type]
    t.feedback=0
   }else{t.hits++;$('job').textContent='循金光再找一找';t.feedback=1.7}
   return
  }
  held=true;begin=performance.now()
  pointer={x,y,button,key}
  if(t.type==='row'){t.stroke=0;if(button||key)hit()}
 }
 function drag(dx,dy){
  const t=task
  if(!held||!t||t.done||pointer?.button||pointer?.key)return
  const amount=t.type==='horizon'?dx/innerWidth/.486:t.type==='sweep'?dx/innerWidth/.253:t.type==='write'?-dx/innerWidth/.34:
   (t.type==='lift'||t.type==='canopy')?-dy/innerHeight/.227:dy/innerHeight/(t.type==='row'?.113:.235)
  if(t.type==='row'){
   if(dy<-4)t.stroke=0
   t.stroke=unit(t.stroke+amount)
   if(t.stroke>=.925){hit();t.stroke=-4}
  }else if(t.type!=='pour')t.goal=unit(t.goal+amount)
 }
 function keyDown(code,repeat){
  const t=task
  if(!t)return false
  if(t.type==='pack'&&['Digit1','Digit2','Numpad1','Numpad2','KeyF'].includes(code)){
   if(!repeat)pickup(code==='KeyF'?Number(t.picked[0]):Number(code.endsWith('2')))
   return true
  }
  if(code===shift(E.index,cursor)){
   if(!repeat)down(0,0,true)
   return true
  }
  return false
 }
 function seek(f){
  reset();cursor=0
  while(cursor<deck.length&&deck[cursor][0]<f-.00001)cursor++
  f0=f
 }
 function update(dt){
  if(!active)return
  let t=task,f=f0
  if(!t){
   f=min(1,f+dt/E.duration)
   let row=deck[cursor]
   if(row&&f>=row[0]){f=row[0];enter(row)}
  }else{
   const rapid=min(dt,t.type==='pour'?.16:.25)
   t.wait+=dt
   if(t.feedback>0){t.feedback-=dt;if(t.feedback<=0)$('job').textContent=t.message}
   if(t.type==='pack'){
    if(t.taking!==-1){
     t.takeTime=unit(t.takeTime+dt/1.22)
     if(t.takeTime>=1){
      t.picked[t.taking]=true;t.taking=-1;Score.act('collect')
      if(t.picked.every(Boolean)){t.done=true;t.goal=1;$('job').textContent='行裝已齊'}
      else $('job').textContent=t.picked[0]?'再收起酒壺':'再收起銀杯'
     }
    }
   }else if(t.type==='pour'&&!t.done){
    if(t.failed){
     t.value=max(0,t.value-rapid*1.36)
     if(t.value<=.001){t.failed=false;$('job').textContent=t.message}
    }else if(held){
     t.value=min(1,t.value+rapid/t.time)
     if(t.value>.726){t.feedback=0;$('job').textContent='現在鬆手'}
     if(t.value>=.997){
      t.failed=true;held=false;Score.act('error')
      $('job').textContent='斟得太急，放穩再試'
     }
    }
    t.goal=t.value
   }else if(held&&(pointer?.button||pointer?.key)&&!['cut','row'].includes(t.type)){
    t.goal=unit(t.goal+rapid/t.time)
   }
   // Relax the wrist and arrest the stream if the player puts the pour on
   // hold. Retain the wine already in the cup across successive presses.
   if(t.type==='pour'){
    const want=(held||t.done)&&!t.failed?1:0
    t.flow+=(want-t.flow)*(1-Math.exp(-dt*(want?19:26)))
   }
   if(t.type==='zoom'){
    // Advance only as far as the narrated frame allows. Never accumulate
    // hidden camera travel while waiting for the next line of the reading.
    const span=t.to-t.from
    const next=min(t.value+min(dt,.08)/t.time,t.value+(t.goal-t.value)*(-Math.expm1(-dt*13)))
    const frame=Recital.limit(E.index,f0,t.from+span*next)
    t.value=unit((frame-t.from)/span)
   }else{
    const maxSpeed=t.done&&search.has(t.type)||t.type==='horizon'||t.type==='canopy'?1/t.time:t.done?1.7:t.type==='row'||t.type==='cut'?1.39/t.time:1.8/t.time
    t.value=min(t.goal,t.value+rapid*maxSpeed)
   }
   if(t.value>=.999&&!t.failed&&(t.type!=='pour'||t.done)){
    if(!t.complete){Score.act('collect');$('gestureDone').hidden=false}
    t.complete+=dt
    if(t.complete>=.22){cursor++;reset()}
   }
   f=t.from+(t.to-t.from)*t.value
   $('progressValue').style.width=(100*t.value)+'%'
   $('touchKey').style.setProperty('--pct',t.value*360+'deg')
   $('gesture').classList.toggle('ready',t.type==='pour'&&t.value>=.726&&!t.failed)
   if(t.type==='row'||t.type==='cut'){
    const marks=$('pulseMarks').children
    for(let j=0;j<3;j++)marks[j].classList.toggle('lit',j<t.hits)
   }
  }
  f0=f=t?.type==='zoom'?f:Recital.limit(E.index,f0,f)
  E.start=E.elapsed+dt-E.duration*f
 }
 function bind(){
  const wrap=$('movie')
  wrap.addEventListener('pointerdown',e=>{
   if(!task||e.button!==0||e.target.closest('#skip,#viewpoint,#scrub,#aid,#voiceReplay'))return
   if(e.target.closest('[data-take]')){e.preventDefault();pickup(+e.target.closest('[data-take]').dataset.take);return}
   const button=e.target.closest('#touchKey')
   down(e.clientX,e.clientY,false,!!button)
   if(held)try{wrap.setPointerCapture(e.pointerId)}catch{}
   e.preventDefault()
  })
  wrap.addEventListener('pointermove',e=>{
   if(!held||!pointer||pointer.key)return
   const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
   pointer.x=e.clientX;pointer.y=e.clientY
   drag(dx,dy)
  })
  window.addEventListener('blur',()=>{if(held)release()})
  window.addEventListener('pointerup',()=>{if(held&&!pointer?.key)release()})
  window.addEventListener('pointercancel',()=>{if(held)release()})
  window.addEventListener('keyup',e=>{if(task&&e.code===shift(E.index,cursor)&&held)release()})
  window.addEventListener('wheel',e=>{
   if(!task||task.type!=='zoom')return
   task.goal=unit(task.goal+max(0,e.deltaY*(e.deltaMode===1?16:1))/475);e.preventDefault()
  },{passive:false})
  $('aid').onclick=()=>{
   if(!task)return
   if(task.type==='pack'){pickup(task.picked[0]?1:0);return}
   task.done=true;task.goal=1;task.failed=false
  }
 }
 return {bind,init,seek,stop,keyDown,update,updatePins,get task(){return task},get progress(){return f0},get rules(){return game}}
})()
