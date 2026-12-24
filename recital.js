// One unmodified EDB Cantonese recording. Intervals are in seconds, checked
// by ear against the uncut file, with stops in the natural breaths.
const Recital=(()=>{
 const spans=[
  [[6.86,11.49],[11.63,13.28]],
  [[13.72,19.88],[20.94,25.69]],
  [[25.95,27.96],[28.51,33.58]],
  [[34.2,37.32],[37.72,40.54],[40.83,44.18],[44.42,46.48]],
  [[47.03,50.94],[51.49,53.18],[53.39,55.02]],
  [[55.8,62.36],[62.85,66.46]],
  [[69.01,74.32],[74.74,79.18]],
  [[79.56,82.13]],
  [[82.24,84.01],[84.17,87.89],[88.34,91.05]],
  [[91.52,93.87],[94.03,96.04],[96.52,102.08]],
  [[102.61,107.57],[107.81,110.08],[110.39,112.72],[112.93,118.04]],
  [[118.31,125.61],[126.06,131.6]],
  [[132.91,138.04],[138.62,145.55]],
  [[146.18,148.57],[149.09,152.2],[152.77,155.02]],
  [[155.87,161.02],[161.25,166.65],[167.48,173.63]],
  [[174.46,181.96],[182.55,185.43],[185.9,189.88]]
 ]
 // Hand-aligned onset and release of each vocabulary occurrence, in 10 ms
 // units of the original recording. Repeated graphs keep their own reading.
 const words=[
  // 自　余　為　僇人　居　是　州　恒　惴　慄
  [702,739,739,762,762,801,801,897,980,1018,1018,1059,1059,1113,1175,1220,1231,1270,1270,1304],
  // 其　隙　也　則　施施　而　行　漫漫　而　遊　日　與　其　徒　上　高山　入　深林
  [1383,1434,1434,1458,1458,1508,1575,1595,1599,1646,1648,1669,1669,1711,1770,1868,1868,1910,1910,1956,2108,2130,2130,2150,2150,2171,2171,2213,2215,2281,2289,2356,2420,2448,2448,2537],
  // 窮　迴　溪　幽　泉　怪　石　無　遠　不　到
  [2602,2645,2645,2708,2708,2762,2865,2900,2900,2960,2970,3010,3010,3055,3130,3171,3171,3226,3240,3271,3271,3313],
  // 到　則　披　草　而　坐　傾　壺　而　醉　醉　則　更相　枕　以　卧　卧　而　夢
  [3433,3493,3494,3520,3520,3550,3556,3612,3612,3648,3648,3697,3792,3823,3823,3904,3904,3957,3957,4008,4101,4128,4128,4150,4150,4234,4234,4295,4295,4333,4333,4389,4454,4518,4518,4560,4560,4629],
  // 意　有　所　極　夢　亦　同　趣　覺　而　起　起　而　歸
  [4720,4749,4749,4762,4762,4806,4806,4835,4896,4947,4947,4970,4970,5003,5003,5061,5170,5213,5213,5241,5241,5290,5352,5386,5386,5415,5415,5468],
  // 以為　凡　是　州　之　山　有　異態　者　皆　我　有　也　而　未始　知　西山　之　怪特
  [5601,5640,5644,5679,5679,5699,5699,5719,5719,5753,5753,5797,5803,5822,5822,5927,5927,5966,6061,6098,6098,6121,6129,6158,6158,6194,6301,6320,6320,6378,6378,6399,6399,6491,6491,6521,6521,6597],
  // 今年　九月二十八日　因　坐　法華西亭　望　西山　始　指　異　之
  [6912,6986,6986,7144,7224,7253,7253,7274,7274,7401,7483,7537,7540,7604,7674,7718,7718,7782,7782,7826,7826,7879],
  // 遂　命　僕　過　湘江
  [7970,8003,8003,8028,8028,8055,8055,8100,8100,8179],
  // 緣　染溪　斫　榛莽　焚　茅茷　窮　山　之　高　而　止
  [8236,8277,8281,8374,8427,8470,8470,8565,8630,8663,8667,8752,8850,8878,8878,8916,8916,8939,8939,8963,8968,8990,8990,9089],
  // 攀援　而　登　箕踞　而　遨　則　凡　數　州　之　土壤　皆　在　衽席　之　下
  [9163,9271,9271,9306,9306,9359,9411,9498,9498,9522,9522,9573,9662,9685,9685,9714,9714,9748,9752,9791,9791,9810,9810,9886,9941,9968,9968,10004,10007,10087,10087,10121,10121,10168],
  // 其　高下　之　勢　岈然　窪然　若　垤　若　穴　尺寸　千里　攢　蹙　累　積　莫　得　遯　隱
  [10278,10320,10320,10410,10410,10423,10423,10499,10550,10654,10654,10744,10792,10840,10840,10880,10880,10927,10927,10986,11051,11147,11147,11237,11306,11350,11350,11386,11400,11451,11451,11494,11562,11606,11606,11649,11656,11709,11709,11784],
  // 縈　青　繚　白　外　與　天　際　四　望　如一　然後　知　是　山　之　特出　不　與　培塿　為　類
  [11844,11889,11889,11958,11958,12007,12007,12059,12093,12124,12124,12174,12174,12203,12203,12262,12322,12375,12375,12442,12442,12539,12619,12674,12674,12686,12686,12708,12708,12755,12755,12780,12780,12852,12897,12916,12916,12936,12936,13016,13016,13059,13059,13138],
  // 悠悠　乎　與　顥氣　俱　而　莫　得　其　涯　洋洋　乎　與　造物者　遊　而　不　知　其　所　窮
  [13306,13369,13369,13424,13426,13443,13443,13514,13514,13564,13619,13634,13634,13668,13668,13685,13685,13705,13705,13765,13879,13951,13951,14015,14021,14056,14056,14166,14166,14205,14274,14295,14295,14312,14312,14389,14389,14428,14428,14449,14449,14520],
  // 引　觴　滿　酌　頹然　就　醉　不　知　日　之　入
  [14631,14668,14673,14731,14731,14782,14782,14823,14925,15049,15070,15124,15124,15191,15287,15313,15313,15346,15346,15394,15394,15426,15426,15466],
  // 蒼然　暮色　自　遠　而　至　至　無　所　見　而　猶　不　欲　歸　心　凝　形　釋　與　萬化　冥合
  [15604,15701,15706,15778,15843,15871,15871,15961,15961,16010,16010,16072,16140,16166,16166,16203,16203,16253,16253,16293,16394,16421,16421,16478,16493,16512,16512,16570,16570,16632,16765,16817,16817,16881,16906,16974,16974,17031,17104,17129,17129,17226,17226,17331],
  // 然後　知　吾　嚮　之　未始　遊　遊　於　是　乎　始　故　為　之　文　以　志　是　歲　元和　四年　也
  [17465,17529,17529,17551,17551,17575,17575,17639,17639,17661,17661,17725,17725,17798,17906,17966,18015,18033,18033,18063,18063,18090,18090,18163,18272,18296,18296,18325,18325,18344,18344,18403,18403,18449,18449,18508,18609,18646,18646,18701,18701,18802,18802,18905,18905,18977]
 ]
 function interval(i,j){
  const a=words[i]
  if(!a||!Number.isInteger(j)||j<0||j*2+1>=a.length)return
  return [a[j*2]*.01,a[j*2+1]*.01]
 }
 function term(i,j,last=j){
  const [from]=interval(i,j),[,to]=interval(i,last)
  stop()
  speak('word:'+i+'-'+j+(j===last?'':'-'+last),[from,to])
 }
 let ctx,node,buffer,active,loading,muted=false,cueId='',fault=false
 async function load(){
  if(!ctx||buffer)return
  if(loading)return loading
  loading=fetch('https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/chi-edu/recommended-passages/ks4_13_c.mp3').then(r=>{
   if(!r.ok)throw Error('HTTP '+r.status)
   return r.arrayBuffer()
  }).then(b=>ctx.decodeAudioData(b)).then(b=>{buffer=b;fault=false;if(active&&active.pending)play()})
  .catch(e=>{fault=true;loading=null;console.warn('誦讀錄音未能讀取',e)})
  return loading
 }
 function attach(context,destination){
  ctx=context;node=ctx.createGain();node.gain.value=1.43;node.connect(destination);if(!muted)load()
 }
 function cancelSource(){
  if(active?.source){
   const src=active.source,g=active.gain;src.onended=()=>{src.disconnect();g.disconnect()}
   const t=ctx.currentTime
   active.gain.gain.cancelScheduledValues(t);active.gain.gain.setTargetAtTime(.0001,t,.008)
   try{src.stop(t+.043)}catch{}
   active.source=null
  }
 }
 function stop(){
  cancelSource();active=null;cueId=''
 }
 function play(){
  if(!ctx||muted||!active||active.hold)return
  if(!buffer){active.pending=true;load();return}
  const a=active
  const start=a.offset,end=Math.min(buffer.duration,a.to),length=end-start
  if(length<.03){active=null;return}
  a.pending=false
  a.gain=ctx.createGain()
  a.gain.connect(node);const m=a.gain.gain,t=ctx.currentTime
  const solo=cueId.startsWith('word:')
  m.setValueAtTime(0,t);m.linearRampToValueAtTime(1,t+(solo?.004:.012))
  m.setValueAtTime(1,t+Math.max(.012,length-(solo?.012:.034)));m.linearRampToValueAtTime(0,t+length)
  const src=a.source=ctx.createBufferSource()
  src.buffer=buffer;src.connect(a.gain);a.since=t
  src.onended=()=>{if(active?.source===src)active=null;src.disconnect();a.gain.disconnect()}
  src.start(t,start,length)
 }
 function speak(id,range,skip=0,held=false){
  if(!ctx||muted||!range||cueId===id)return
  stop();cueId=id
  const [from,to]=range
  active={from,to,request:performance.now(),offset:Math.min(to,from+Math.max(0,skip)),hold:held,source:null,pending:!buffer}
  play()
 }
 function sync(i,n,f,useOffset=false,held=false){
  let span=spans[i]?.[n]
  if(!span)return
  const st=Staging.cues[i][n][0]
  const skip=useOffset?Math.max(0,f-st)*Staging.duration[i]:0
  speak(i+'-'+n,span,skip,held)
 }
 function pause(on){
  if(!active||active.hold===on)return
  active.hold=on
  if(on){
   if(active.source)active.offset+=Math.max(0,ctx.currentTime-active.since)
   cancelSource()
  }else play()
 }
 // Never trim the last character when a quick gesture finishes before its line.
 // A failed audio download or a suspended browser must not block movement.
 function limit(i,from,to){
  if(!active||active.hold||fault||muted||ctx?.state!=='running'||to<=from)return to
  const cue=Staging.cues[i]
  let j=0
  while(j+1<cue.length&&from>=cue[j+1][0])j++
  if(cueId!==i+'-'+j&&cueId!=='r'+i+'-'+j)return to
  if(active.pending&&performance.now()-active.request>3400)return to
  if(active.source&&ctx.currentTime-active.since>active.to-active.offset+.083)return to
  let next=cue[j+1]?.[0]??1
  return to>=next?Math.max(from,next-.000023):to
 }
 function config(a){
  muted=!a.sound||a.recite===false
  if(muted)stop()
  else if(ctx)load()
 }
 function passage(i,n=0){
  const s=spans[i]
  if(!s)return
  const span=s[Math.min(n,s.length-1)]
  stop();speak('r'+i+'-'+n,span)
 }
 function line(i){const s=spans[i];if(!s)return;stop();speak('r'+i,[s[0][0],s.at(-1)[1]])}
 function title(){stop();speak('title',[.05,4.82])}
 return {attach,load,stop,sync,config,limit,pause,passage,line,term,interval,title,spans,get active(){return Boolean(active?.source)},get cue(){return cueId},get ready(){return !!buffer},get unavailable(){return fault},get duration(){return buffer?.duration||0}}
})()
