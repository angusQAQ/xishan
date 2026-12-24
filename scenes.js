// Each cue is a fraction of the shot. The classroom subtitles are authored against
// the actual gesture, object or change in scale, independently of frame rate.
const Staging=(()=>{
 const T=THREE,PI=Math.PI,{sin,cos,hypot,min,max}=Math
 const v=(...p)=>new T.Vector3(...p),S=Landscape.smooth,mix=(x,y,u)=>x+(y-x)*u,lerp=(a,b,t)=>a.map((k,i)=>mix(k,b[i],t))
 const duration=[8.25,12.64,10.82,19.6,11.37,12.66,11.38,8.6,11.37,17.9,18.6,14.8,14.55,14.5,17.77,19.8]
 const cues=[
  [[0,'自余為僇人，居是州','我因獲罪被貶，來到永州。'],[.603,'恒惴慄','「恒」是常常。即使走進山林，恐懼也沒有消退。']],
  [[0,'其隙也，則施施而行，漫漫而遊。','公事之餘，我慢步而行，隨意遊覽。'],[.53,'日與其徒上高山，入深林','「日」是每天。「徒」指身旁的同伴。']],
  [[0,'窮迴溪','溪水曲折。我沿着它一直走到盡頭。'],[.392,'幽泉怪石，無遠不到。','幽深的泉水、形狀奇異的石頭，再遠也要去。']],
  [[0,'到則披草而坐','撥開草叢，屈膝坐下。'],[.24,'傾壺而醉。','傾斜酒壺，把酒倒出來，直到醉倒。'],[.62,'醉則更相枕以卧','「更相」是互相。「枕」在這裏是動詞。'],[.854,'卧而夢。','躺下來，隨即入夢。']],
  [[0,'意有所極，夢亦同趣。','彼此意趣正濃，連夢中也意趣相投。'],[.36,'覺而起','「覺」是睡醒。我醒來就起身。'],[.76,'起而歸。','起身便回去。我對眼前的景物沒有眷戀。']],
  [[0,'以為凡是州之山有異態者，皆我有也','我以為永州所有形態奇異的山，都已遊遍。'],[.55,'而未始知西山之怪特。','「而」字一轉。此刻我還不知道西山有多麼獨特。']],
  [[0,'今年九月二十八日，因坐法華西亭','我坐在法華寺的西亭。遊蹤至此，第一次有確切日期。'],[.5,'望西山，始指異之。','我順着手指望去，才覺得這座山非同凡響。']],
  [[0,'遂命僕過湘江','於是我吩咐僕人渡江。「過」在這裏指橫渡。'],[.52,'過湘江','課文稱湘江。據教育局注釋，這裏實指湘江支流瀟水。']],
  [[0,'緣染溪','順着染溪的水道向前。'],[.22,'斫榛莽，焚茅茷','「斫」是砍伐。「焚」是燒，兩個動詞寫闢路的艱難。'],[.72,'窮山之高而止。','直至走到山的最高處，才肯停下來。']],
  [[0,'攀援而登','手扶着山石，一路向上攀登。'],[.22,'箕踞而遨','兩腿向前伸開，形如簸箕。這個坐姿顯出自在。'],[.68,'則凡數州之土壤，皆在衽席之下。','從席上俯望，幾個州的土地彷彿都在坐席之下。']],
  [[0,'其高下之勢，岈然窪然','由上往下看，峰巒高低起伏，谷地深陷。'],[.278,'若垤若穴','突起的山丘像蟻堆，凹下的谷地像蟻穴。'],[.456,'尺寸千里','視野拉遠。千里之地，竟像只隔着尺寸。'],[.649,'攢蹙累積，莫得遯隱。','山巒聚攏、層層重疊。從這裏俯瞰，一切盡收眼底。']],
  [[0,'縈青繚白，外與天際，四望如一。','青山、白水迂迴相繞，向外伸展到天邊。'],[.53,'然後知是山之特出，不與培塿為類。','用低矮的小土丘作對照，我才知道西山如此卓越。']],
  [[0,'悠悠乎與顥氣俱，而莫得其涯','西山與天地之氣同在，悠遠得看不見邊際。'],[.5,'洋洋乎與造物者遊，而不知其所窮。','我彷彿隨大自然一同遨遊，感到無窮無盡。']],
  [[0,'引觴滿酌','取來酒杯，把酒斟滿。「觴」就是手中的杯。'],[.5,'頹然就醉','我漸漸醉了。「頹然」寫醉後身子搖晃、站不穩的樣子。'],[.79,'不知日之入。','我如此投入，連太陽西沉也沒有察覺。']],
  [[0,'蒼然暮色，自遠而至','先是遠山變暗，暮色漸漸靠近。'],[.345,'至無所見，而猶不欲歸。','直至甚麼也看不見，仍捨不得回去。'],[.646,'心凝形釋，與萬化冥合。','心神凝聚，形體的束縛消解。我與不斷變化的自然融為一體。']],
  [[0,'然後知吾嚮之未始遊，遊於是乎始','這才明白從前未曾真正遊覽，真遊從這一次開始。'],[.49,'故為之文以志。','我提筆作記，留下西山使我領悟的遊覽真義。'],[.786,'是歲元和四年也。','這一年是唐憲宗元和四年，即公元八〇九年。']]
 ]
 function fireScene(o){
  const {E,scene,region:R,mesh,tex,rand,rnd,put,own}=o
  const group=new T.Group();scene.add(group)
  let leaves=new T.MeshLambertMaterial({color:0xeac884,map:tex.sedge,side:T.DoubleSide,alphaTest:.35})
  const wall=own(new T.InstancedMesh(E.geos.tuft,own(leaves),42))
  group.add(wall)
  let tmp=new T.Object3D()
  for(let j=0;j<42;j++){
   let x=rand(-1.46,1.46),z=rand(-4.08,-3.52),h=rand(2.7,5.6)
   tmp.position.set(x,R.height(x,z)-.05,z);tmp.rotation.set(0,rnd()*PI*2,rand(-.15,.15));tmp.scale.set(h,h,h);tmp.updateMatrix()
   wall.setMatrixAt(j,tmp.matrix)
  }
  const knife=new T.Group()
  scene.add(knife)
  let wood=new T.MeshStandardMaterial({map:tex.twigs,color:0x986d54,roughness:.92}),metal=new T.MeshStandardMaterial({color:0x867953,metalness:.62,roughness:.45})
  const shaft=mesh(new T.CylinderGeometry(.021,.016,.73,15),wood,0,.266,0)
  const blade=new T.Shape()
  blade.moveTo(-.02,-.052);blade.lineTo(-.02,.063);blade.lineTo(.18,.103);blade.quadraticCurveTo(.233,.026,.204,-.106);blade.lineTo(.16,-.151);blade.lineTo(.12,-.078);blade.closePath()
  let axe=mesh(new T.ExtrudeGeometry(blade,{depth:.028,bevelSize:.003,bevelThickness:.003,bevelSegments:2}),metal,-.018,.53,0)
  axe.rotation.y=PI*.5;knife.add(shaft,axe)
  let flames=[],stems=[],flameLight=put(new T.PointLight(0xff7b32,0,6),0,.73,-3.47)
  const soot=mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x261910,transparent:true,opacity:0,depthWrite:false}),0,R.height(0,-3.75)+.046,-3.75)
  soot.scale.set(1.4,.59,1);soot.rotation.x=-PI/2;soot.castShadow=false
  const flameMat=own(new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:o.uniforms.t},
   vertexShader:'varying vec2 f;void main(){f=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 f;uniform float t;void main(){float y=f.y,x=abs(f.x-.5+.13*y*sin(y*6.-5.*t)+.034*sin(23.*y-3.*t));float a=smoothstep(.0,.23,.49-y*.42-x)*(1.-y*y)*smoothstep(.0,.09,y);gl_FragColor=vec4(1.,.48*(1.-y)+.085,.035,a*.67);}`}))
  for(let j=0;j<22;j++){
   let x=rand(-1.38,1.11),z=rand(-4.09,-3.48),p=R.height(x,z)
   const f=mesh(new T.PlaneGeometry(.377,.827,3,5),flameMat,x,p+.44,z)
   f.castShadow=false;flames.push([f,p])
   const twig=mesh(new T.CylinderGeometry(.009,.024,rand(.93,1.5),6).translate(0,.48,0),wood,x,p,z)
   twig.rotation.z=rand(-.53,.53);stems.push(twig)
  }
  const barrier=[]
  for(let n=0;n<7;n++){
   const pole=[-1.476+.492*n,-3.81,.766,12]
   R.obstacles.push(pole);barrier.push(pole)
  }
  return function(helper,t,f){
   for(let b of barrier)b[2]=.766*(1-S(.33,.836,f))
   let chopping=S(.11,.23,f)*(1-S(.52,.67,f)),burn=S(.415,.616,f)*(1-S(.66,.879,f)),done=S(.263,.834,f)
   let swing=(.5+.5*cos((f-.226)*PI*13.2))*chopping,axAngle=mix(-.49,1.74,swing)
   let local=[.078,1.095+.128*chopping-.313*swing,-.29-.188*swing]
   const q=new T.Quaternion().setFromEuler(new T.Euler(-axAngle,0,.225,'YXZ'))
   const upper=v(0,.154,0).applyQuaternion(q).add(v(...local))
   helper.userData.update(t,0,{bend:.24*swing,nod:.118+.145*swing,arms:[{grip:local,dir:[-.42,.146,-.79],normal:[-1,.065,.27],w:1,grasp:1},{grip:upper.toArray(),dir:[.44,.187,-.68],normal:[1,.005,.17],w:1,grasp:1}]})
   knife.position.copy(helper.userData.contact(-1))
   knife.quaternion.copy(helper.quaternion).multiply(q)
   flameLight.intensity=burn*(7+3*sin(t*9.2))
   for(let j=0;j<flames.length;j++){
    let [a,p]=flames[j],h=burn*(.91+.366*sin(t*10.17+j*16.48)+.152*sin(t*17.83+j))
    a.visible=h>.02;a.scale.set(.72+h*.42,h,1);a.rotation.y=sin(j)*.82;a.position.y=p+.39*h
    stems[j].rotation.x=-1.42*S(.223+j*.008,.58+j*.006,f)
   }
   soot.material.opacity=done*.69;group.scale.y=1-.91*done;group.position.y=-.12*done
   leaves.color.set(0xedd49b).lerp(new T.Color(0x2b2015),done)
  }
 }
 function contact(o,actor){
  // Soft contact under the heels and seat supplements the moving sun shadow.
  let m=o.mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({depthWrite:false,transparent:true,uniforms:{alpha:{value:.72}},
   vertexShader:'varying vec2 f;void main(){f=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 f;uniform float alpha;void main(){gl_FragColor=vec4(.055,.034,.026,(1.-smoothstep(.03,.495,length(f-.5)))*alpha);}' }))
  m.castShadow=false;m.rotation.x=-PI/2;m.renderOrder=1
  return (seated=0)=>{
   m.visible=actor.visible
   m.position.copy(actor.position);m.position.y+=.008
   m.scale.set(mix(.88,1.14,seated),mix(.72,1.36,seated),1)
  }
 }
 function banquet(o,liu,friend){
  const {pool,region:R,mesh,E,put}=o,{i,peak,center:[x,z]}=R
  const y=R.height(x,z),ground=y+(peak?.022:.009)
  const mat=peak?pool('mat',x,y+.001,z-.07):null
  const jug=pool('jug',x-.472,ground,z-.248),cup=pool('cup',x+.43,ground,z-.33)
  const clothShadow=contact(o,liu);E.contactSeat=clothShadow
  // A near group of grass stalks bends from its roots as the palm sweeps
  // across it. Each individual plant stays in the soil and keeps its own arc.
  const meadow=i===3||i===4?Fieldwork.grasses(o,x,z):null
  const bundle=i===4?Fieldwork.satchel(o,x,ground,z):null
  const stream=(i===3||i===13)?Fieldwork.pour(o):null
  const point=p=>v(...p).add(v(x,ground,z))
  const rightOnFloor=[.426,.0,-.302],leftOnFloor=[-.446,0,-.273],raised=[.17,.386,-.37]
  function hold(obj,p,scale=1){obj.position.copy(point(p));obj.scale.setScalar(scale)}
  liu.position.set(x,ground,z)
  if(friend){
   friend.position.set(x+.012,ground,z+.721);friend.rotation.y=-PI*.5
  }
  E.seat={x,y:ground,z,mat,jug,cup,liu,friend}
  return function(movie,f,t){
   let sit=0,sleep=0;meadow?.(t,f)
   liu.position.set(x,ground,z);liu.rotation.y=0
   if(i===3){
    sit=.24*S(.023,.097,f)+.76*S(.174,.239,f);sleep=S(.632,.861,f)
   }else if(i===4){
    sit=1-.128*S(.305,.548,f)-.872*S(.698,.828,f);sleep=1-S(.125,.37,f)
   }else if(i===9)sit=S(.235,.638,f)
   else sit=1
   liu.visible=movie&&[3,4,9,13,14].includes(i)
   if(friend){
    let a=i===3?S(0,.199,f):1-S(.44,.91,f),pillow=i===3?S(.697,.927,f):1-S(.023,.278,f)
    friend.userData.update(t,0,{sit:a,rising:i===4,anchored:true,unburdened:true,recline:pillow,pillow:true,nod:.04,bend:.03*(1-pillow),turn:.35-.26*pillow,closed:pillow})
   }
   const pourScene=i===3||i===13
   let u=(!movie||!pourScene)?0:i===3?Math.min(1,Math.max(0,(f-.235)/.426)):Math.min(1,Math.max(0,(f-.018)/.88))
   let reach=S(0,.123,u),lift=S(.138,.26,u)*(1-S(.832,.951,u)),palm=reach*(1-S(.956,1,u))
   let tilt=S(.226,.317,u)*(1-S(.457,.544,u))
   if(E.action?.type==='pour')tilt*=.47+.53*(E.action.flow??1)
   let moveJug=S(.141,.243,u)*(1-S(.518,.643,u))
   let sip=S(.54,.681,u)*(1-S(.758,.865,u))
   let filled=S(.298,.448,u)
   const drink=sip*(.85+.15*S(.672,.759,u))
   const acting={sit,rising:i===4,anchored:true,unburdened:true,relaxed:peak,recline:sleep,nod:.128*reach*(1-lift)*(1-S(.967,1,u))-.138*(i===14?f:0),bend:palm*(1-lift)*.289+.104*moveJug,turn:-.12*moveJug,sip:drink}
   let cp=lerp(rightOnFloor,raised,lift)
   cup.rotation.set(.789*drink,0,-.019*lift)
   if(sip>0){
    // Solve the cup origin from the lip position and the *rotated* rim.
    liu.userData.update(t,0,acting)
    const mouth=liu.userData.joints.head.localToWorld(v(0,.05,.09))
    const edge=v(0,.179,.071).applyQuaternion(cup.quaternion)
    cp=lerp(cp,mouth.sub(liu.position).sub(edge).toArray(),sip)
    cp[2]-=.07*sin(sip*PI)
   }
   let jp=lerp(leftOnFloor,[-.113-.01*tilt,.545+.062*tilt,-.37],moveJug)
   cp[1]+=.107*sin(lift*PI)*(1-sip)
   jp[1]+=.069*sin(moveJug*PI)
   // The demonstration and the scrubber use the same two hand constraints
   // as a player. Only manual play ever waits for the order of the choices.
   let task=E.action
   if(movie&&i===4&&!task&&f>=.562&&f<.706){
    const second=f>=.628
    task={type:'pack',taking:f>=.694?-1:+second,picked:[second,f>=.694],takeTime:(f-(second?.628:.562))/.066}
   }
   const packing=i===4&&task?.type==='pack'
   const stowed=i===4&&(E.packed&&!movie||movie&&f>=.704)
   bundle?.(movie?f:0,task)
   const stowCup=i===4&&movie&&(packing&&task.picked[0]||f>=.694)&&f<.726
   const stowJug=i===4&&movie&&(packing&&task.picked[1]||f>=.694)&&f<.726
   cup.visible=!stowed||stowCup
   jug.visible=!stowed||stowJug
   let fetch=0
   const inside=[[.111,.437,-.593],[-.083,.438,-.589]]
   let fold=S(.724,.807,f)
   for(let v of inside){v[0]-=.89*fold;v[1]-=.099*fold;v[2]+=.294*fold}
   const stored=(index,progress)=>{
    const lift=S(.127,.49,progress),slide=S(.305,.716,progress),drop=S(.679,.905,progress)
    const p=lerp(index?leftOnFloor:rightOnFloor,inside[index],slide)
    p[1]=.688*lift+.039*slide-(index?.289:.290)*drop
    p[2]-=.044*sin(lift*PI)
    return p
   }
   if(stowCup)cp=inside[0]
   if(stowJug)jp=inside[1]
   if(packing&&task.taking>=0){
    const u=task.takeTime,carry=S(.195,.463,u)
    fetch=S(.002,.143,u)*(1-S(.867,.995,u))
    if(task.taking===0)cp=stored(0,u)
    else jp=stored(1,u)
    acting.bend=(.27-.064*carry)*fetch
    acting.turn=(task.taking===0?-.203:.203)*fetch
   }else if(i===4&&movie&&f>.437&&f<.561){
    const k=S(.434,.555,f),w=S(.39,.45,f)*(1-S(.532,.562,f))
    acting.bend=.254*(1-k)*w;acting.turn=.24*w
    acting.leftBag={w,grip:[-.676+.471*k,.212+.392*k,-.36-.18*k],dir:[.58,-.49,-.33],grasp:.64*w,pole:[-.924,-.261,.617]}
   }else if(i===4&&movie&&f>=.69&&f<.796){
    const k=S(.687,.729,f),w=S(.686,.711,f)*(1-S(.758,.798,f))
    acting.turn=.248*fold*w;acting.bend=.113*w
    acting.leftBag={w,grip:[-.257-.642*fold,.785-.115*k-.125*fold,-.642+.105*k+.252*fold],dir:[.42,-.3,-.37],normal:[.4,-.95,.15],grasp:.38*w,pole:[-.97,-.35,.346]}
   }
   // A hand remains on the handle while the pot rotates around it.
   hold(cup,cp)

   hold(jug,jp);jug.rotation.set(0,0,-1.183*tilt)
   jug.updateMatrixWorld(true);cup.updateMatrixWorld(true)
   let handle=v(-.093,.214,0).applyQuaternion(jug.quaternion).add(v(...jp))
   let grip=v(.041,.074,.015).applyQuaternion(cup.quaternion).add(v(...cp))
   if(liu.visible){
    let arms=[]
    if(acting.leftBag)arms[1]=acting.leftBag
    if(packing&&fetch>0){
     const roll=S(.114,.474,task.takeTime)
     // The forearm approaches from the side of the bowl while the thumb
     // stays above its stem. It must not fold straight back into the cuff.
     if(task.taking===0)arms[0]={w:fetch,grip:grip.toArray(),dir:lerp([-.06,-.66,-.76],[-.632,.125,-.766],roll),normal:lerp([-1,.01,.04],[-.84,.26,.55],roll),pole:[.81,-.548,.594],grasp:.832*fetch}
     else arms[1]={w:fetch,grip:handle.toArray(),dir:lerp([-.219,-.583,-.76],[.322,.059,-.944],roll),normal:[1,.076,.31],pole:[-.851,-.544,.428],grasp:.924*fetch}
    }
    if(i===3&&f<.197){
     const reach=S(.012,.076,f),fall=S(.041,.123,f),sweep=S(.093,.158,f)
     const w=reach*(1-S(.14,.198,f))
     const x=-.181+.694*sweep,y=1.067-.717*fall,z=-1.033+.043*sweep
     acting.bend+=.426*w
     acting.turn+=.2*w
     acting.nod+=.185*w
     arms[0]={w,grip:[x,y,z],dir:[.05+.327*sweep,-.56,-.85],normal:[.08,-1,.33],grasp:.137,pole:[.81,-.54,.33]}
    }
    if(palm>0){
     // Use the upper-arm arc of the drinking take while the prop constraint
     // holds the rim at the lips. The ewer has an independent left-hand grip.
     const ref=Tailor.frame('drink_drinking',(.058+.117*sip))
     const elbow=ref[9].clone().sub(ref[8]).normalize()
     let pole=lerp([.76,-.5,.49],[-elbow.x,elbow.y,-elbow.z],sip*.81)
     arms[0]={w:palm,grip:grip.toArray(),dir:lerp(lerp([.19,-.64,-.71],[-.51,.16,-.63],lift),[-.69,.68,-.12],sip),normal:lerp([-1,0,-.1],[-.641,.43,.35],lift),grasp:.86*palm,pole}
     arms[1]={w:reach*(1-S(.647,.745,u)),grip:handle.toArray(),dir:lerp([-.21,-.47,-.76],[.5,.27,-.84],moveJug),normal:[.9,-.131,.018],grasp:.93*reach}
    }
    liu.userData.update(t,0,{...acting,arms})
   }
   const level=i===4||i===14?.023:!pourScene?.008:.017+.925*filled-.919*S(.649,.73,u)
   cup.userData.fill(level)
   stream?.(jug,cup,level,movie?S(.865,.971,tilt)*(1-S(.97,1,filled)):0,t)
   if(i===4&&f>.81&&movie){
    let distance=S(.853,1.06,f)*1.82,yaw=S(.807,.98,f)*PI*.864
    liu.position.set(x-distance*.66,ground,z-.362+distance*.73)
    liu.rotation.y=yaw
    liu.userData.update(t,S(.809,.902,f),{stride:distance*4.203,gait:'walk_neutral'})
   }
   clothShadow(sit)
   return {x,y:ground,z,sit,sleep,sip,tilt,u}
  }
 }
 function rowing(o,ship,servant){
  const {E,mesh,scene,tex,own}=o
  // The paddle rotates through the two actual grips. The blade is wider,
  // gently curved and tapered; it catches on the pull and clears on recovery.
  const paddle=new T.Group();scene.add(paddle);paddle.name='木槳・雙手握持'
  const wood=new T.MeshStandardMaterial({map:tex.earth,color:0xceab7b,roughness:.585})
  const handle=mesh(new T.CylinderGeometry(.022,.027,2.293,18),wood)
  handle.position.set(0,-1.082,0);paddle.add(handle)
  const cap=mesh(new T.SphereGeometry(.037,12,8),wood)
  cap.position.set(0,.054,0);cap.scale.set(.89,1.14,1.6);paddle.add(cap)
  const dark=new T.MeshStandardMaterial({color:0x58331e,roughness:.67})
  for(let h of [.039,-.132,-.175,-2.135,-2.166]){
   let ring=mesh(new T.CylinderGeometry(.028,.028,.014,14),dark)
   ring.position.set(0,h,0);paddle.add(ring)
  }
  const pts=[],texcoords=[],index=[]
  const profile=[[2.109,.024,.026],[2.205,.029,.022],[2.32,.072,.019],[2.547,.091,.018],[2.932,.112,.016],[3.01,.096,.014],[3.073,.007,.009]]
  for(let [k,[h,w,d]]of profile.entries())for(let j=0;j<=16;j++){
   let u=j*PI/8,x=cos(u)*w,z=sin(u)*d
   let p=pts.length/3
   pts.push(x,-h,z+.242*x*x+.02*(h-2.1)**2)
   texcoords.push(.67+.49*x,.38*h)
   if(j&&k)index.push(p-18,p-17,p,p,p-1,p-18)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2))
  g.setIndex(index);g.computeVertexNormals()
  const blade=mesh(g,new T.MeshStandardMaterial({color:0xc5a16b,roughness:.363,map:tex.earth,side:T.DoubleSide}))
  paddle.add(blade)
  const droplets=new T.BufferGeometry(),count=o.low?18:42
  const a=new T.Float32BufferAttribute(new Float32Array(count*3),3)
  droplets.setAttribute('position',a)
  const spray=new T.Points(own(droplets),own(new T.PointsMaterial({size:.015,opacity:.84,transparent:true,depthWrite:false,color:0xb2d8dd})))
  scene.add(spray);spray.frustumCulled=false
  let last=false,lastPhase=0
  const draw=()=>{
   // Orthonormal basis, so the broad side of the blade faces the direction
   // of travel even when both wrists pass the vertical.
   let h=servant.userData.contact(-1),l=servant.userData.contact(1)
   let axis=h.clone().sub(l).normalize(),wide=v(0,0,1).cross(axis).normalize(),normal=wide.clone().cross(axis)
   paddle.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(wide,axis,normal))
   paddle.position.copy(h)
   return [h,l,axis]
  }
  const down=v(0,-1,0)
  return (t,f,film)=>{
   const step=3*min(1,max(0,(f-.138)/.556))
   const phase=step%1,arc=phase*2*PI
   const effort=S(.0,.225,phase)*(1-S(.456,.76,phase))
   const back=1-(.5+.5*cos(arc)),travel=-.207+.466*back
   const port=servant.rotation.y=.951-.22*back
   servant.position.set(-.728-.031*effort,.001,-2.477+.047*back)
   const local=(x,y,z)=>v(x,y,z).sub(servant.position).applyAxisAngle(v(0,1,0),-port).toArray()
   const upper=local(-.903-.087*back,1.385+.065*effort,-2.756+.136*back)
   const lower=local(-1.324+.054*back,1.169-.163*effort,-2.708+travel+.084*back)
   servant.userData.update(t,0,{
    unburdened:true,bend:.118+.086*effort,turn:.22-.27*back,nod:.202+.097*effort,still:true,
    arms:[{w:1,grip:upper,dir:[-.21,.134,-.783],normal:[-1,-.368,.239],grasp:.964,pole:[.84,-.312,.571]},
          {w:1,grip:lower,dir:[.204,-.231,-.89],normal:[.944,.17,.158],grasp:.966,pole:[-.69,-.46,.492]}]
   })
   const [h,l,axis]=draw()
   const tip=h.clone().addScaledVector(axis,-3.062)
   const water=E.water.level
   const u=min(3.062,max(0,(h.y-water)/max(.01,axis.y)))
   const stroke=h.clone().addScaledVector(axis,-u)
   const wet=tip.y<water+.014
   if(wet&&(!last||phase<lastPhase)){
    E.water.ripples.set(stroke.x,stroke.z,t,1.55)
   }
   E.water.u.spring.value.set(stroke.x,stroke.z,wet?.69*effort:.024)
   spray.visible=film&&wet&&phase!==lastPhase
   if(spray.visible){
    for(let i=0;i<count;i++){
     const tick=(i*.38196+step*3.97)%1
     a.setXYZ(i,stroke.x+.194*tick*cos(12*i),water+.047+(.16+.094*sin(5.7*i))*4*tick*(1-tick),stroke.z+(.33+.18*sin(i*82.11))*tick)
    }
    a.needsUpdate=true
   }
   lastPhase=phase;last=wet
   E.paddle={h,l,tip,stroke,effort,blade}
  }
 }

 function setup(o){
  const {region:R,scene,E,pool,cam,mesh,own,put,uniforms,tex,rand,stamp}=o
  const {i,zone,forest,peak,boat,hall,height,goal:g}=R
  let ship,row,helper,friend,liu,desk,perform,cut,support,walkShadow
  let prop=(k,x=0,y=0,z=0)=>pool(k,x,y,z)
  if(hall){
   prop('pavilion')

  }
  if(i===15){
   desk=prop('desk',0,0,-1.55);desk.userData.write(.61)

   put(new T.PointLight(0xff9c4a,4.2,4.7),1.35,1.54,-1.62)
  }
  if(i<=4){friend=prop('friend');walkShadow=contact(o,friend)}
  if([0,3,4,6,9,13,14,15].includes(i)){liu=prop('liu');liu.visible=false}
  if(i===7||i===8)helper=prop('helper')
  if(boat){
   ship=prop('boat');ship.add(helper);ship.add(E.marker)
   row=rowing(o,ship,helper)
   R.obstacles.push([-.728,-2.477,.636,11])
  }
  if(i===8){cut=fireScene(o);helper.position.set(-.65,height(-.65,-2.63),-2.63);helper.rotation.y=-.29;R.obstacles.push([-.65,-2.63,.641,11])}
  if(i===3||i===4||zone===5){
   if(!liu)liu=prop('liu')
   perform=banquet(o,liu,friend)
   let [a,b]=R.center
   R.obstacles.push([a-.446,b-.273,.443,14],[a+.426,b-.302,.386,14])
   if(i===3||i===4)R.obstacles.push([a+.012,b+.721,.613,11])
  }
  if(i===0||i===6)support=contact(o,liu)
  if(i===3){
   for(let j=0;j<12;j++){
    let x=rand(-3.12,-1.32),z=rand(-11.7,-10.05)
    stamp('grass',x,height(x,z)-.02,z,[1.83,.397,1.25],j*.73,0xe5c984)
   }
  }
  // Find the lip of a scanned slab once, in world coordinates. The hand pins
  // to this exact triangle while the body climbs past it. The same slab is
  // present on later visits to the summit.
  let hold
  if(zone===5){
   const slab=new T.Mesh((o.low?E.field:E.geos).rock,E.meshes.rock)
   slab.scale.set(.645,.824,.692);slab.rotation.y=-.617
   slab.position.set(.716, height(.716,5.142)-.352,5.142)
   slab.updateMatrixWorld(true)
   slab.castShadow=slab.receiveShadow=true
   scene.add(slab);o.solids.push(['rock',slab.geometry,slab.matrixWorld])
   const ray=new T.Raycaster(v(),v(0,-1,0))
   let best=Infinity
   for(let a=.31;a<=.71;a+=.039)for(let b=5.04;b<5.58;b+=.047){
    ray.ray.origin.set(a,3,b)
    const hit=ray.intersectObject(slab,false)[0]
    if(!hit)continue
    let d=Math.abs(a-.406)*1.3+Math.abs(hit.point.y-height(a,b)-1.04)+Math.abs(b-5.31)*.58+.12*(1-Math.abs(hit.face.normal.y))
    if(d<best){hold=hit.point.clone();best=d}
   }
   hold??=v(.413,height(.42,5.27)+1.026,5.27)
   E.handhold=hold;o.occlude(.716,5.142,1.02,.79)
  }
  // Points of interest use world space, so their labels remain tied to the same object.
  const landmarks=E.landmarks=[]
  const tag=(word,x,y,z,source=i)=>landmarks.push({word,point:v(x,y,z),source})
  const side=(word,x,z,h,source)=>tag(word,x,height(x,z)+h,z,source)
  const figure=(word,actor,source=i,quote=word)=>landmarks.push({word,actor,point:v(),source,quote})
  const near=(text,x,y,z)=>tag(text,x,y,z)
  const direction=(word,x,y,z)=>landmarks.push({word,dir:v(x,y,z),point:v(),source:i})
  const [a,b]=R.center
  switch(i){
   case 0:figure('同遊者',friend,1,'徒');side('是州',1.45,4.38,1.07);break
   case 1:figure('其徒',friend);side('高山',-13.34,2.15,1.01);side('深林',-10.41,-4.32,2.85);break
   case 2:tag('迴溪',R.curve(-3.6),-.61,-3.6);tag('幽泉',...R.spring.fall.toArray());tag('怪石',2.99,.21,-4.97);break
   case 3:side('壺',a-.45,b-.24,.333);side('草',a+.72,b-.6,.13);break
   case 4:side('枕',a,b+.64,.42,3);side('歸',-.67,12.23,.67);break
   case 5:direction('山',.24,-.048,-1);tag('西山',...R.westTop.toArray());break
   case 6:near('法華西亭',-2.36,2.49,-3.7);tag('西山',...R.westTop.toArray());break
   case 7:figure('僕',helper);tag('西山',...R.westTop.toArray(),6);tag('湘江',2.3,-.23,-4.95);break
   case 8:tag('染溪',R.curve(-2.8),-.61,-2.8);side('榛莽',-.45,-3.8,1.13);side('茅茷',1.03,-3.67,.93);break
   case 9:near('衽席',a,.09,b);direction('土壤',.38,-.043,-1);break
   case 10:direction('垤',-.244,-.132,-1);direction('穴',.38,-.229,-1);break
   case 11:direction('青',-.45,-.027,-1);direction('白',.096,-.166,-1);break
   case 12:direction('顥氣',-.21,.264,-1);direction('涯',.367,.042,-1);break
   case 13:near('觴',a+.431,.25,b-.302);direction('日',.6,.069,-1);break
   case 14:direction('暮色',.327,.11,-1);break
   case 15:near('文',-.12,.7,-1.61);near('志',.575,.79,-1.23);break
  }
  const start={...R.pos}
  function aim(eye,target,lens=56){
   cam.position.fromArray(eye);cam.lookAt(...target)
   const angle=cam.aspect<1?Math.min(96,lens+23):lens
   if(Math.abs(cam.fov-angle)>.011){cam.fov=angle;cam.updateProjectionMatrix()}
  }
  function call(word,x,y,z){E.callouts.push({word,point:v(x,y,z)})}
  // Pick actual vertices either side of the drainage channel, one at the top of
  // a ridge and one inside the gorge. The camera reprojects these labels each frame.
  let high,low
  if(i===10||i===11){
   high=[-12,-64,-69]
   for(let z=-78;z<-62;z+=.27)for(let x=-13;x<1.5;x+=.23){
    let y=R.elevation(x,z)
    if(y>high[1])high=[x,y,z]
   }
   low=[9,-42,-59]
   let best=1e9
   for(let z=-69;z<-51;z+=.2)for(let x=4;x<24;x+=.27){
    let y=R.elevation(x,z),score=Math.abs(y+41.47)+.034*Math.abs(x-11)+.028*Math.abs(z+59)
    if(R.survey(x,z,1)>.56&&score<best){low=[x,y,z];best=score}
   }
  }
  return function(t,movie,f,s,dt){
   E.callouts=[]
   const self=movie&&E.firstPerson&&!(i===3&&f>=.62||i===4&&f<.365)
   if(liu){
    liu.visible=false
    const {head,base,spine}=liu.userData.joints
    head.visible=!movie||!(i===15||self)
    // The scribe is seen along the line of his pen. Only the arms are in that frustum.
    for(let child of base.children)if(child!==spine)child.visible=i!==15
    for(let child of spine.children)if(child.isMesh)child.visible=i!==15
   }
   if(i<3){
    const journey=E.trailMate,total=R.track.length
    const reach=hypot(start.x-g.x,start.z-g.z)-R.radius
    if(i&&dt>0&&!movie&&!journey.aside){
     const target=S(.012,1,1-(E.distance-R.radius)/max(1,reach))
     // Only the furthest point on the route can send the friend ahead.
     // Looking back or exploring a side path never runs his stride backwards.
     journey.furthest=max(journey.furthest,target)
     const gap=(journey.furthest-journey.progress)*total
     const desired=min(1.43,Math.sqrt(max(0,5.8*gap)))
     journey.speed+=Math.max(-dt*3.6,min(desired-journey.speed,dt*3.2))
     const step=min(journey.furthest,journey.progress+journey.speed*dt/total)
     const [ax,az]=R.track.at(journey.progress*total),[bx,bz]=R.track.at(step*total)
     const px=E.pos.x-ax,pz=E.pos.z-az,vx=bx-ax,vz=bz-az
     const t=(vx||vz)?min(1,max(0,(px*vx+pz*vz)/(vx*vx+vz*vz))):0
     if(hypot(px-vx*t,pz-vz*t)<R.fellow.radius+.011&&t>0)journey.speed=0
     else journey.progress=step
    }
    const u=movie?1:journey.progress
    const stroll=movie&&i===1?S(0,.591,f):0
    let [x,z]=stroll?R.outro.at(R.outro.length*stroll):R.track.at(u*total)
    const aside=!movie&&journey.aside
    if(aside){
     const m=R.fellow,dx=aside.x-m.x,dz=aside.z-m.z
     const d=hypot(dx,dz),step=min(d,dt*1.25)
     x=m.x;z=m.z;journey.speed=0
     if(d>.0001&&step>0){
      const a=x+dx*step/d,b=z+dz*step/d
      const t=max(0,min(1,((E.pos.x-x)*dx+(E.pos.z-z)*dz)/(d*step)))
      if(hypot(E.pos.x-x-(a-x)*t,E.pos.z-z-(b-z)*t)>=m.radius-.00001){
       x=a;z=b;aside.steps+=step;journey.speed=step/dt
      }
     }
    }
    if(!movie){R.fellow.x=x;R.fellow.z=z}
    const motion=movie?(i===1?S(0,.132,f)*(1-S(.468,.59,f)):0):S(0,.886,journey.speed)
    const transition=movie&&i===1?(f<.13?{clip:'walk_start',at:f/.13,weight:1-S(.01,.13,f)}:f>.477&&f<.59?{clip:'walk_stop',at:(f-.477)/.113,weight:sin(PI*(f-.477)/.113)*.56}:null):null
    friend.position.set(x,R.foot(x,z)+.002,z)
    const heading=i===0?-2.327:R.track.angle(u*total)
    const target=i===1?R.outro.angle(0):i===2?-1.966:heading
    const t0=i===1?.82:.74
    friend.rotation.y=heading+Math.atan2(sin(target-heading),cos(target-heading))*S(t0,1,u)
    if(aside)friend.rotation.y=Math.atan2(x-E.pos.x,z-E.pos.z)
    let feet=i===1?'walk_stroll_01':i===2?'walk_slow_01':'walk_neutral'
    friend.userData.update(t,motion,{stride:(u*total+(aside?.steps||0)+(R.outro?.length||0)*stroll)*PI*2/Tailor.actions[feet].travel[2],gait:feet,transition,clip:'idle_look_around_01',turn:-.052,nod:.04,floor:R.foot})
    friend.visible=true
    if(i===0&&movie)friend.visible=false
   }
   if(zone===3){
    const roll=.012*sin(t*1.26)
    ship.rotation.z=roll;ship.position.y=sin(t*1.64)*.036
    R.riverTravel(16.7*s)
    uniforms.offset.value=.15+s*.011
    row(t,f,movie)
    if(!movie)cam.position.y+=ship.position.y+cam.position.x*roll
   }
   if(cut)cut(helper,t,f)
   const sitting=perform?.(movie,f,t)
   if(friend)walkShadow(i>=3?1:0)
   for(let k of landmarks){
    if(k.actor)k.actor.getWorldPosition(k.point).y+=1.85
    if(k.dir)k.point.copy(k.dir).multiplyScalar(38).add(cam.position)
   }
   if(!movie){if(desk)desk.userData.write(E.aftermath?1:.61);return}
   switch(i){
    case 0:{
     const X=-.336,Z=6.34,y=height(X,Z)
     liu.visible=true;liu.position.set(X,y,Z);liu.rotation.y=-.256
     let draw=S(.21,.718,f),quiver=(1-.32*draw)*sin(42*t)*.0038
     const hand=[.099-.068*draw+quiver,1.216+.072*draw+sin(35*t)*.004,-.482+.233*draw]
     liu.userData.update(t,0,{clip:'idle_nervous_02',frame:.035+.119*s,bend:.046,nod:.271-.093*s,turn:.176*sin(3*f),arms:[{w:1,grip:hand,dir:[-.49,.5+draw*.46,-.6+draw*.42],normal:[-.25,.52,.85],grasp:.18+.732*draw}]})
     support()
     if(self){
      const eye=liu.userData.joints.head.localToWorld(v(0,.102,.142))
      const palm=liu.userData.contact(-1)
      const toward=palm.clone().sub(eye).normalize().add(v(-.083,.055,-.057))
      toward.lerp(v(-.21,-.073,-1),S(.364,.911,f))
      aim(eye.toArray(),toward.add(eye).toArray(),63)
      if(f>.3&&f<.606)call('惴慄',palm.x,palm.y+.098,palm.z)
      break
     }
     aim([X+2.79-.88*s,y+1.5+.145*s,Z-1.74+.92*s],[X-.49+.42*s,y+1.151+.318*s,Z-.12],43-8*s)
     if(f<.47)call('僇人',X,y+1.807,Z)
     break
    }
    case 1:{
     const x=-13.52+.52*s,z=3.27-3.266*s
     aim([x,height(x,z)+1.58+.016*sin(43*f),z],[-13.35+.91*s,5.554+4.3*S(.54,1,f),-1.81-3.62*s],57)
     if(f<.58)call('徒・同遊者',...friend.position.clone().add(v(0,1.84,0)).toArray())
     else if(f>.71)call('深林',-13.2,8.98,-7.13)
     break
    }
    case 2:{
     const close=S(.23,.566,f),wide=S(.66,1,f),{fall,spring}=R.spring
     let target=lerp([R.curve(-5.7),-.58,-5.7],fall.toArray(),close)
     target=lerp(target,[2.86,.17,-5.11],wide)
     aim([.11+.85*close-.34*wide,1.48-.965*close+.084*wide,-2.16-1.345*close-.29*wide],target,62-11*close+14*wide)
     if(f<.411)call('迴溪',R.curve(-5.7),-.58,-5.7)
     if(f>.424&&f<.674)call('幽泉',...fall.toArray())
     if(f>.673&&(!E.action||E.action.done))call('怪石',spring.x+.065,spring.y+.096,spring.z-.192)
     break
    }
    case 3:case 4:case 9:case 13:case 14:{
     const {x,y,z,sit,sleep,sip,tilt,u}=sitting
     const shot=(p,q,lens)=>aim([x+p[0],y+p[1],z+p[2]],[x+q[0],y+q[1],z+q[2]],lens)
     if(i===9&&f<.221){
      const k=S(.027,.243,f),touch=S(.006,.051,f)*(1-S(.105,.167,f))
      const px=hold.x-.398-.174*k,pz=hold.z+.71-.81*k-.32*S(.127,.224,f)
      const floor=height(px,pz)
      const hand=[hold.x-px,hold.y+.038-floor,hold.z-pz]
      const hero=liu
      hero.position.set(px,floor,pz);hero.rotation.set(0,0,0)
      hero.visible=true;hero.userData.joints.head.visible=false;E.contactSeat(0)
      hero.userData.update(t,.72,{bend:.28*touch,nod:.08+.12*touch,stride:(.783-pz+hold.z)*5.39,gait:'walk_slow_01',arms:[{w:touch,grip:hand,dir:[-.23,-.166,-1],normal:[.024,-1,.083],pole:[.91,-.26,.39],grasp:.265}]})
      const eye=hero.userData.joints.head.localToWorld(v(0,.113,.13))
      const target=hold.clone().add(v(-.067,.018,-.123)).sub(eye);target.z=min(target.z,-.15);target.normalize().lerp(v(.02,.014,-1),S(.079,.185,f))
      aim(eye.toArray(),target.add(eye).toArray(),73)
      if(f>.034&&f<.117)call('攀援',hold.x+.056,hold.y+.161,hold.z-.047)
      break
     }
     if(self){
      const eye=liu.userData.joints.head.localToWorld(v(0,.105,.129))
      const origin=eye.toArray()
      let target
      if(i===9){
       const lift=S(.747,.99,f)
       target=[x+.12-.47*S(.608,.732,f),y+.116+.65*lift,z-.904-6.4*lift]
       if(f>.43&&f<.655)call('箕踞',x+.239,y+.282,z-.721)
       if(f>.667&&f<.773)call('衽席',x-.67,y+.037,z-.782)
      }else if(i===14){
       target=[x+mix(4.46,1.83,s),y+1.52+.47*s,z-10]
      }else{
       let away=i===4?S(.35,.748,f):0
       const h=1-sit
       let facing=[x+.074,y+.227+.175*h,z-.487-.92*h]
       if(i===3){
        const cup=E.seat.cup.position.clone()
        let center=[cup.x-.105,cup.y+.182,cup.z-.121]
        facing=lerp(facing,center,S(.064,.244,u)*(1-S(.82,.957,u)))
        if(tilt>.62)call('傾壺',...E.seat.jug.localToWorld(v(.083,.286,0)).toArray())
       }
       if(i===13){
        let q=E.seat.cup.position
        facing=[q.x*.38+x*.62,q.y+.154,q.z-.163]
        if(tilt>.59)call('滿酌',...E.seat.jug.localToWorld(v(.08,.295,0)).toArray())
       }
       target=lerp(facing,[x-.19,y+2.23,z-.434],sleep)
       const yaw=liu.rotation.y
       if(i===4&&away>0){
        const lift=mix(-.352,-.078,away)
        const travel=S(.7,.793,f)
        const desk=lerp(target,[x,y+.172,z-.37],S(.35,.533,f))
        const near=v(...desk).sub(eye).normalize()
        target=near.lerp(v(-sin(yaw),lift/3.9,-cos(yaw)).normalize(),travel).add(eye).toArray()
        if(f>.436&&f<.79){
         const k=S(.436,.54,f)*(1-S(.729,.79,f))
         const wide=S(0,.5,.91-cam.aspect)
         const {cup,jug}=E.seat
         const carried=(cup.position.y>jug.position.y?cup:jug).position
         const lift=S(.443,.716,carried.y-y)
         // The eye is always in front of the collar, even when the torso
         // follows one hand downwards. A taller frame needs more clearance.
         const top=liu.userData.joints.spine.localToWorld(v(0,.57,.072))
         const close=S(.694,.739,f)
         const front=min(z-.341-.211*wide+.102*lift,top.z-.208-.164*wide)
         const inset=wide*(.555+.153*lift+max(0,.438-cam.aspect)*2.32)
         const follow=(carried.x-x)*lift
         const anchor=lerp(origin,[x+follow*.45*wide,y+1.139+inset+.05*lift+.116*close,front],k)
         aim(anchor,lerp(target,[x+follow*(.62+.12*wide),y+.185+.335*lift+.188*close,front-.421+.05*wide-.098*lift],k),83)
         break
        }
       }
      }
      if(i===3&&f<.222){
       const blade=S(.017,.077,f)*(1-S(.143,.222,f))
       const center=S(.085,.166,f)
       const swept=lerp(origin,[x+.013,y+1.329-.032*center,z-.808],blade)
       target=lerp(target,[x-.002+.117*center,y+.425,z-1.188],blade)
       target[2]=min(target[2],swept[2]-.26)
       for(let j=0;j<3;j++)origin[j]=swept[j]
       if(f>.05&&f<.174)call('披草',x+.043,y+.381,z-.94)
      }
      if((i===13||i===3)&&sip>0){
       // Keep the far rim in the lower half of the shot. The eyes rise
       // together with the actual cup, then clear it at the end of the sip.
       const rim=E.seat.cup.localToWorld(v(0,.179,-.068)).sub(eye).normalize()
       const pitch=Math.asin(rim.y)+.125+.128*sin(PI*sip)
       const yaw=Math.atan2(rim.x,-rim.z)*(.65-.39*sip)
       const sight=v(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
       const dir=v(...target).sub(eye).normalize().lerp(sight,S(.018,.352,sip))
       target=dir.add(eye).toArray()
      }
      if(i===13&&f>.73){
       // Interpolate gaze on the unit sphere. Interpolating positions from
       // a hand span to the horizon would snap the eye up in a single frame.
       const far=v(x+4.46,y+1.52,z-10).sub(eye).normalize()
       const dir=v(...target).sub(eye).normalize().lerp(far,S(.73,.905,f)).normalize()
       target=dir.add(eye).toArray()
      }
      aim(origin,target,i===9?74:i===14?62:73)
      if(sleep>.05)cam.rotateZ(.176*sleep)
      break
     }
     if(i===3&&f<.242||i===4&&f>.321){
      let h=1-sit
      if(i===3&&f>.03&&f<.157)call('披草',x+.131,y+.657,z-.844)
      shot([2.42+.49*h,1.03+.36*h,-1.51-.47*h],[-.2,.405+.482*h,-.037-.205*h],37)
     }else if(i===3&&f<.653||i===13&&f<.805){
      let close=S(.02,.29,u)*(1-S(.456,.62,u))
      shot([1.22-.63*close+.21*sip,.97+.083*close-.19*sip,-1.57+.367*close-.49*sip],[.023,.517+.021*close+.075*sip,-.21-.093*close],35-1.7*close)
      if(tilt>.66)call(i===3?'傾壺':'滿酌',...E.seat.jug.localToWorld(v(.082,.292,0)).toArray())
     }else if(i===3||i===4){
      let q=sleep
      shot([2.13-1.15*q,1.29+1.19*q,-.54+.69*q],[-.087,.453-.185*q,.092+.099*q],41+4*q)
      if(q>.01)cam.rotateZ(-.096*q)
      if(sleep>.67)call('相枕',x+.039,y+.522,z+.618)
     }else if(i===9){
      if(f<.689){
       shot([2.79-.36*s,1.26-.54*s,-1.21+.98*s],[-.021,.373+.504*(1-sit),-.297],41)
       if(f>.577)call('箕踞',x+.26,y+.327,z-.7)
      }else{
       let k=S(.761,1,f)
       shot([1.48-.95*k,1.197+.173*k,1.43-1.18*k],[.02,.064+1.07*k,-1.45-12.16*k],65)
       if(k<.073)call('衽席',x+.778,y+.041,z-.727)
      }
     }else if(i===13){
      shot([1.61,1.07,1.65],[.47,.86,-1.19],56)
     }else if(i===14){
      let k=S(.11,.748,f)
      shot([1.27*(1-k),.94+.38*k,1.82-2.831*k],[.65+2*k,.8+.191*k,-1.76-10.8*k],54+8*k)
     }
     break
    }
    case 5:{
     const reveal=S(.268,.786,f),push=S(.516,.998,f)
     const peak=R.westTop
     const up=peak.clone().add(v(1,-10.6,-.89)).toArray()
     aim([.67-2.69*s,1.49+1.16*s,-4.3-s*3.32],lerp([66,-17.31,-102],up,reveal),57-24*push)
     if(f>.629)call('西山',...peak.toArray())
     break
    }
    case 6:{
     const mount=R.westTop
     liu.visible=f<.649
     liu.position.set(-.36,.006,-2.61)
     let point=S(.342,.526,f)
     liu.userData.update(t,0,{sit:1,clip:'sit_chair_gestic_thoughtful',anchored:true,turn:.039,nod:-.126,arms:[{w:point,grip:[.117,.817,-.581],dir:[-.255,.272,-1],grasp:.832,point:true}]});support(1)
     if(f<.228){
      // Open on an exterior of the mountain terrace. Ground is visible on
      // three sides, the river below it remains a separate body of water.
      let k=S(0,.228,f)
      aim([9.4-3.87*k,5.57-.768*k,16.27-1.28*k],[.27,2.43,.362],58-7*k)
     }else if(self&&f<.649){
      const eye=liu.userData.joints.head.localToWorld(v(0,.108,.159))
      aim(eye.toArray(),[mount.x+12.53*(1-point),mount.y-26.86+15.09*point,mount.z],63-10*point)
     }else if(f<.649)aim([.906-.77*s,1.314+.29*s,-.85-1.17*s],[-.733,.845+.36*s,-3.648],51)
     else{
      const k=S(.649,.991,f)
      const target=mount.clone().add(v(6.83-6.43*k,-13.747+6.52*k,0))
      aim([-.366-1.24*k,1.411+1.695*k,-3.7-3.55*k],target.toArray(),57-30*k)
      if(!E.action||E.action.type!=='find'||E.action.done)call('西山',...mount.toArray())
     }
     break
    }
    case 7:{
     const rowing=S(.026,.193,f),land=S(.655,.944,f)
     const eye=[.356+.257*rowing-.466*land,1.592+ship.position.y-.107*rowing,-.137-.197*rowing-1.337*land]
     const gaze=[-.66-.496*rowing,.986-.334*rowing,-3.38+.433*rowing]
     aim(eye,lerp(gaze,[2.64,.51,-10.32],land),59+5*rowing-4*land)
     if(f<.382)call('僕',-.697,1.829,-2.45)
     else if(f<.646)call('過',...E.paddle.l.clone().add(v(-.104,-.064,0)).toArray())
     if(f>.693)call('湘江・瀟水',2.91,-.277,-7.41)
     break
    }
    case 8:{
     const k=S(.11,.29,f),h=S(.739,1,f)
     aim([1.154+.56*k-.83*h,1.61-.26*k+.39*h,.448-1.578*k-1.74*h],[2.88-3.2*k,.33+.53*k+1.55*h,-3.84-2.66*h],59)
     if(f>.465&&f<.708)call('茅茷',.13,height(.13,-3.85)+1.126,-3.85)
     if(f<.19)call('染溪',R.curve(-4.62),-.5,-4.62)
     else if(f<.465)call('榛莽',.039,height(.039,-4.04)+1.03,-4.04)
     break
    }
    case 10:{
     // Orbit the valley instead of cutting across the vertical above it.
     // Keep both original end frames and ease to rest at the input boundaries.
     const k=S(.01,.413,f),up=S(.413,.837,f)
     const focusX=(high[0]+low[0])*.5
     const target=[focusX,-34.2-9.2*k+4*up,-57-9*k+3*up]
     const x0=17.95-focusX,x1=-17.05-focusX
     const az=mix(Math.atan2(x0,27),Math.atan2(x1,1),up)
     const radius=mix(hypot(x0,27),hypot(x1,1),up)
     const eye=f<.413?[6.41+11.54*k,2.19+9.84*k,-7.86-31.14*k]:
      [focusX+radius*sin(az),12.03+35*up,target[2]+radius*cos(az)]
     aim(eye,target,52+11*up)
     if(f>.173&&f<.7){call('垤・如蟻堆',...high);call('穴・如蟻穴',...low)}
     if(f>.7)call('攢蹙累積',...high)
     break
    }
    case 11:{
     let k=S(0,.746,f)
     aim([-9.21+13*k,6.37+1.63*sin(s*PI),-16.68-6*s],[-19+34*k,-41+5*s+24*S(.38,1,f),-64],62)
     E.channelAim=v(R.channel(-68),-41.91,-68)
     if(f<.52){call('青・山',...high);if(!E.action||E.action.done)call('白・水',...E.channelAim.toArray())}
     break
    }
    case 12:{
     const arc=S(.036,.825,f),az=-1.26+2.38*arc
     const px=7.08-5.39*s,pz=1.91-12.28*s
     aim([px,1.68+9.29*s,pz],[px+37*sin(az),.52+16.49*s,pz-37*cos(az)],63+6*s)
     if(f>.235&&f<.56)call('顥氣',px+18*sin(az+.323),4.72+15*s,pz-18*cos(az+.323))
     break
    }
    case 15:{
     const finished=S(.888,.977,f)
     desk.userData.write(.61+.39*S(.018,.888,f))
     const k=S(.0,.722,f),brush=desk.userData.brush
     brush.position.lerp(v(.61,.644,.26),finished);brush.position.y+=.176*sin(finished*PI)
     brush.rotation.x=mix(brush.rotation.x,-1.545,finished)
     brush.rotation.z=mix(brush.rotation.z,-.35,finished)
     const grip=brush.localToWorld(v(0,.108,0))
     liu.visible=f<.968;liu.position.set(-.167+grip.x*.538,.337,-.92+.34*(grip.z+1.53))
     const retract=S(.975,1,f);grip.z+=.629*retract;grip.y+=.091*sin(retract*PI)
     const bend=.423+.037*cos(t*.77)
     const other=[-.296,.35,-.405]
     const arm={w:1,grip:grip.clone().sub(liu.position).toArray(),dir:[-.64,-.41,-.77],normal:[-.67,-.57,.79],grasp:.84*(1-retract),writing:true,pole:[.63,-.34,.88]}
     liu.userData.update(t,0,{sit:1,clip:'sit_table_breathe_01',bend,nod:.57,arms:[arm,{w:1,grip:other,dir:[.092,-.309,-.96],normal:[0,-1,.04],grasp:.08}]})
     E.penError=liu.userData.contact(-1).distanceTo(grip)
     let fade=S(.938,.988,f)
     let eye=liu.userData.joints.head.localToWorld(v(0,.108,.13))
     const follow=lerp([-.112-.084*k,1.14+.034*k,-1.264],[eye.x,eye.y,eye.z-.081],.17)
     aim(lerp(follow,[-.26,1.72,-1.443],fade),[-.057-.122*k,.647,-1.539-.047*k],64-5*fade)
     break
    }
   }
  }
 }
 return {duration,setup,cues}
})()
