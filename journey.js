const Game=(()=>{
 'use strict'
 const $=id=>document.getElementById(id),J=Journal,icon=J.icon,T=THREE
 const {sin,cos,min,max,hypot,atan2,PI}=Math,num=n=>String(n).padStart(2,'0'),clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 const STORAGE='yongzhou.journey.v3',defaultPref={sound:true,music:true,assist:false,recite:true,volume:74,steady:false,self:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,font:1,sensitivity:1,labels:true,translation:true,quality:'auto'}
 let previous={}
 try{previous=JSON.parse(localStorage.getItem(STORAGE)||'{}')}catch{}
 const save={started:false,resume:0,done:[],seals:[],terms:[],oral:[],scores:{},practice:{},order:false,ending:false,...previous,pref:{...defaultPref,...previous.pref}}
 let E=null,assets,tailor,index=save.resume,state='home',loading=false,extraMode=false
 let keys=new Set(),pointer=null,stick=null,walk=[0,0],raf,last=0,lastDraw=0,fps=60,tiny=false,dirty=true,marks=false,initial=false
 let homeward=false,triggerArmed=true,lockPending=false,relativeX=0,relativeY=0
 let freeCursor=false,lastPointer=0,wasLocked=false
 let hideTimer,wordTimer,nav=0,restore=null,frameCount=0,returnToWalk=null
 const menu=[...document.querySelectorAll('#mainNav button')]
 const cn=new Intl.NumberFormat('zh-HK')
 const touch=matchMedia('(pointer:coarse)').matches
 function persist(){
  try{localStorage.setItem(STORAGE,JSON.stringify(save))}catch{}
 }
 function popup(on){
  if(on)freeMouse(false)
  clearInput();last=performance.now();dirty=true
  $('home').inert=on;$('toolbar').inert=on;$('hud').inert=on
  if(!on&&state==='walking'&&extraMode)explore()
 }
 function toast(s,ms=2200){
  clearTimeout(hideTimer);$('toast').textContent=s;$('toast').hidden=false
  hideTimer=setTimeout(()=>$('toast').hidden=true,ms)
 }
 function config(key){
  const a=save.pref
  Score.config(a)
  if(key==='sound')Score.start()
  document.body.classList.toggle('still',!a.motion)
  document.body.classList.toggle('large',a.font>1)
  if(E){
   E.steady=a.steady;E.firstPerson=a.self
   if(key==='quality'){
    E.resize(a.quality);tiny=false
    if(state==='walking'){
     let p={...E.pos},after=E.aftermath,time=E.elapsed,mate=E.trailMate
     E.build(index);if(homeward)E.beginDescent();Object.assign(E.pos,p);E.aftermath=after;E.elapsed=time;E.trailMate=mate;E.render(0)
     setHUD()
    }
   }
  }
  updateToolbar()
 }
 function updateToolbar(){
  const button=(a,k,label)=>'<button data-action="'+a+'" class="circle" data-tip="'+label+'" aria-label="'+label+'">'+icon(k)+'</button>'
  let s=state==='walking'?button('study','book','研讀手冊（B）')+button('chapters','map','遊蹤地圖（M）'):''
  const sound=save.pref.sound
  s+=button('audio',sound?'sound':'mute',sound?'關閉聲音':'開啟聲音')
  s+=button('settings','wheel','遊戲設定')
  if(document.fullscreenEnabled)s+=button('fullscreen',document.fullscreenElement?'window':'expand',document.fullscreenElement?'離開全螢幕':'全螢幕')
  if(state==='walking')s+=button('home','home','返回主選單')
  $('toolbar').innerHTML=s
  $('toolbar').hidden=loading||state==='film'||state==='inspect'||marks
  $('startText').textContent=save.started?(save.ending?'再遊西山':'繼續遊歷'):'開始遊歷'
 }
 function setState(name){
  state=name
  if(name!=='walking')freeMouse(false)
  freeCursor=false;updateSight()
  $('home').hidden=name!=='home'
  $('world').hidden=$('grading').hidden=name==='home'
  $('hud').hidden=name!=='walking'
  $('movie').hidden=name!=='film'
  document.body.dataset.scene=name
  clearInput();updateToolbar()
 }
 function home(){
  Play.stop();Recital.stop();homeward=false
  extraMode=false;loading=false;J.close()
  $('loading').hidden=true;$('toast').hidden=true
  if(E){E.guided=false;E.hideMarks=false;E.mode='explore'}
  setMarks(false);setState('home');choose(0)
 }
 async function characters(){
  if(tailor)return tailor
  return tailor=Tailor.prepare().catch(e=>{tailor=null;throw e})
 }
 async function prepare(at=0){
  if(!E){
   E=new Expedition($('world'));E.firstPerson=save.pref.self;E.steady=save.pref.steady;E.resize(save.pref.quality)
   document.body.classList.toggle('softwareDraw',!!E.software)
   E.onProgress=f=>{if(loading)$('loadDetail').textContent='正在準備山林與人物　'+Math.round(f*94)+'%'}
  }
  return Promise.all([characters(),E.load(at),[3,4,5,9,10,11,12,13,14,15].includes(at)?prepareRelics(T):null])
 }
 // Prepare the opening grove and its shader variants while the reader is
 // learning about Yongzhou. Only pre-render behind the home screen.
 function prelude(){
  J.background();Recital.title()
  prepare(0).then(()=>{
   const prime=()=>{
    if(state!=='home'||loading||E.preheated||!document.querySelector('#panel .intro')||document.hidden)return
    E.resize(save.pref.quality);E.build(0)
    if(!E.software)E.render(0)
    E.preheated=save.pref.quality
   }
   if(window.requestIdleCallback)requestIdleCallback(prime,{timeout:900});else requestAnimationFrame(prime)
  }).catch(()=>{})
 }
 function fail(error){
  console.error(error);loading=false;home()
  const bad=String(error?.message||error).includes('WebGL')
  J.show({cap:'遊戲載入',title:bad?'此裝置未能啟動 WebGL 2':'未能讀取遊戲素材',html:'<p>'+(bad?'請以支援 WebGL 2 及硬件加速的瀏覽器開啟，仍可先閱讀手冊。':'請檢查網絡連線，或改用完整的離線版。課文、詞義和賞析仍可使用。')+'</p>',foot:J.btn('back','返回')+J.btn('book','研讀手冊',false,'book')+J.btn('retry','重試',true,'replay'),click:k=>{if(k==='book')J.study();if(k==='retry')goto(index)}})
 }
 const paint=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 async function goto(j,continuous=false,resume=false){
  if(loading||!stations[j])return
  const arrived=continuous&&E?.region?.zone===Landscape.zones[j]?{...E.pos}:null
  loading=true;extraMode=false;J.close();index=j;clearInput()
  Play.stop();Recital.stop();homeward=false;triggerArmed=true
  $('toast').hidden=true;$('loadDetail').textContent=E?.region?'整理行裝':'正在準備山林與人物'
  $('travelChapter').textContent=J.cap(stations[j].ch)+'　／　'+num(j+1)
  $('travelTo').textContent=stations[j].place;$('loading').className=continuous?'passing':'';$('loading').hidden=false
  setMarks(false);updateToolbar();Score.start()
  $('world').hidden=false
  const wake=continuous&&(j===4||j===14)
  if(!wake)lockSight()
  if(!continuous)Score.act('enter')
  try{
   await paint();await prepare(j);$('loadDetail').textContent='正在佈置場景'
   const primed=j===0&&E.index===0&&E.preheated===save.pref.quality
   E.resize(save.pref.quality);tiny=false
   if(!primed)E.build(j)
   E.preheated=null;E.firstPerson=save.pref.self
   if(arrived&&j!==4){
    Object.assign(E.pos,{x:arrived.x,z:arrived.z})
    E.pos.yaw=atan2(E.pos.x-E.goal.x,E.pos.z-E.goal.z)
   }
   if(resume&&save.descending&&j===4){homeward=true;E.aftermath=true;E.beginDescent()}
   setState('walking');setHUD()
   if(wake){E.shoot();E.firstPerson=j===14&&save.pref.self;E.render(0)}
   else{E.render(0);placeHUD(true)}
   Score.update(E,true,false)
   save.started=true;if(!j)save.ending=false;save.resume=j;save.descending=homeward;persist()
   await paint()
   $('loading').classList.add('out')
   await new Promise(r=>setTimeout(r,save.pref.motion?(continuous?230:305):5))
   $('loading').hidden=true;loading=false;last=lastDraw=performance.now();dirty=false;frameCount=0;updateToolbar()
   if(wake)shoot(true)
  }catch(e){fail(e)}
 }
 function explore(){
  extraMode=false;J.close()
  if(!E?.region)return
  Play.stop();Recital.stop()
  E.mode='explore';E.guided=false;E.progress=0;E.start=E.elapsed;E.aftermath=true
  E.resize(save.pref.quality);tiny=false;triggerArmed=false
  setState('walking');setHUD();lockSight();E.render(0);placeHUD(true)
  dirty=false;last=lastDraw=performance.now()
 }
 function shoot(repeat=false){
  if(!repeat&&(!E||!E.within||loading||state!=='walking'))return
  extraMode=false;J.close()
  $('toast').hidden=true;setMarks(false)
  E.shoot();E.firstPerson=save.pref.self
  Play.init(E,save.pref.assist);Recital.stop()
  setState('film');last=performance.now();lastDraw=0;dirty=true
  $('shotPlace').textContent=locationTitle()
  currentCue=-1;stamp='';$('movieLabels').innerHTML=''
  updateFilmView();showMovie()
  if(index!==5&&index<15)prepare(index+1).catch(()=>{})
 }
 function markDone(){
  if(!save.done.includes(index))save.done.push(index)
  save.descending=false;persist()
 }
 function descend(){
  homeward=true;triggerArmed=true
  E.mode='explore';E.guided=false;E.progress=0;E.aftermath=true
  E.resize(save.pref.quality);tiny=false;E.beginDescent()
  setState('walking');setHUD();lockSight();E.render(0);placeHUD(true)
  last=lastDraw=performance.now();dirty=true
  save.descending=true;persist()
 }
 function finish(){
  if(state!=='film'||loading)return
  Play.stop();Recital.stop()
  if(index===4){descend();return}
  markDone()
  if(index!==5&&index!==15){goto(index+1,true);return}
  if(index===15){save.ending=true;persist()}
  $('movie').hidden=true;state='reading';extraMode=true
  J.chapterEnd(index===5?0:1)
 }
 function interact(){
  if(loading||J.active()||state!=='walking')return
  Score.start()
  if(E.within)return
  if(E.guided){E.guided=false;E.path=null;dirty=true;return}
  clearInput();E.guide();dirty=true;placeHUD(true)
 }
 function crossed(){
  if(!E.within){triggerArmed=true;return}
  if(!triggerArmed||loading||J.active()||state!=='walking')return
  triggerArmed=false
  if(homeward){markDone();goto(5,true)}
  else shoot()
 }
 function collect(i,j,silent=false){
  if(stations[i].tokens[j][0]!==riddles[i][1]||save.seals.includes(i))return false
  save.seals.push(i);persist();Score.act('collect')
  if(state==='walking'&&index===i)wordTask()
  if(!silent)toast('尋詞印記　'+riddles[i][1]+'　・　'+save.seals.length+' / 16')
  return true
 }
 function wordTask(){
  const got=save.seals.includes(index)
  $('wordTask').innerHTML=icon(got?'check':'edit')+(got?'尋詞完成　'+riddles[index][1]+'　／　'+save.seals.length+' 枚印記':'尋詞　'+riddles[index][0])
 }
 function hear(i,j,last=j){
  if(!save.pref.sound||!save.pref.recite){
   toast('可在設定開啟聲音和男聲粵語誦讀')
   return
  }
  Score.start();Recital.term(i,j,last)
 }
 function definition(i,first,last,pin){
  const tokens=stations[i].tokens,phrase=tokens.slice(first,last+1)
  const text=phrase.map(t=>t[0]).join('')
  const slot=$('wordHint')
  clearWord()
  if(pin)pin.classList.add('selected')
  for(let n=first;n<=last;n++){
   if(i===index)$('sentence').querySelector('[data-token="'+i+'-'+n+'"]').classList.add('active')
  }
  const stamp=i===index&&collect(i,first)
  const [,quote]=J.cueFor(i,first)
  let detail=phrase.map(([w,d])=>'<b>'+w+'</b>　'+d).join('<br>')
  slot.innerHTML='<button id="hideHint" aria-label="關閉詞義">'+icon('exit')+'</button>'+detail+
   '<div class="minor">'+quote+'</div><div class="wordActions"><button class="studyLink">'+icon('aim')+' 對景看字</button>'+
   '<button class="hearWord" aria-label="聽讀'+text+'">'+icon('voice')+' 聽讀「'+text+'」</button></div>'
  $('hideHint').onclick=clearWord
  slot.querySelector('.studyLink').onclick=()=>inspect(i,first)
  slot.querySelector('.hearWord').onclick=()=>hear(i,first,last)
  slot.scrollTop=0
  if(!stamp)Score.act('page')
 }
 function word(el){
  if(el.classList.contains('active')){clearWord();return}
  const [i,j]=el.dataset.token.split('-').map(Number)
  const pin=E.landmarks.find(b=>b.source===i&&j>=b.first&&j<=b.last)
  definition(i,j,j,pin?.el)
 }
 function clearWord(){
  clearTimeout(wordTimer)
  if(Recital.cue.startsWith('word:'))Recital.stop()
  $('wordHint').innerHTML=''
  document.querySelectorAll('#sentence .active,#labels .selected').forEach(b=>b.classList.remove('active','selected'))
 }
 // A landmark can refer back to an earlier line. For example the pillow on
 // waking is named in the preceding shot, and the summit remains in sight
 // during the river crossing. Resolve the quoted words in their actual line.
 function attachLabel(k){
  const {source:i,word,quote=word}=k,passage=stations[i]
  const offset=passage.raw.indexOf(quote),until=offset+quote.length
  let start=0
  const ids=[]
  passage.tokens.forEach(([w,d,stop],j)=>{
   if(start<until&&start+w.length>offset)ids.push(j)
   start+=w.length+stop.length
  })
  k.first=ids[0];k.last=ids.at(-1)
  const b=k.el=document.createElement('button')
  b.textContent=word
  b.title='點按查閱「'+quote+'」'
  b.onclick=()=>b.classList.contains('selected')?clearWord():definition(i,k.first,k.last,b)
  $('labels').append(b)
 }
 // The titles in the reader describe events. The viewfinder names only the place.
 const locations=['永州山徑','深林','迴溪','林泉','林泉','永州山林','法華西亭','湘江渡口','染溪','西山之巔','西山之巔','西山之巔','西山之巔','西山之巔','西山之巔','永州']
 const locationTitle=()=>homeward?'永州山徑':locations[index]
 function setHUD(){
  $('locationName').textContent=locationTitle()
  $('sentence').innerHTML=J.terms(index);wordTask();clearWord()
  $('labels').innerHTML=''
  E.landmarks.forEach(attachLabel)
  $('waypoint').innerHTML='<b></b><span></span>'
  $('waypoint').onclick=interact
  currentCue=-1;goStatus=''
 }
 // The moving point and the film call-outs are projected from the actual 3D world.
 let goStatus='',currentCue=-1,stamp=''
 const guidance=['','沿樹幹旁邊繞行','山石擋路，循小徑繞過','灌叢太密，從旁邊繞過','沿岸找淺灘，小地圖有短線','坡面太陡，沿緩坡上行','繞過柱子或欄杆','從竹稈之間的空隙穿過','跨不過倒木，繞到另一端','樹根太高，從側邊通過','沿行囊旁邊走','稍讓一步，從旁邊走過','先進黃圈，再斫榛莽','已到路盡頭，轉身另尋山徑','酒具在腳邊，繞開一步']
 function walkAdvice(R,id){
  if(R.boat&&id===6)return '船上有坐板，沿中間走'
  if(R.boat&&id===13)return '已到船舷，沿甲板走'
  if(R.hill&&id===13)return '沿竹徑轉向西亭，循石階進亭'
  if(R.hall&&id===13)return '已到欄邊，往內走'
  if(R.i===15&&id===6)return '案前有筆墨，請繞到桌旁'
  return guidance[id]
 }
 const point=new T.Vector3()
 function project(p){
  point.copy(p).applyMatrix4(E.cam.matrixWorldInverse)
  if(point.z>=-.036)return null
  point.applyMatrix4(E.cam.projectionMatrix)
  return [(point.x+1)*innerWidth*.5,(1-point.y)*innerHeight*.5]
 }
 // Keep projected pins on composited layers, separate from the fixed reticle.
 function place(el,x,y){el.style.translate=x.toFixed(2)+'px '+y.toFixed(2)+'px'}
 function placeHUD(force=false){
  if(marks||!E)return
  const W=innerWidth,H=innerHeight,g=E.goal,p=E.pos,R=E.region
  const escaping=E.guided&&E.escaping
  const status=escaping?'escaping':E.guided?'moving':E.within?'ready':E.blocked?'wall'+E.blocked:'far'
  if(goStatus!==status||force){
   goStatus=status
   $('go').className='action '+(escaping?'moving':status)
   $('go').innerHTML=(!touch&&!E.within?'<kbd>G</kbd>':'')+(E.guided?'停止引路':E.within?'已抵達':'自動引路')+icon(E.guided?'exit':E.within?'play':'guide')
   $('trailNotice').hidden=!escaping&&!E.blocked
   if(escaping)$('trailNotice').textContent='正在繞開障礙，前往黃圈'
   else if(E.blocked)$('trailNotice').textContent=walkAdvice(R,E.blocked)
   $('go').hidden=E.within
  }
  const P=$('waypoint'),deg=atan2(p.x-g.x,p.z-g.z)-p.yaw
  const pinHeight=clamp(E.distance*.112,.5,1.12)
  const dot=project(point.set(g.x,g.y+pinHeight,g.z)),off=!dot||dot[0]<.062*W||dot[0]>.938*W||dot[1]<.19*H||dot[1]>.731*H
  P.hidden=E.within
  let label=E.distance.toFixed(1)+' 米'
  if(!P.hidden){
   P.classList.toggle('off',off)
   if(off){
    const dx=-sin(deg),dy=dot?clamp((dot[1]/H-.5)*2,-.8,.8):.78
    const az=Math.atan2(dy,dx)
    P.style.setProperty('--bearing',(az+PI*.25)+'rad')
    place(P,clamp(W*(.5+dx*.46),44,W-44),H*(.48+dy*.26))
   }else place(P,dot[0],dot[1])
   // A target passing through the reticle must not turn it into a second cursor.
   const dx=off?W:Math.abs(dot[0]-W*.5),dy=off?H:dot[1]-H*.5
   P.lastElementChild.style.opacity=clamp((hypot(dx,dy-12)-16)/15,0,1)
   P.firstElementChild.style.opacity=clamp((hypot(max(0,dx-25),dy-47)-19)/14,0,1)
   if(P.firstElementChild.textContent!==label)P.firstElementChild.textContent=label
  }
  const range=E.within?'已抵達':label
  if($('measure').textContent!==range)$('measure').textContent=range
  let placed=[]
  for(let k of E.landmarks){
   let p=project(k.point)
   if(!save.pref.labels||!p||p[0]<45||p[0]>W-45||p[1]<H*.172||p[1]>H*.773){k.el.hidden=true;continue}
   const [x,y]=p
   if(placed.some(a=>Math.abs(a[0]-x)<87&&Math.abs(a[1]-y)<50)){k.el.hidden=true;continue}
   if(!off&&!E.within&&Math.abs(x-dot[0])<82&&Math.abs(y-dot[1])<56){k.el.hidden=true;continue}
   place(k.el,x,y-19);k.el.hidden=false;placed.push([x,y])
  }
  const now=performance.now()
  if(force||now>=nextCompass){
   drawCompass()
   nextCompass=now+(E.software?68:32)
  }
 }
 let nextCompass=0
 function drawCompass(){
  const c=$('compass').getContext('2d',{willReadFrequently:E.software}),p=E.pos,g=E.goal,R=E.region
  const r=157,scale=min(24,129/max(5.5,E.distance))
  c.clearRect(0,0,352,352);c.save();c.translate(176,176)
  const circle=(x,y,r,f,s,l)=>{c.beginPath();c.arc(x,y,r,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
  circle(0,0,168,'#041e1b73','#f4fff8a5',1.4);circle(0,0,r,'#102c26ce','#e1f3edb7',2)
  c.beginPath();c.arc(0,0,r,0,2*PI);c.clip()
  Atlas.small(c,index,p,p.yaw)
  c.rotate(p.yaw)
  const pt=(x,z)=>[(x-p.x)*scale,(z-p.z)*scale]
  c.lineJoin='round';c.lineCap='round'
  const line=(arr,color,size=2)=>{
   c.beginPath();for(let [x,z]of arr)c.lineTo(...pt(x,z))
   c.strokeStyle=color;c.lineWidth=size;c.stroke()
  }
  if(R.forest||R.peak){
   const pts=[]
   for(let j=0;j<12;j++){
    pts.length=0
    for(let z=-22;z<22;z+=.49)pts.push([j*2.51-15+sin(z*.66+j)*1.13+sin(z*.337-j),z])
    line(pts,'#9fb9a72e',2)
   }
   pts.length=0
   for(let z=-21;z<=21;z+=.24)pts.push([R.trail(z),z])
   line(pts,'#c7b6845c',scale*1.46)
   if(R.forest){
    pts.length=0;for(let z=-21;z<21;z+=.28)pts.push([R.curve(z),z])
    line(pts,'#85bcba6e',scale*2.5);line(pts,'#9ccfc459',3)
   }else circle(...pt(0,0),9.69*scale,null,'#c6ad8299',3)

  }else if(R.hall){
   line([[-4,-4],[4,-4],[4,4],[-4,4],[-4,-4]],'#cdb988a6',5)
  }else line([[0,-4.6],[1.32,-2.52],[1.32,2.98],[0,4.1],[-1.32,2.98],[-1.32,-2.52],[0,-4.6]],'#cdb988a6',5)
  const W=R.walk
  c.drawImage(W.map,...pt(W.x0,W.z0),W.w*W.step*scale,W.h*W.step*scale)
  if(R.forest)for(let z of R.fords){
   const a=R.curve(z)
   line([[a-1.86,z],[a+1.86,z]],'#d2b779b8',max(5,.833*scale))
   line([[a-1.86,z],[a+1.86,z]],'#fff9dfc4',2)
  }
  for(let [x,z,a]of R.obstacles)if(a>.1)circle(...pt(x,z),a*scale*.69,'#021710a9','#c6ddd585',1)
  if(R.fellow)circle(...pt(R.fellow.x,R.fellow.z),max(4,.227*scale),'#a3eade','#10332c',2)
  const course=E.guided?E.path:E.route()
  if(course?.length){
   const path=[[p.x,p.z],...course]
   line(path,'#08291991',6.9)
   c.setLineDash([6,9]);line(path,'#fff890',3.7);c.setLineDash([])
  }
  circle(...pt(g.x,g.z),R.radius*scale,'#fff10043','#ffef39',4)
  circle(...pt(g.x,g.z),5,'#fff559')
  c.rotate(-p.yaw)
  c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-2.2,-.94);c.closePath()
  let a=c.createLinearGradient(0,-r,0,0);a.addColorStop(0,'#e6e19e00');a.addColorStop(1,'#fff1ba49');c.fillStyle=a;c.fill()
  c.fillStyle='#f5eace';c.strokeStyle='#092321';c.lineWidth=3;c.beginPath();c.moveTo(0,-26);c.lineTo(17,18);c.lineTo(0,11);c.lineTo(-17,18);c.closePath();c.fill();c.stroke()
  c.font='bold 23px serif';c.textAlign='center';c.textBaseline='middle'
  c.fillText('北',128*sin(p.yaw),-128*cos(p.yaw));c.restore()
 }
 const cameraOptions=[0,3,4,6,9,13,14]
 function forcedView(){
  if(index===3&&Play.progress>=.62||index===4&&Play.progress<.365)return 'third'
  if(index===3&&Play.progress<.605||index===4&&Play.progress>.46||index===9&&Play.progress<.21||index===13&&Play.progress<.734)return save.pref.assist?'':'self'
  return ''
 }
 function directCamera(){const choice=forcedView();E.firstPerson=choice?choice==='self':save.pref.self;updateFilmView()}
 function updateFilmView(){
  const control=$('viewpoint')
  control.hidden=!cameraOptions.includes(index)||forcedView()
  if(control.dataset.view!==String(E.firstPerson)){control.dataset.view=String(E.firstPerson);control.innerHTML=icon(E.firstPerson?'video':'view')+'<kbd>V</kbd>'+(E.firstPerson?'切換電影鏡頭':'切換第一人稱')}
 }
 function changeCamera(){
  if(state!=='film'||!cameraOptions.includes(index)||forcedView())return
  save.pref.self=E.firstPerson=!E.firstPerson;persist()
  E.render(0);updateFilmView();showMovie()
 }
 function seek(f){
  if(state!=='film')return
  f=clamp(f,0,1);Play.seek(f);directCamera();Recital.stop();currentCue=-1
  E.elapsed=E.start+E.duration*f
  E.render(0);showMovie(true);last=performance.now()
 }
 function showMovie(seeking=false){
  let f=E.progress||0,cues=Staging.cues[index]
  let j=0;while(cues[j+1]&&f>=cues[j+1][0])j++
  if(currentCue!==j||$('ancient').textContent!==cues[j][1]){
   $('ancient').textContent=cues[j][1];$('meaning').textContent=cues[j][2]
   currentCue=j;Recital.sync(index,j,f,seeking)
  }
  Play.updatePins()
  $('voiceReplay').hidden=!save.pref.sound||!save.pref.recite
  $('meaning').hidden=!save.pref.translation
  $('elapsed').style.width=(f*100)+'%'
  $('scrub').value=Math.round(f*1000)
  const w=$('movieLabels')
  const group=save.pref.labels&&E.progress>0?E.callouts:[]
  let str=group.map(x=>x.word).join('|')
  if(str!==stamp){stamp=str;w.innerHTML=group.map(o=>'<span>'+o.word+'</span>').join('')}
  group.forEach((k,i)=>{
   let b=w.children[i],v=project(k.point)
   b.hidden=!v||v[0]<47||v[0]>innerWidth-48||v[1]<.136*innerHeight||v[1]>.672*innerHeight
   if(!b.hidden)place(b,v[0],v[1]-17)
  })
 }
 function setMarks(hidden){
  marks=hidden;document.body.classList.toggle('clean',hidden);$('reveal').hidden=!hidden
  if(E)E.hideMarks=hidden
  updateToolbar();dirty=true
 }
 function clearInput(){
  keys.clear();relativeX=relativeY=0;pointer=null;stick=null;walk=[0,0];$('joystick').firstElementChild.style.transform=''
 }
 function choose(n){
  nav=(n+menu.length)%menu.length;menu.forEach((b,j)=>b.classList.toggle('on',j===nav))
 }
 function action(k){
  if(loading)return
  if(k==='skip'){finish();return}
  if(k==='viewpoint'){changeCamera();return}
  if(J.active())return
  Score.start()
  if(k==='audio'){
   save.pref.sound=!save.pref.sound;persist();config('sound')
   toast(save.pref.sound?'聲音已開啟':'聲音已關閉',1200)
   Score.act();return
  }
  if(k==='fullscreen'){
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
   else document.documentElement.requestFullscreen().catch(()=>toast('瀏覽器未允許全螢幕'))
   return
  }
  Score.act()
  if(k==='begin'){
   if(!save.started||save.ending){prelude();return}
   goto(save.resume,false,true)
  }else if(k==='chapters')J.contents()
  else if(k==='study')J.study()
  else if(k==='settings')J.settings()
  else if(k==='home')home()
 }
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||loading)return
  const key=e.code
  if(state==='inspect'&&['KeyV','Space','ArrowLeft','ArrowRight','Escape','KeyB'].includes(key)){
   e.preventDefault();if(!e.repeat)Revisit.input(key);return
  }
  if(J.active()){
   if(key==='Escape'){e.preventDefault();J.goBack()}
   if(key==='Tab'){
    let buttons=Array.from($('panel').querySelectorAll('button:not([disabled]),[role=button],summary,a,input,select')).filter(b=>b.offsetWidth)
    const at=buttons.indexOf(document.activeElement)
    if(at<0||at===0&&e.shiftKey||at===buttons.length-1&&!e.shiftKey){e.preventDefault();buttons[e.shiftKey?buttons.length-1:0]?.focus()}
   }
   return
  }
  if(state==='home'){
   if(key.startsWith('Arrow')){e.preventDefault();choose(nav+(['ArrowUp','ArrowLeft'].includes(key)?-1:1));menu[nav].focus({preventScroll:true});Score.act()}
   if(key==='Enter'&&!document.activeElement.closest('button')){e.preventDefault();menu[nav].click()}
   return
  }
  if(state==='film'){
   if(Play.keyDown(key,e.repeat)){e.preventDefault();return}
   if(key==='KeyV'&&!e.repeat){e.preventDefault();changeCamera();return}
   if(key==='ArrowLeft'||key==='ArrowRight'){
    e.preventDefault();seek(E.progress+(key==='ArrowRight'?1:-1)*1.5/E.duration);return
   }
   if(key==='Space'&&!e.repeat){e.preventDefault();finish()}
   return
  }
  if(state!=='walking')return
  if(key==='Tab'){
   e.preventDefault();if(e.repeat)return
   if(document.pointerLockElement){freeMouse(true);return}
   freeCursor=!freeCursor;if(!freeCursor)lockSight();updateSight();return
  }
  if(key==='Escape'){freeMouse(true);return}
  let hot={KeyG:interact,KeyB:()=>action('study'),KeyM:()=>action('chapters'),KeyH:()=>setMarks(!marks)}
  if(hot[key]){e.preventDefault();if(!e.repeat)hot[key]();return}
  if(/^(Key[WASD]|Arrow|Shift)/.test(key)){
   e.preventDefault()
   if(!keys.size)last=max(last,performance.now()-8)
   if(E.guided&&e.repeat)return
   keys.add(key)
   if(!e.repeat&&!touch&&!freeCursor&&!document.pointerLockElement&&!key.startsWith('Arrow'))lockSight()
   if(/^Key[WASD]$/.test(key)){E.guided=false;if($('wordHint').innerHTML)clearWord()}
   dirty=true
  }
 })
 document.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',clearInput)
 document.addEventListener('visibilitychange',()=>{
  clearInput();last=performance.now();dirty=true
  if(state==='film')Recital.pause(document.hidden)
 })
 document.addEventListener('pointerdown',()=>{
  if(state==='film'||state==='walking')Score.start()
 },true)
 document.addEventListener('click',e=>{
  if(e.target===$('backdrop')&&state==='walking'){J.close();freeCursor=false;lockSight();return}
  let b=e.target.closest('[data-action]');if(b)action(b.dataset.action)
 })
 function updateSight(){
  const locked=document.pointerLockElement===$('world')
  document.body.classList.toggle('freemouse',freeCursor&&!locked)
  document.body.classList.toggle('aiming',locked)
  $('mouseMode').textContent=locked?'釋放游標':freeCursor?'恢復環顧':'查閱字詞'
 }
 function freeMouse(allowClick){
  if(document.pointerLockElement===$('world')){
   document.exitPointerLock?.()
  }
  relativeX=relativeY=0;pointer=null
  if(allowClick)freeCursor=true
  updateSight()
 }
 // Pointer lock supplies relative motion even after crossing the desktop edges.
 // Keep the centre in screen space. Each sample is consumed on the next frame.
 const mouseScale=Math.PI/1200
 async function lockSight(){
  const canvas=$('world')
  if(!canvas.requestPointerLock||lockPending||document.pointerLockElement||touch||canvas.hidden)return
  if(navigator.userActivation&&!navigator.userActivation.isActive)return
  lockPending=true
  try{
   try{await canvas.requestPointerLock({unadjustedMovement:true})}
   catch(error){
    if(error.name!=='NotSupportedError')throw error
    await canvas.requestPointerLock()
   }
  }catch{lockPending=false;updateSight()}
 }
 function turnBy(dx,dy,scale){
  if(!E||J.active()||state!=='walking'||loading||(!dx&&!dy))return
  const rate=save.pref.sensitivity*scale
  lastPointer=performance.now()
  if(lastPointer-last>180&&!keys.size&&!E.guided)last=lastPointer-8
  relativeX-=dx*rate;relativeY-=dy*rate
  if(E.guided)E.lookUntil=E.elapsed+1.3
  dirty=true
 }
 function input(){
  Play.bind()
  $('voiceReplay').onclick=()=>{Score.start();Recital.passage(index,currentCue)}
  document.addEventListener('pointerlockchange',()=>{
   lockPending=false;pointer=null;relativeX=relativeY=0
   if(document.pointerLockElement===$('world')){
    if(J.active()||!loading&&state!=='walking'){freeMouse(false);return}
    freeCursor=false;wasLocked=true
   }else if(wasLocked){
    if(state==='walking')freeCursor=true
    wasLocked=false
   }
   updateSight()
  })
  document.addEventListener('pointerlockerror',()=>{lockPending=false;updateSight()})
  document.addEventListener('mousemove',e=>{
   if(document.pointerLockElement===$('world'))turnBy(e.movementX,e.movementY,mouseScale)
  })
  $('world').addEventListener('pointerdown',e=>{
   if(J.active()||state!=='walking'||loading||e.button!==0)return
   if(e.pointerType==='mouse'){
    if(document.pointerLockElement===$('world')){
     // Resolve the nearest visible label and open the same definition as a tap.
     let nearest=null,best=43
     for(const k of E.landmarks){
      if(k.el.hidden||marks)continue
      const box=k.el.getBoundingClientRect()
      if(box.left<=innerWidth*.5&&box.right>=innerWidth*.5&&box.top<=innerHeight*.5&&box.bottom>=innerHeight*.5){nearest=k;break}
      const q=project(k.point)
      if(!q)continue
      const d=Math.hypot(q[0]-innerWidth*.5,q[1]-innerHeight*.5)
      if(d<best){nearest=k;best=d}
     }
     if(nearest){freeMouse(true);nearest.el.click()}
     else clearWord()
     return
    }
    clearWord();freeCursor=false;updateSight()
   }
   // Drag on touchscreens and in embedded browsers without pointer lock.
   // No idle cursor tracking or automatic rotation at the edges of the page.
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY}
   $('world').setPointerCapture(e.pointerId)
   if(e.pointerType==='mouse')lockSight()
  })
  $('world').addEventListener('pointermove',e=>{
   if(!pointer||pointer.id!==e.pointerId||document.pointerLockElement)return
   turnBy(e.clientX-pointer.x,e.clientY-pointer.y,e.pointerType==='mouse'?mouseScale:.0059)
   pointer.x=e.clientX;pointer.y=e.clientY
  })
  const stickMove=e=>{
   if(e.pointerId!==stick)return
   const b=$('joystick').getBoundingClientRect(),x=e.clientX-b.x-b.width*.5,y=e.clientY-b.y-b.height*.5,scale=max(b.width*.32,hypot(x,y))
   walk=[x/scale,-y/scale]
   $('joystick').firstElementChild.style.transform='translate('+walk[0]*b.width*.31+'px,'+(-walk[1]*b.height*.31)+'px)'
   E.guided=false;dirty=true
  }
  $('joystick').addEventListener('pointerdown',e=>{last=max(last,performance.now()-8);stick=e.pointerId;$('joystick').setPointerCapture(stick);stickMove(e)})
  $('joystick').addEventListener('pointermove',stickMove)
  function stop(e){
   if(pointer?.id===e.pointerId)pointer=null
   if(stick===e.pointerId){stick=null;walk=[0,0];$('joystick').firstElementChild.style.transform=''}
  }
  document.addEventListener('pointerup',stop);document.addEventListener('pointercancel',stop)
  $('scrub').oninput=()=>seek($('scrub').value/1000)
  $('go').onclick=interact;$('reveal').onclick=()=>setMarks(false)
  $('sentence').onclick=e=>{let el=e.target.closest('button');if(el)word(el)}
  window.addEventListener('resize',()=>{
   if(!E||loading)return
   E.resize(save.pref.quality);tiny=false;dirty=true;lastDraw=0
   if(state==='inspect')Revisit.resize()
  })
  document.addEventListener('fullscreenchange',updateToolbar)
  menu.forEach((b,j)=>{
   b.onpointermove=e=>{if(save.pref.motion)b.style.setProperty('--inkX',((e.clientX-b.getBoundingClientRect().left)/b.clientWidth*100).toFixed(2)+'%')}
   b.onpointerenter=()=>choose(j)
   b.onfocus=()=>choose(j)
  })
 }
 function absTurn(){return relativeX!==0||relativeY!==0}
 function tick(now){
  raf=requestAnimationFrame(tick)
  if(document.hidden)return
  const playing=state==='film'||state==='walking'
  if(!playing&&now%100<20||playing&&E?.region&&now-lastDraw>144)Score.update(E,playing,J.active())
  if(!playing||J.active()||loading||!E)return
  const movie=state==='film'
  let held=absTurn()||keys.size>0||stick!=null||pointer!=null||E.guided||movie||now-lastPointer<285
  if(!held&&!dirty&&now-lastDraw<(E.software?960:31))return
  let raw=(now-last)/1000
  last=lastDraw=now;dirty=false
  let dt=clamp(raw,.0001,E.software?movie?.38:.245:.12)
  if(held&&!E.software)fps=.921*fps+.079*min(90,1/dt)
  if(save.pref.quality==='auto'){
   let low=(E.software||fps<(tiny?46:34))&&held
   if(tiny!==low){
    tiny=low;E.resize(tiny?'fast':'auto')
    if(E.software&&tiny)E.gl.setPixelRatio(min(1,(movie?718:552)/max(innerWidth,innerHeight)))
   }
  }
  const sign=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  if(movie){Play.update(dt);directCamera()}
  else{
   E.pos.yaw+=relativeX
   E.pos.pitch=clamp(E.pos.pitch+relativeY,-1.524,1.524)
   relativeX=relativeY=0
  }
  E.render(dt,{fore:sign('KeyW','KeyS')+walk[1],side:sign('KeyD','KeyA')+walk[0],turn:sign('ArrowLeft','ArrowRight'),look:sign('ArrowUp','ArrowDown'),run:keys.has('ShiftLeft')||keys.has('ShiftRight')})
  Score.update(E,true,false);frameCount++
  if(movie){showMovie();if(Play.progress>=.999999)finish()}
  else {placeHUD();crossed()}
 }
 async function inspect(i,j,ret){
  if(loading||!stations[i]?.tokens[j]||state==='inspect')return
  const was={index,state,homeward,mode:E?.mode,p:E?.pos?{...E.pos}:null,hasScene:!!E?.region,extraMode,freeCursor,time:E?.elapsed,started:E?.start,progress:E?.progress,after:E?.aftermath,mate:E?.trailMate}
  const different=!was.hasScene||E.index!==i
  loading=true;extraMode=false;J.close();Recital.stop();clearInput();freeMouse(false);$('toast').hidden=true
  $('loading').className='';$('loading').hidden=!different
  $('travelChapter').textContent='對景看字　／　'+J.cap(stations[i].ch)
  $('travelTo').textContent=stations[i].tokens[j][0];$('loadDetail').textContent='尋找原句中的景物'
  $('toolbar').hidden=true
  try{
   if(different){await paint();await prepare(i);E.resize(save.pref.quality);E.build(i)}
   E.resize(save.pref.quality);tiny=false;E.shoot()
   setState('inspect');$('world').hidden=false
   const restore=token=>{
    E.firstPerson=save.pref.self;E.cam.layers.set(0);E.resize(save.pref.quality)
    Recital.stop();index=was.index;extraMode=was.extraMode;homeward=was.homeward
    if(was.hasScene&&was.state!=='home'){
     if(different)E.build(was.index)
     if(homeward)E.beginDescent()
     E.mode=was.mode;E.guided=false;E.elapsed=was.time;E.start=was.started;E.aftermath=was.after;E.trailMate=was.mate
     if(was.mode==='film')E.duration=Staging.duration[was.index]
     Object.assign(E.pos,was.p);E.render(0)
    }
    setState(was.state);last=performance.now()
    if(was.state==='walking'){
     freeCursor=was.freeCursor||!!ret;updateSight();setHUD();placeHUD(true);dirty=true
    }
    if(ret)ret(token)
    else if(was.state==='walking'){
     const button=$('sentence').querySelector('[data-token="'+i+'-'+token+'"]')
     if(button)word(button)
    }
   }
   Revisit.mount(E,i,j,restore)
   $('loading').hidden=true;loading=false
  }catch(e){$('closeRead').hidden=true;fail(e)}
 }
 function init(){
  let html=''
  for(let j=0;j<17;j++)html+='<b style="top:'+Math.random()*104+'%;left:'+Math.random()*112+'%;animation-delay:'+(-Math.random()*19)+'s;animation-duration:'+(10+Math.random()*13)+'s"></b>'
  $('flecks').innerHTML=html
  input();config();setState('home');raf=requestAnimationFrame(tick)
 }
 return {init,home,goto,config,popup,shoot,explore,interact,collect,persist,save,inspect,hear,get index(){return index},get engine(){return E},get state(){return state},get homeward(){return homeward},get paused(){return J.active()},get loading(){return loading}}
})()
Game.init()
