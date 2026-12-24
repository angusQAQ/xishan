// Clause-level study frames. Each tuple starts with the token index, then the
// natural action landmark in percent of the scene, and a short observation.
// Concrete nouns use a visible referent. Grammar is demonstrated in its sentence.
const StudyShot=(()=>{
 const cuts=[
  [[0,19,'自余為僇人','先看我低頭的神態。自從獲罪被貶，我就用「僇人」自稱。'],[4,39,'居是州','身後這一片山林屬於我被貶後居住的永州。'],[7,83,'恒惴慄','人雖置身山林，手還緊靠胸前。「恒」說明恐懼持續存在。']],
  [[0,9,'其隙也','離開公務，才能在林間行走。「也」在這裏把交代時間的部分稍作停頓。'],[3,28,'則施施而行','看同伴緩步前行。「施施」修飾步態，讀作 si1，另有怡然自得的解法。'],[7,45,'漫漫而遊','視線漫無目的地游移，寫我隨意出遊。'],[10,54,'日與其徒','走在前面的是同遊的友人。「日」修飾動作，指每天。'],[14,76,'上高山，入深林','鏡頭由山徑移向樹冠。「上」「入」把遊蹤連起來。']],
  [[0,24,'窮迴溪','眼前水道曲折。「窮」寫人一直沿溪走到盡頭。'],[3,53,'幽泉','看石縫流出的水，「幽」寫泉水所在之處深僻。'],[5,72,'怪石','辨認溪邊形狀奇異的石頭。這裏只用兩字點出景物。'],[7,89,'無遠不到','從近岸看到遠方。「無」加「不」肯定到處都去，為未識西山設下疑問。']],
  [[0,12,'到則披草','剛抵達就撥開草叢。「則」把兩個動作緊接起來。'],[4,21,'而坐','雙膝屈曲，重心下移，手掌撐地。「而」承接剛才的動作。'],[6,39,'傾壺','看酒壺向杯口傾斜，酒由壺嘴流出。'],[8,53,'而醉','杯沿貼近嘴唇，飲酒是為了排遣不安。'],[10,81,'醉則更相枕以卧','醉後躺下，把同伴的身體當作枕頭。「枕」在句中用作動詞。'],[16,95,'卧而夢','由仰臥進入夢境。「卧」重複上句的末字，形成頂真。']],
  [[0,5,'意有所極','我與友人相枕而卧，彼此意趣正濃。「極」有到達的意思。'],[4,24,'夢亦同趣','連夢境也意趣相投。另一解以「趣」通「趨」，指夢裏也往心中所想的地方去。'],[8,57,'覺而起','看我睜眼、收腿、撐地站起。「覺」在這裏指睡醒。'],[11,96,'起而歸','一起身便離開山林。「起」承接上句末字，突顯毫無留戀。']],
  [[0,18,'以為凡是州之山有異態者','視線掃過永州群山。「凡」概括所有形態奇異的山。'],[9,43,'皆我有也','我以為已遊遍眼前的山。「皆」把話說滿，卻留下下文的轉折。'],[13,76,'而未始知西山之怪特','從群山看到那座突出的高峰。回想當日，我還未辨出西山的獨特。「而」轉折。']],
  [[0,8,'今年九月二十八日','時間由第一段概說的「日」，轉為元和四年九月二十八日這一天。'],[2,17,'因坐法華西亭','亭外有竹林，坡下才是池塘與瀟水。柳宗元坐在法華寺西面的高亭，正好可以隔江遠望。'],[5,94,'望西山','越過亭欄，循着視線找到對岸突起的高峰。'],[7,57,'始指異之','看我舉手指向西山。「異」是意動用法，表示覺得它非同尋常。']],
  [[0,21,'遂命僕','船頭人物是僕人。「遂」把發現西山和馬上出發連接起來。'],[3,81,'過湘江','視線從船頭轉向水面。「過」指橫渡。按教育局注釋，此處實指瀟水。']],
  [[0,9,'緣染溪','先循溪流向前。「緣」交代沿哪一條路走。'],[2,31,'斫榛莽','看僕人舉起斧頭砍開雜樹，體會「斫」的動作。'],[4,63,'焚茅茷','火光掠過茅草。「焚」和「斫」分寫兩種開路方法。'],[6,92,'窮山之高而止','鏡頭越過灌木向上抬。「窮」寫登至最高處才停下的決心。']],
  [[0,12,'攀援而登','由低處往上看，坡路陡斜。「攀援」指抓着東西往上爬。'],[3,64,'箕踞而遨','兩腿向前伸開，如同簸箕。身體姿勢的放鬆，預示心境的改變。'],[6,92,'則凡數州之土壤','坐定後望向下方。「土壤」在這裏泛指土地、疆域。'],[12,74,'皆在衽席之下','從席邊俯視，幾個州彷彿都在座下。透過周圍景物反襯西山的高。']],
  [[0,22,'其高下之勢','先辨認視野裏的高低起伏，再看作者怎樣形容它們。'],[4,32,'岈然','看兩峰之間深邃的山谷。「岈然」也有形容山勢高峻的解法。'],[5,35,'窪然','與高處對照，谷地陷在群山之間。'],[6,38,'若垤','「若」引出比喻。從高處看，山丘小得像螞蟻築起的土堆。'],[8,44,'若穴','山下低窪的地方像小孔。對照「垤」，想想山頂有多高。'],[10,62,'尺寸千里','視野拉遠，原本相距千里的地方縮在尺寸之間。這是誇張的視覺感受。'],[12,79,'攢蹙累積','向四周看，近山和遠山似乎都擠在一起，一層又一層。'],[16,94,'莫得遯隱','山川盡收眼底，沒有一處能藏起來。寫能看見甚麼，間接表現西山的高度。']],
  [[0,18,'縈青','青指青山。看山脊曲折延伸，與河道相互纏繞。'],[2,29,'繚白','白指白水。循着反光的河面，看水流如何繞過山腳。'],[4,52,'外與天際','由近處推向遠方，山巒一直延伸到天邊。'],[8,61,'四望如一','視野由俯望轉為環視，四方景象連成一體。'],[11,77,'然後知是山之特出','正因為群山盡在座下，我才明白西山有多麼卓越。'],[17,86,'不與培塿為類','低矮土丘和我所在的高山形成對比。以平庸的小丘襯出西山特出。']],
  [[0,16,'悠悠乎與顥氣俱','看遠山和天空連成一氣。「悠悠」形容悠遠，「乎」舒緩語氣。'],[5,42,'而莫得其涯','看不見山勢的邊際，視線從有形的山推向無邊天地。'],[10,67,'洋洋乎與造物者遊','視野開闊，我彷彿隨大自然自由遨遊。試把它和「悠悠乎」一句合讀。'],[15,91,'而不知其所窮','看不到盡頭。這裏的「窮」和「窮迴溪」的用法有甚麼分別？']],
  [[0,21,'引觴','右手把銀杯取來。「引」是拿取，「觴」是酒杯。'],[2,39,'滿酌','看壺嘴、酒流和杯中液面。「酌」在這裏是斟酒。'],[4,63,'頹然就醉','我仰首飲酒，漸感鬆弛。比較從前刻意求醉的心情。'],[7,89,'不知日之入','夕陽隱入山後，天色轉暗。我已投入眼前的山水，連日落也沒察覺。']],
  [[0,9,'蒼然暮色','橙紅的光逐漸褪去，遠山轉成深青色。'],[2,28,'自遠而至','從遠山看到近處，暮色慢慢來到。這一個「至」是動詞。'],[6,61,'至無所見','天色愈來愈暗。第二個「至」解作直到，交代時間推進。'],[10,71,'而猶不欲歸','留意視線仍然停在山上，和第一段醒了便走形成對照。'],[15,83,'心凝形釋','景物在黑暗中淡去。我精神專一，彷彿不再受形體束縛。'],[19,97,'與萬化冥合','人和山水的界線消失。「冥合」指不知不覺地融合，表現天人合一。']],
  [[0,12,'然後知吾嚮之未始遊','我從山上回想以往，才發現從前的出遊並未真正得到遊賞之樂。'],[7,37,'遊於是乎始','兩個「遊」首尾相接。從這次起，我才懂得真正的遊覽。'],[12,61,'故為之文以志','筆尖落在紙上。因有上述領悟，我才寫下這篇遊記。「志」通「誌」。'],[18,99,'是歲元和四年也','卷末交代年份。元和是唐憲宗的年號，元和四年即公元八〇九年。']]
 ]
 function point(i,j){
  let list=cuts[i],n=list.findLastIndex(a=>a[0]<=j),[start,mid,title,explanation]=list[n]
  let end=list[n+1]?.[0]??stations[i].tokens.length
  return {start,end,mid:mid*.01,title,explanation}
 }
 return {cuts,point}
})()
// Study views are independent of the route. They never award a completed
// station and preserve the player's position and camera on exit.
const Revisit=(()=>{
 const $=s=>document.getElementById(s)
 let current=null
 function mount(engine,i,j,back){
  const ui=$('closeRead')
  const state=current={engine,i,j,back,playing:false,rf:0}
  ui.hidden=false
  let pointer=0,prev=0
  const exit=()=>{
   if(current!==state)return
   current=null;cancelAnimationFrame(state.rf)
   ui.hidden=true;ui.onclick=null
   back(state.j)
  }
  const show=n=>{
   const t=stations[i].tokens
   if(n<0||n>=t.length)return
   state.j=n;state.playing=false
   Recital.stop()
   cancelAnimationFrame(state.rf)
   const a=StudyShot.point(i,n)
   const [word,meaning]=t[n]
   // A side view shows the seated posture better. Switch freely during study.
   engine.firstPerson=![0,3,4,6,9].includes(i)
   $('readCap').textContent='第'+(i<6?'一':'二')+'章　／　'+stations[i].place+'　　'+(n+1)+' · '+t.length
   $('readScene').innerHTML=t.slice(a.start,a.end).map(([w,d,z],k)=>'<button data-revisit="token" data-n="'+(a.start+k)+'" class="'+(a.start+k===n?'current':'')+'">'+w+'</button>'+(k+1===a.end-a.start?'':z)).join('')
   $('readWord').textContent=word
   $('soundWord').setAttribute('aria-label','聽讀'+word)
   $('soundWord').title='聽讀「'+word+'」'
   $('readDef').textContent=meaning
   $('readWhy').textContent=a.explanation
   $('wordPrev').disabled=n===0;$('wordNext').disabled=n===t.length-1
   $('readMode').hidden=![0,3,4,6,9,13,14].includes(i)
   const duration=engine.duration
   const start=Math.max(.001,Math.min(.86,a.mid)-1.44/duration)
   const stop=Math.min(.999,Math.max(.12,a.mid)+1.11/duration)
   function picture(f){
    engine.start=0;engine.elapsed=duration*f;engine.render(0)
    $('readMode').innerHTML=Journal.icon(engine.firstPerson?'video':'view')+(engine.firstPerson?'電影鏡頭':'第一人稱')
    $('readPlay').innerHTML=Journal.icon(state.playing?'pause':'replay')+(state.playing?'暫停':'重看片段')
    $('readPins').innerHTML=''
    for(let p of engine.callouts){
     let v=p.point.clone().project(engine.cam)
     if(v.x<-.84||v.x>.84||v.y<-.309||v.y>.74||v.z>1)continue
     const b=document.createElement('span')
     b.style.left=((1+v.x)*50)+'%';b.style.top=((1-v.y)*50)+'%'
     b.textContent=p.word
     if(p.word.includes(word))b.className='hot'
     $('readPins').appendChild(b)
    }
   }
   pointer=a.mid;picture(pointer)
   const step=now=>{
    if(current!==state)return
    pointer+=Math.min((now-prev)*.001,engine.software?.34:.095)/duration
    prev=now
    if(pointer>=stop){state.playing=false;pointer=a.mid}
    picture(pointer)
    if(state.playing)state.rf=requestAnimationFrame(step)
   }
   state.toggle=()=>{
    cancelAnimationFrame(state.rf)
    state.playing=!state.playing
    if(state.playing){
     prev=performance.now();pointer=start;state.rf=requestAnimationFrame(step)
    }
    picture(pointer)
   }
   state.draw=()=>picture(pointer)
  }
  const handle=(key,el)=>{
   if(key==='leave')exit()
   if(key==='prev')show(state.j-1)
   if(key==='next')show(state.j+1)
   if(key==='token')show(+el.dataset.n)
   if(key==='listen')Game.hear(i,state.j)
   if(key==='replay')state.toggle()
   if(key==='switch'&&!$('readMode').hidden){engine.firstPerson=!engine.firstPerson;state.draw()}
  }
  ui.onclick=e=>{const b=e.target.closest('[data-revisit]');if(b&&!b.disabled){if(b.dataset.revisit!=='listen')Score.act('page');handle(b.dataset.revisit,b)}}
  state.handle=handle;show(j);$('readBack').focus({preventScroll:true})
 }
 function input(k){
  if(!current)return
  const s={KeyV:'switch',Space:'replay',ArrowRight:'next',ArrowLeft:'prev',Escape:'leave',KeyB:'leave'}[k]
  if(s)current.handle(s)
 }
 return {mount,input,resize(){current?.draw()},point:StudyShot.point}
})()
