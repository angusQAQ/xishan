/*
  永州 • Fitted road garments • GLB skins bound to a shared humanoid skeleton
  Models are built in metres, local +z is the mannequin's front until
  the base turn is applied. Coordinates of limbs are relative to pivots.
*/
(function(){
window.createTraveler=function(T,role='friend',fast=false){
const helper=role==='helper'
const {abs,cos,sin,exp,PI,sqrt,min,max,pow}=Math, tau=PI*2
const V=(...a)=>new T.Vector3(...a), C=c=>new T.Color(c), clamp=(x,l=0,h=1)=>min(h,max(l,x)), mix=(x,y,k)=>x+(y-x)*k
let seed=33; const rng=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
const root=new T.Group(),make=(g,x=0,y=0,z=0)=>{let m=new T.Bone();g.add(m);m.position.set(x,y,z);m.userData.chunks=[];return m}
const turn=make(root),base=make(turn,0,.934),spine=make(base),head=make(spine,0,.603,.015)
turn.rotation.y=PI;root.userData.fast=fast
root.name=role==='liu'?'柳宗元':helper?'舟中僕從':'同行友人'
const armLength=.286,foreLength=.298,fullArm=armLength+foreLength
// Contact-aware rig. All limb targets are in the actor's heading space (+Z forward).
const S=(a,b,x)=>{const v=clamp((x-a)/(b-a));return v*v*(3-2*v)}
const down=V(0,-1,0),axisY=V(0,1,0),axisX=V(1,0,0)
const q=()=>new T.Quaternion()

// The two imported skins and the boatman share performance capture, inverse
// kinematics and contact points. The visible surfaces are built independently.
const dressed=!helper
const {limbs,waist,ribs,lowerBack,skirt,bag,gourd,gear,ties,gaze,lids,drape,fitBoots,bind}=dressed?
 TravelerGLB.body({role,root,turn,base,spine,head,make,fast}):boatman()
function boatman(){
function stitchTexture(){
 let cvs=document.createElement('canvas');cvs.width=cvs.height=256
 let c=cvs.getContext('2d'),d=c.createImageData(256,256)
 let warp=Array.from({length:256},()=>rng()*6)
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  let stripe=(x%3==0?0:7)+(y%3==0?0:8)+((y>>1)^(x>>1))%2*6
  let patch=sin(tau*(x*.015625+sin(y*.02454369)))*3+sin(y*.0490874+cos(x*.0490874))*5
  let v=183+rng()*45+stripe+warp[y]+warp[x]+patch
  d.data.set([v,v,v,255],(y*256+x)*4)
 }
 c.putImageData(d,0,0)
 if(!helper){
  // Woven lozenges with linked quatrefoils on the scholar's clothing.
  c.strokeStyle='rgba(72,63,49,.073)';c.lineWidth=1.4
  for(let j=-1;j<=9;j++)for(let k=-1;k<=9;k++){
   c.save();c.translate(32*k+(j%2)*16,32*j);c.rotate(PI/4)
   c.beginPath();c.rect(-10,-10,20,20);c.stroke()
   for(let a=0;a<4;a++){
    c.rotate(PI*.5);c.beginPath();c.ellipse(6,0,4,2.8,0,0,tau);c.stroke()
   }
   c.restore()
  }
 }
 for(let j=0;j<130;j++){
  c.fillStyle='rgba(40,33,18,.12)'
  c.fillRect(rng()*256,rng()*256,1,1+rng()*8)
 }
 const tex=new T.CanvasTexture(cvs);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex
}
const weave=stitchTexture(),clothing=new T.MeshStandardMaterial({map:weave,roughness:.92,vertexColors:true,side:T.DoubleSide}), skinMat=new T.MeshStandardMaterial({roughness:.74,vertexColors:true,side:T.DoubleSide}),brassMat=new T.MeshStandardMaterial({metalness:.24,roughness:.48,vertexColors:true,side:T.DoubleSide})
const textile=Tailor.material(role)
const hide=new T.MeshStandardMaterial({map:Tailor.tex.leather,normalMap:Tailor.tex.leatherN,normalScale:new T.Vector2(.65,.65),vertexColors:true,roughness:.66,side:T.DoubleSide})
const damask=role==='liu'
let lids
function append(g,geo,tone,mat=clothing){
 const ps=geo.attributes.position,co=[]
 if(!geo.attributes.color) {
  let c=C(tone)
  for(let j=0;j<ps.count;j++)co.push(c.r,c.g,c.b)
  geo.setAttribute('color',new T.Float32BufferAttribute(co,3))
 }
 g.userData.chunks.push([mat,geo]); return geo
}
function bake(g){
 for(let mat of [clothing,skinMat,brassMat,textile,hide]){
  const pos=[],norm=[],col=[],uv=[],idx=[]
  for(let [m,geo] of g.userData.chunks)if(mat===m){
   const a=geo.attributes,n0=pos.length/3
   if(geo.index)for(let i of geo.index.array)idx.push(i+n0)
   else for(let i=0;i<a.position.count;i++)idx.push(i+n0)
   for(let v of a.position.array)pos.push(v)
   for(let v of a.normal.array)norm.push(v)
   for(let v of a.color.array)col.push(v)
   if(a.uv)for(let v of a.uv.array)uv.push(v)
   else for(let i=0;i<a.position.count;i++)uv.push(0,0)
   geo.dispose()
  }
  if(pos.length){
   let geo=new T.BufferGeometry()
   for(let [key,a,n] of [['position',pos,3],['normal',norm,3],['color',col,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(a,n))
   geo.setIndex(idx)
   let mesh=new T.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;g.add(mesh)
  }
 }
 delete g.userData.chunks
}
function ball(g,tone,x,y,z,a,b,c,rz=0,rx=0,m=clothing){
 let geo=new T.SphereGeometry(1,fast?(a<.025?6:11):a<.025?9:16,fast?(a<.025?4:7):a<.025?7:12)
 geo.scale(a,b,c);geo.rotateZ(rz);geo.rotateX(rx);geo.translate(x,y,z)
 return append(g,geo,tone,m)
}
function line(g,tone,r,points,m=clothing,k=12,d=6){
 if(fast){k=Math.max(3,Math.round(k*.62));d=Math.max(3,Math.round(d*.63))}
 const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
 return append(g,new T.TubeGeometry(path,k,r,d,false),tone,m)
}
// Closed sections with separate longitudinal and circumferential coordinates.
// Fold shading follows curvature, with occlusion in pleat troughs.
function loft(g,tone,layers,fn,n=48,m=clothing,tiling=4){
 if(fast&&n!==112)n=Math.ceil(n*.667)
 const arr=[],colors=[],uvs=[],idx=[]
 if(tone===cloth)m=textile
 if(tone===leather||tone===boots)m=hide
 for(let j=0;j<layers.length;j++){
  const [y,w,d,x=0,z=0]=layers[j]
  for(let i=0;i<=n;i++){
   const a=PI+tau*i/n,t=j/(layers.length-1)
   let [xx,yy,zz,shade=1,tint=tone]=fn?fn(a,y,w,d,t,j):[w*sin(a),y,d*cos(a)]
   let co=C(tint).multiplyScalar(shade)
   arr.push(x+xx,yy,z+zz);colors.push(co.r,co.g,co.b);uvs.push(i/n*tiling,yy*3.6)
   let s=(n+1)*j+i
   if(i<n&&j>0)idx.push(s-n-1,s-n,s,s,s-n,s+1)
  }
 }
 let geo=new T.BufferGeometry();geo.setIndex(idx)
 geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.computeVertexNormals()
 let norm=geo.attributes.normal
 for(let j=0;j<layers.length;j++){
  let k=j*(n+1),v=V().fromBufferAttribute(norm,k).add(V().fromBufferAttribute(norm,k+n)).normalize()
  norm.setXYZ(k,v.x,v.y,v.z);norm.setXYZ(k+n,v.x,v.y,v.z)
 }
 return append(g,geo,tone,m)
}
function sample(rows,steps){
 if(fast)steps=Math.max(2,Math.ceil(steps*.62))
 const r=[]
 for(let j=0;j<rows.length-1;j++)for(let k=0;k<steps;k++)r.push(rows[j].map((v,i)=>mix(v,rows[j+1][i],k/steps)))
 r.push(rows[rows.length-1]);return r
}
const cloth=role==='liu'?0xeeecde:helper?0xb78a5b:0x47777b,edge=helper?0x664329:0x213c42,trim=helper?0xb99466:0x8b9380,under=helper?0x807563:0xcac5a8,linen=0xba9b6f,boots=0x291d18,leather=0x462d25,thread=0xa57241,metal=0xc59a5e,skin=helper?0x9c694d:damask?0xc4916d:0xb78765,hair=0x201713,ink=helper?0x372f29:0x151a1c
// The boatman retains a separate Rocketbox face, brow band and pack.
const ties=[]
let gaze=null
{
 lids=Tailor.attach(head,role,0)
 ball(head,hair,0,.089,-.03,.079,.103,.081)
 loft(head,hair,[[.004,.053,.025,0,-.053],[.027,.074,.037,0,-.049],[.071,.078,.056,0,-.047],[.117,.082,.059,0,-.047]],(a,y,w,d,t)=>[w*sin(a),y+.004*sin(9*a)*(1-t),d*cos(a),.68+.12*cos(37*a+y*63)],80)
 for(let j=0;j<(fast?21:48);j++){
  let x=(rng()-.5)*.126
  let z=-.099+.031*(x/.067)**2
  line(head,j%4?hair:0x412e21,.00086,[[x,.08,z],[x,.04,z+.005],[x*.89,.011,z+.019],[x*.81,-.002-rng()*.009,z+.026]],skinMat,5,4)
 }
// Soft futou with wrapped brow band, a gathered crown and paired trailing ties.
loft(head,ink,[[.131,.082,.089,0,-.012],[.146,.09,.101,0,-.01],[.169,.09,.104,0,-.01],[.189,.081,.093,0,-.011],[.2,.067,.077,0,-.016],[.222,.054,.057,0,-.033],[.231,.041,.041,0,-.038],[.233,.002,.002,0,-.04]],(a,y,w,d,t)=>{
 const v=sin(11*a+y*32)*.003+cos(27*a-y*45)*.0018
 return [(w+v)*sin(a),y+.009*cos(a)*(1-t)+v,(d+v)*cos(a),.84+v*51]
},72)
loft(head,ink,sample([[.124,.082,.095,0,-.009],[.129,.088,.099,0,-.01],[.137,.089,.101,0,-.011],[.157,.091,.105,0,-.011]],4),(a,y,w,d,t)=>{
 let v=sin(578*y+5*sin(a))*.00095
 return [(w+v)*sin(a),y+cos(a)*.016+sin(a)*t*.008,(d+v)*cos(a),.85+v*140]
})
ball(head,ink,0,.127,-.113,.038,.027,.029)
for(let s of [-1,1]){
 let tie=make(head,s*.016,.126,-.125)
 ties.push(tie)
 loft(tie,ink,sample([[-.279,.014,.002,s*.103,-.059],[-.181,.019,.003,s*.079,-.052],[-.088,.017,.002,s*.041,-.014],[.001,.012,.003,0,0]],7),(a,y,w,d,t)=>[w*sin(a),y+sin(a)*.006,d*cos(a)+.009*sin(27*y)+.005*sin(a),.85+.2*cos(a*4)],14)
}
}
{
// The layered robe is cut separately from the moving lower panels.
// Blend the sternomastoid into the open collar. The inside front of the collar
// is a physical insert so the neck cannot show through the crossed silk panels.
loft(spine,skin,[[.448,.052,.046,0,.002],[.505,.056,.047,0,.008],[.54,.054,.049,0,.006],[.578,.054,.05,0,.008],[.61,.057,.052,0,.006],[.641,.053,.05,0,.003]],(a,y,w,d,t)=>{
 let tendon=.0025*exp(-(((abs(sin(a))-.52-.25*t)/.24)**2))
 return [(w+tendon)*sin(a),y,(d+tendon)*cos(a),.63+.25*sin(t*PI)-.13*cos(a)*cos(a)]
},44,skinMat)
loft(spine,cloth,sample([[-.004,.157,.126,0,0],[.038,.169,.131,0,.002],[.057,.192,.133,0,.006],[.124,.181,.134,0,.005],[.238,.182,.137,0,.009],[.337,.207,.138,0,.007],[.416,.224,.118,0,.002],[.453,.195,.105,0,0],[.466,.152,.096,0,0],[.473,.095,.081,0,0],[.476,.071,.076,0,0]],6),(a,y,w,d,t)=>{
 const stress=exp(-((y-.081)**2/.0061))
 let v=.0036*sin(a*4+y*9)*(.87-.31*t)+.0026*cos(a*7-y*6)+stress*.0037*sin(35*y+4*cos(a))+.0017*sin(9*a+5*y)
 let shade=.98+v*9-.23*exp(-((y-.03)**2/.003))-.38*abs(sin(a))**8-.17*exp(-((w*sin(a)-.21+.82*y)**2/.00175))
 if(cos(a)<0)shade-=.19*exp(-((w*sin(a)-.11)**2/.013+(y-.09)**2/.021))+(helper?.18*exp(-((y-.27+.38*w*sin(a))**2/.007)):0)
 shade-=.22*clamp((y-.412)*14)
 return [(w+v)*sin(a),y+.0026*sin(a*3)*sin(t*PI)-.014*abs(sin(a))**3*clamp((y-.355)*9),(d+v)*cos(a),max(.16,shade)]
},88)
loft(spine,under,[[.422,.096,.093],[.469,.102,.094],[.498,.095,.092],[.508,.089,.086],[.511,.078,.076],[.506,.062,.059],[.477,.056,.052]],(a,y,w,d,t)=>[w*sin(a),y-.023*max(0,cos(a))**3-.003*sin(a),d*cos(a),.69+.27*sin(PI*t)])
loft(spine,edge,[[.453,.127,.106],[.462,.122,.108],[.468,.117,.109],[.478,.111,.105],[.489,.1,.099],[.498,.095,.095],[.502,.087,.086]],(a,y,w,d,t)=>[w*sin(a),y-.029*cos(a)**3-.006*sin(a),d*cos(a),.93,t<.17?trim:edge])
if(helper)line(spine,edge,.005,[[.092,.445,.124],[.119,.431,.119],[.156,.367,.112],[.159,.309,.106],[.168,.239,.086],[.172,.061,.072]])
if(helper)for(let j=0;j<3;j++)ball(spine,metal,.14+j*.008,.395-j*.033,.105-j*.006,.005,.005,.004,0,0,brassMat)

// Two overlapping silk bands follow the slope of the shoulder, with piping on both edges.
function lapel(rows,width){
 const path=new T.CatmullRomCurve3(rows.map(v=>V(...v)))
 const a=[],idx=[],co=[],uv=[]
 for(let k=0;k<=40;k++){
  let t=k/40,pt=path.getPoint(t),dir=path.getTangent(t),ax=V(dir.y,-dir.x,0).normalize()
  for(let v=0;v<=12;v++){
   let u=v/12,m=t*1.4
   let q=pt.clone().addScaledVector(ax,(u-.5)*width)
   a.push(q.x,q.y,q.z+.005*sin(u*PI)+.002*cos(u*9*PI))
   let color=C(v===1||v===11?trim:v===0||v===12?0x2e231c:edge).multiplyScalar(1.03+.13*cos(u*7*PI))
   co.push(color.r,color.g,color.b);uv.push(u,m)
   let j=k*13+v;if(k*v)idx.push(j,j-1,j-13,j-13,j-1,j-14)
  }
 }
 const geo=new T.BufferGeometry()
 for(let [key,data,n] of [['position',a,3],['color',co,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(data,n))
 geo.setIndex(idx);geo.computeVertexNormals();append(spine,geo,edge)
}
if(!helper){
 lapel([[.084,.485,.063],[.051,.438,.128],[-.005,.382,.159],[-.04,.358,.16]],.035)
 lapel([[-.081,.484,.072],[-.059,.428,.143],[-.013,.37,.168],[.079,.304,.158],[.126,.23,.14],[.15,.133,.12],[.162,.018,.075]],.047)
}
// Tapered sash and braided details.
loft(base,edge,[[-.061,.191,.155],[-.049,.195,.156],[-.022,.193,.157],[.013,.19,.159],[.037,.193,.152],[.048,.19,.146]],(a,y,w,d,t)=>[w*sin(a),y+.012*cos(2*a)+.012*sin(a),d*cos(a),.95,t===0||t===1?trim:edge])
}
const skirt=make(base),hem=helper?-.468:damask?-.721:-.693
function pleats(a,y,w,d,t){
 const side=sin(a),v=(damask?.74:1)*(1.12-.68*t)*(.0063*cos(a*5+sin(a)*.72+t)+.0035*sin(a*8-1.32*t)+.0014*cos(13*a-.9))
 let shade=.923+v*10-.15*(1-t)**6-.27*t**10-.13*abs(side)**9
 if(cos(a)<0){
  shade-=.24*exp(-((side-.59)**2/.18+(y+.06)**2/.008))
  shade-=.24*exp(-((side+.78)**2/.12+(y+.2)**2/.016))
 }
 let tint=damask?(t<.016?0x888685:t<.032?0xd7cebb:cloth):(t<.03?edge:t<.055?trim:t<.16?edge:t<.178?trim:cloth)
 if(t<.193&&t>.075)shade*=.96+.084*cos(25*a)*sin(t*42)
 shade*=.976+.03*cos(a*12+y*6)*exp(-t*7)
 return [(w+v)*side,y+.009*sin(3*a+.33)*(1-t)**2+.23*v,(d+v)*cos(a),shade,tint]
}
loft(skirt,cloth,sample(damask?[[hem,.269,.196,0,-.017],[hem*.948,.263,.19,0,-.017],[hem*.813,.246,.175,0,-.014],[hem*.61,.238,.169,0,-.008],[hem*.38,.211,.158,0,-.005],[hem*.212,.201,.152,0,-.002],[-.049,.189,.149,0,0],[.024,.16,.129,0,0]]:[[hem,.278,.219,0,-.022],[hem*.955,.274,.216,0,-.021],[hem*.74,.257,.18,0,-.021],[hem*.47,.225,.165,0,-.014],[hem*.28,.198,.16,0,-.007],[-.054,.187,.144,0,0],[.03,.155,.122,0,0]],9),pleats,112)
// Inner wrapped panel under the belt. A flat bearing area rests on the mat.
let hiddenWrap=loft(base,cloth,[[-.155,.122,.085,0,-.013],[-.152,.161,.132,0,-.015],[-.139,.18,.148,0,-.007],[-.103,.185,.153,0,-.002],[-.06,.183,.155,0,.003],[-.019,.177,.144,0,.005],[.011,.16,.129,0,0]],(a,y,w,d,t)=>[w*sin(a),y,d*cos(a),.42+.39*t-.16*Math.abs(sin(a))**4],52)
if(damask)hiddenWrap.scale(.965,1,.94)
if(!damask){
loft(base,leather,[[-.034,.193,.157],[-.026,.202,.166],[.016,.201,.165],[.026,.196,.16]],(a,y,w,d)=>[w*sin(a),y-.009*cos(a),d*cos(a)])
for(let k=0;k<18;k++){
 let a=tau*k/18
 let f=make(base);f.position.set(.202*sin(a),-.004-.009*cos(a),.166*cos(a));f.rotation.y=a
 ball(f,metal,0,0,.002,k?.018:.038,.018,.005,0,0,brassMat)
 ball(f,k?leather:0x5f743d,0,0,.004,k?.014:.03,.014,.005,0,0,brassMat)
 ball(f,metal,0,0,.009,.004,.004,.002,0,0,brassMat)
 const q=new T.Matrix4().makeRotationY(a);q.setPosition(f.position)
 for(let [m,g] of f.userData.chunks)append(base,g.applyMatrix4(q),metal,m)
 base.remove(f)
}
}
// A cloth shoulder sling, leather satchel, rolled mat and water gourd.
const gear=make(spine);gear.scale.set(.89,1.082,.88)
let bag=make(gear,.113,.075,-.146)
const gourd=make(base,-.126,-.052,-.128);gourd.scale.setScalar(.81)
if(!damask){
for(let k=-2;k<=2;k++){
 const l=.009*k
 line(gear,abs(k)==2?0x815536:leather,.0073,[[.17+l,.02,-.098],[.073+l,.167,-.148],[-.073+l,.33,-.137],[-.151+l,.44,-.098],[-.148+l,.474,-.011],[-.143+l,.442,.109],[-.068+l,.342,.149],[.026+l,.226,.154],[.157+l,.073,.09],[.177+l,.034,-.008],[.17+l,.02,-.098]],clothing,38)
}

loft(bag,leather,[[-.123,.041,.031],[-.11,.102,.054],[-.077,.117,.066],[.03,.118,.071],[.067,.112,.062],[.088,.098,.05],[.097,.026,.012]],(a,y,w,d,t)=>{
 const v=sin(a*16+y*31)*.0027
 return [(w+v)*sin(a),y,d*cos(a),.87+.14*cos(a*16+y*31)]
})
loft(bag,0x673f28,[[.004,.12,.073],[.014,.124,.076],[.068,.119,.071],[.093,.106,.064],[.101,.069,.043],[.103,.003,.003]],(a,y,w,d,t)=>[w*sin(a),y+.016*cos(2*a)*(1-t),d*cos(a)])
for(let s of [-1,1]){
 line(bag,thread,.008,[[.065*s,.09,-.05],[.065*s,.05,-.072],[.065*s,-.04,-.065],[.065*s,-.068,-.063]])
 ball(bag,metal,.065*s,-.008,-.073,.012,.014,.004,0,0,brassMat)
}
if(helper){
 const roll=make(gear,-.03,.274,-.182)
 roll.rotation.z=PI*.4
 loft(roll,linen,[[-.234,.057,.057],[-.227,.06,.06],[-.127,.054,.054],[.128,.054,.054],[.233,.06,.06]],(a,y,w,d)=>[w*sin(a),y+.002*sin(a*13),d*cos(a),.82+.14*cos(a*42)],96)
 for(let s of [-1,1]){
  ball(roll,linen,0,s*.232,0,.059,.003,.059)
  for(let r of [.016,.026,.036,.046,.055])append(roll,new T.TorusGeometry(r,.0013,5,36).rotateX(PI*.5).translate(0,s*.235,0),thread)
  loft(roll,leather,[[s*.122-.01,.057,.057],[s*.122+.01,.057,.057]])
 }
 bake(roll)
}
line(gourd,thread,.004,[[.009,.055,.044],[0,.011,0],[0,-.042,0]])
loft(gourd,0x985326,[[-.184,.005,.005],[-.182,.031,.031],[-.175,.049,.049],[-.159,.059,.059],[-.144,.062,.062],[-.123,.058,.058],[-.107,.045,.045],[-.092,.024,.024],[-.078,.02,.02],[-.061,.036,.036],[-.043,.038,.038],[-.027,.026,.026],[-.022,.011,.011],[-.007,.01,.01]],(a,y,w,d,t)=>[w*sin(a),y,d*cos(a),.78+.13*sin(a*5+y*6)],32,brassMat)
ball(gourd,boots,0,-.007,0,.013,.011,.013)
for(let y of [-.092,-.086,-.08])append(gourd,new T.TorusGeometry(.023,.0034,5,24).rotateX(PI/2).translate(0,y,0),thread)
gourd.rotation.x=.34
}
// Fit the sleeve to the imported arm profile. Cross-sections are in the bind pose.
// At the elbow the original three-dimensional weight field is sampled along the seam.
function dressArm(l){
 const {upper,fore,hand,s}=l
 const g=new T.BufferGeometry(),N=fast?23:40,p=[],index=[],co=[],uv=[],baseRows=[],field=Tailor.profile(role).sleeve
 const row=sample([[-.067,0,0],[-.059,.028,.046],[-.038,.048,.065],[.006,.065,.079],[.061,.067,.074],[.121,.062,.069],[.204,.057,.063],[.266,.055,.062],[.30,.056,.063],[.345,.054,.061],[.444,.054,.066],[.524,.059,.072]],4)
 const end=row.length
 row.push([.543,.063,.078],[.546,.064,.079],[.549,.064,.079],[.555,.064,.079],[.567,.064,.079],[.57,.063,.079],[.572,.061,.074],[.568,.051,.067],[.555,.039,.041])
 for(let k=0;k<row.length;k++){
  let [d,w,h]=row[k],n=k-end,ap=clamp((d-.11)*3.4)
  const offset=clamp((d-armLength)*(d>armLength?.896:1),-.348,.254)
  let sw=field[Math.round(offset/.005)+70].slice()
  // Secure the wrist opening to the radius and ulna. The hand turns freely inside.
  sw[2]+=sw[3];sw[3]=0
  if(d<0){sw[0]=mix(.83,sw[0],clamp(1+d/.071));sw[1]=1-sw[0];sw[2]=0}
  baseRows.push(sw)
  for(let j=0;j<=N;j++){
   const ang=PI+tau*j/N,sx=sin(ang),cz=cos(ang)
   const elbow=exp(-((d-.293)**2/.003)),wave=damask?.0017*sin(3*ang+3*d+s)+.0019*elbow*cos(d*62+ang*2.2):.0025*sin(5*ang+3*d+s)+.002*sin(3*ang-6*d)+.0028*elbow*cos(d*86+ang*2.2)
   const width=helper?.911:damask?(.964+.031*exp(-((d-.075)**2/.012))):.953
   const edgeDrop=ap*(.003*cos(2*ang)-.007*max(0,-cz))
   const shade=.945+wave*9-.23*max(0,-sx*s)**5-.107*elbow-.1*max(0,-cz)
   const c=C(damask?(n<0?cloth:n===1||n===4?0xad8e62:n===3?0x273c42:0x162830):(n===0||n===4?0xf4cd91:n<0?cloth:edge)).multiplyScalar((n>=6?.27:1)*shade)
   let i=p.length/3
   const shoulder=clamp((.098-d)/.149)
   p.push((w*width+wave)*sx-(.041+.013*clamp(-d*18))*s*shoulder*shoulder,-d+edgeDrop-.014*sx*s*shoulder,(h*width+wave)*cz-.009*ap)
   co.push(c.r,c.g,c.b);uv.push(1.24*j/N,d*3.1)
   if(j&&k)index.push(i-N-2,i-N-1,i,i-N-2,i,i-1)
  }
 }
 g.setIndex(index)
 for(let [name,array,n]of [['position',p,3],['uv',uv,2],['color',co,3]])g.setAttribute(name,new T.Float32BufferAttribute(array,n))
 g.computeVertexNormals()
 const material=textile.clone()
 material.onBeforeCompile=shader=>{
  textile.onBeforeCompile(shader)
  if(damask)shader.fragmentShader=shader.fragmentShader.replace('/*WEAVEZONE*/(0.076+0.42*smoothstep(1.19,1.87,vMapUv.y))','0.22+0.78*smoothstep(1.29,1.69,vMapUv.y)').replace('diffuseColor *= vec4(yarn.rgb','if(vMapUv.y<1.68) diffuseColor *= vec4(yarn.rgb')
 }
 material.customProgramCacheKey=()=>role+'-fitted-sleeve'
 let sleeve=Tailor.skin(upper,g,material,[spine,upper,fore,hand],j=>baseRows[Math.floor(j/(N+1))])
 sleeve.name=s<0?'右袖・肘部蒙皮':'左袖・肘部蒙皮'
 l.sleeve=sleeve
 // Suppress the concertina effect: only the hanging side falls in the gravity direction.
 const a=g.attributes.position,rest=a.array.slice(),gravity=V(),qi=new T.Quaternion()
 return function(){
  qi.copy(base.quaternion).multiply(spine.quaternion).multiply(upper.quaternion).multiply(fore.quaternion).invert()
  gravity.set(0,-1,0).applyQuaternion(qi)
  let k=(1-abs(gravity.y))*(helper?.013:damask?.014:.018)
  for(let j=0;j<a.count;j++){
   let u=rest[3*j],h=rest[3*j+1],w=rest[3*j+2]
   const sag=k*clamp((-h-.28)*4.1)*clamp(.48+6*(gravity.x*u+gravity.z*w))
   a.setXYZ(j,u+gravity.x*sag,h+gravity.y*sag,w+gravity.z*sag)
  }
  a.needsUpdate=true
 }
}

let limbs=[]
for(let s of [-1,1]){
 const leg=make(base,s*.09,-.025),shin=make(leg,0,-.408),foot=make(shin,0,-.418)
 {
 loft(leg,edge,[[-.476,.06,.06],[-.375,.069,.072],[-.09,.082,.081],[.01,.09,.098]])
 loft(shin,edge,sample([[-.418,.04,.04],[-.3,.049,.053],[-.205,.064,.068],[-.146,.073,.083],[-.098,.078,.091],[-.035,.071,.071],[.041,.073,.077]],4),(a,y,w,d)=>{
  let v=.004*sin(a*6+55*y)+.004*sin(a*3+115*y)
  return [(w+v)*sin(a),y,(d+v)*cos(a),.71+.16*v*100]
 },26)
 const shoeColor=helper?0x493124:0x24211e
 loft(shin,shoeColor,sample([[-.443,.051,.059],[-.394,.055,.065],[-.344,.06,.071],[-.229,.071,.081],[-.205,.074,.084]],4),(a,y,w,d)=>{
  let v=.003*cos(3*a+y*146)
  return [(w+v)*sin(a),y,(d+v)*cos(a),.82+v*42]
 },26)
 for(let y of [-.396,-.355,-.332,-.306,-.276,-.246,-.212])loft(shin,helper?0xa88b65:boots,[[y-.007,.069,.075],[y+.007,.069,.075]],(a,t,w,d)=>{
  let r=clamp((t+.409)*5)
  return [(.06+r*.019)*sin(a),t+.014*cos(a),(.071+r*.017)*cos(a)]
 },24)
 loft(foot,shoeColor,[[-.08,.001,.001,0,.049],[-.08,.046,.119,0,.049],[-.071,.052,.134,0,.06],[-.059,.052,.134,0,.061],[-.036,.057,.131,0,.059],[-.013,.051,.115,0,.056],[.004,.054,.071,0,.023],[.033,.048,.059,0,0]],(a,y,w,d,t)=>[w*sin(a),y+.035*max(0,cos(a))**9,d*cos(a),t<.25?.58:.9,t<.25?0x756350:shoeColor],36)
 }
 // Upper-arm pivot tucked under the fitted shoulder seam.
 const upper=make(spine,s*.184,.438,-.006),fore=make(upper,0,-armLength,0)
 loft(fore,under,[[-.304,.028,.032],[-.306,.035,.038],[-.303,.041,.044],[-.299,.042,.044],[-.269,.046,.054],[-.243,.048,.055]],(a,y,r,d,t)=>[r*sin(a),y+.002*cos(a*3),d*cos(a),.55+.4*sin(t*PI),t<.28?edge:under])
 const hand=make(fore,0,-foreLength,0)
 hand.userData.fingers=Tailor.attach(hand,role,s<0?1:2)
 for(let g of [leg,shin,foot,upper,fore,hand])bake(g)
 limbs.push({s,leg,shin,foot,upper,fore,hand})
}
for(let [g,x,y,z]of [[base,.839,1,.823],[skirt,.869,1,.823],[spine,.875,1.098,.897]]){
 for(let [mat,geometry]of g.userData.chunks){
  if(g===spine&&mat===skinMat)geometry.scale(.927,1.098,.947)
  else geometry.scale(x,y,z)
 }
}
for(let g of [base,spine,head,gear,bag,gourd,skirt,...ties])bake(g)
const waist=make(base),ribs=make(base),lowerBack=make(base)
lowerBack.name='腰薦關節'
for(const m of [...base.children].filter(m=>m.isMesh&&m.material!==textile))lowerBack.add(m)
waist.name='Bip01 Spine';ribs.name='Bip01 Spine1'
root.updateMatrixWorld(true)
for(const m of [...spine.children].filter(m=>m.isMesh&&!m.isSkinnedMesh)){
 const profile=Tailor.profile(role).shirt
 const mesh=Tailor.skin(spine,m.geometry,m.material,[lowerBack,waist,ribs,spine],(i,p)=>profile[clamp(Math.round(p.getY(i)/.005)+5,0,128)])
 mesh.name='右衽袍・胸腰蒙皮'
 m.removeFromParent()
}
for(const l of limbs)l.dress=dressArm(l)
const outer=skirt.children.find(m=>m.material===textile)
const skirtGeo=outer.geometry
const lining=outer.material=textile.clone()
lining.customProgramCacheKey=()=>role+'-lining'
lining.onBeforeCompile=s=>{
 textile.onBeforeCompile(s)
 if(damask)s.fragmentShader=s.fragmentShader.replace('/*WEAVEZONE*/(0.076+0.42*smoothstep(1.19,1.87,vMapUv.y))','1.-smoothstep(-1.85,-1.16,vMapUv.y)')
 // Continuous right lapel, piped hem and a quiet pinstripe of embroidery.
 s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    float h=clamp(1.+vMapUv.y/${(-hem*3.6).toFixed(6)},0.,1.);
    float panel=vMapUv.x-2.28-.34*h;
    float binding =1.-smoothstep(.043,.052,h);
    float glint=1.-smoothstep(.0015,.005,abs(h-.036));
    float trim=1.-smoothstep(.0018,.012,abs(panel));
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.44+vec3(.005,.008,.007),binding+trim*.69);
    diffuseColor.rgb+=vec3(.092,.058,.021)*(glint*.78+trim*.29);
    `)
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','if(!gl_FrontFacing)outgoingLight*=.164;\n#include <opaque_fragment>')
}
const clothPosition=skirtGeo.attributes.position
const original=clothPosition.array.slice()
const skirtNorm=skirtGeo.attributes.normal
const neutralNorm=skirtNorm.array.slice()
const zig=Array.from({length:113},(_,j)=>[sin(PI+tau*j/112),cos(PI+tau*j/112)])
function drape(bend,k,walking,sway,rock,p,hip){
 if(!bend&&!walking&&root.userData.poseSet&&!root.userData.clothMoved)return
 root.userData.poseSet=true
 let a=clothPosition.array
 // Project the actual thigh and shin axes into each horizontal pattern section.
 // This keeps the outer cloth over a leading knee even in the non-symmetric walk cycles.
 const hips=limbs.map(({leg,shin,foot})=>{
  const h=leg.position.clone(),q=leg.quaternion
  const a=shin.position.clone().applyQuaternion(q).add(h)
  const b=foot.position.clone().applyQuaternion(shin.quaternion).applyQuaternion(q).add(a)
  return [h,a,b]
 })
 let level=[0,0,0,0]
 for(let j=0;j<a.length;j+=3){
  let x=original[j],y=original[j+1],z=original[j+2],lower=clamp(y/hem)
  if((j/3)%113===0)for(let l=0;l<2;l++){
   const [h,knee,heel]=hips[l]
   // Smooth the cloth line across the pivot at the kneecap while still covering it.
   const above=clamp((y-h.y)/min(-.01,knee.y-h.y),0,1.33)
   const below=clamp((y-knee.y)/min(-.01,heel.y-knee.y),-.32,1.11)
   const mixKnee=S(knee.y+.117,knee.y-.145,y)
   level[2*l]=mix(mix(h.x,knee.x,above),mix(knee.x,heel.x,below),mixKnee)
   level[2*l+1]=mix(mix(h.z,knee.z,above),mix(knee.z,heel.z,below),mixKnee)
  }
  let side=zig[j/3%113][0],front=zig[j/3%113][1]
  let k0=S(-.59,.59,side)
  let axis=mix(level[1],level[3],k0)
  let moving=S(.03,.46,lower)*(1-bend)
  let mid=.5*(level[0]+level[2])
  let width=.5*(level[2]-level[0])
  let widthAtKnee=max(.086,width)+.091+.018*lower
  let xx=mix(x,mid+side*widthAtKnee+(damask?.0036:.0056)*sin(side*7+front*.73)*lower,moving)
  let zNoise=(damask?.0038:.0062)*sin(side*11+front*.86)*lower
  // A long hem bridges both shins and lags slightly behind the step.
  let release=S(.49,1,lower)
  let fullness=abs(level[3]-level[1])
  let bridge=mix(axis,(level[1]+level[3])*.5,release*.32)
  if(damask&&y>-.19)z*=1.03
  let hz=mix(z,bridge+Math.sign(front)*pow(abs(front),.68)*(.129+.016*lower+.19*release*fullness)+zNoise-.021*walking*release,moving)
  const hy=y+.011*walking*lower*sin(p*2+side*1.1)+.125*lower*abs(axis)*walking
  a[j]=xx;a[j+1]=hy;a[j+2]=hz
  if(bend>0&&lower>0){
   let [side,front]=zig[j/3%113],t=lower,lt=min(1,t/.64),st=max(0,(t-.64)/.36)*.63
   let b=S(.057,.294,t)
   let cx=mix(.09,k[0],lt)+(k[3]-k[0])*st
   let cy=k[1]*lt+(k[4]-k[1])*st,cz=k[2]*lt+(k[5]-k[2])*st
   const fw=(damask?.72:1)*(.004*sin(side*13+t*1.5)+.0037*sin(front*9-t*2.41))
   let xx=side*(cx+.095+fw)
   const top=Math.sign(front)*pow(abs(front),.44)
   let xleg=clamp(cx/(cx+.095))
   let dip=1-exp(-(((abs(side)-xleg)/.34)**2))
   let height=(.124+fw+.011*abs(side)-.031*dip*t-.019*(1-abs(side))*t)
   if(front>0)height-=exp(-((side/.38)**2))*t*.024
   if(front<0)height*=.85
   let inclination=Math.atan2(k[2],-k[1])
   let shinAngle=Math.atan2(k[5]-k[2],k[1]-k[4])
   let theta=mix(inclination,shinAngle,S(.49,.78,t))
   let yy=cy+sin(theta)*top*height+.0052*sin(side*6+front*5)*t
   let zz=cz+cos(theta)*top*height+.011*sin(5*side+t*2)
   let wrap=S(.18,.43,t)*S(.78,.57,t)
   zz+=.036*wrap*top*max(0,sin(inclination-shinAngle))
   // The short back of the robe stays against the hips.
   const seated=S(.489,.182,hip)
   const back=clamp(-front)*seated
   zz-=.132*back*S(.85,.12,t)
   // Gathered rear fabric wraps the pelvis. A seated thigh projects forward,
   // but the underside must still cover the join with the waist at both hips.
   const edge=S(.62,.95,abs(side))*S(.57,.19,t)
   yy-=edge*seated*.06;zz-=edge*seated*.047
   const nearSeat=seated*(1-S(.014,.43,t))
   zz=mix(zz,.144*front-.016+.135*t,nearSeat*(1-S(-.32,.42,front)))
   yy=mix(yy,-.148+.023*abs(side),nearSeat*(1-S(-.62,.22,front)))
   // Free ends of the cloth touch the ground instead of clipping through it.
   a[j]=mix(x,xx,b*bend)
   a[j+1]=max(.007-hip,mix(hy,yy,b*bend))
   a[j+2]=mix(hz,zz,b*bend)
  }
 }
 clothPosition.needsUpdate=true
 if(bend>0||walking||root.userData.clothMoved)skirtGeo.computeVertexNormals()
 else if(root.userData.wasSeated){skirtNorm.array.set(neutralNorm);skirtNorm.needsUpdate=true}
 root.userData.wasSeated=bend>0;root.userData.clothMoved=walking>.002||bend>0
}
// Clip the completely covered part of a boot to the underside of the moving hem.
// Work in pelvis space, so a bent shin remains inside the garment on a long step.
const hiddenCloth=[]
for(const l of limbs){
 for(const joint of [l.leg,l.shin]){
  for(let mesh of joint.children.filter(m=>m.isMesh)){
   const cut={value:new T.Vector4(0,0,0,1)}
   const m=mesh.material.clone(),src=mesh.material
   m.customProgramCacheKey=()=>'boot-'+src.uuid
   m.onBeforeCompile=sh=>{
    src.onBeforeCompile(sh)
    sh.uniforms.hemClip=cut
    sh.vertexShader='uniform vec4 hemClip;varying float underHem;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n underHem=dot(hemClip,vec4(position,1.));')
    sh.fragmentShader='varying float underHem;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if(underHem<0.) discard;')
   }
   mesh.material=m
   hiddenCloth.push({joint,l,cut})
  }
 }
}
function fitBoots(amount){
 for(let {joint,l,cut} of hiddenCloth){
  const {leg,shin}=l
  let q=leg.quaternion.clone(),pos=leg.position.clone()
  if(joint===shin){pos.add(shin.position.clone().applyQuaternion(q));q.multiply(shin.quaternion)}
  let a=V(0,-1,0).applyQuaternion(q.invert())
  cut.value.set(a.x,a.y,a.z,hem+.028-pos.y)
  if(amount>.005){
   const concealed=joint===shin?new T.Vector4(0,-1,0,helper?-.187:-.19):new T.Vector4(0,0,0,-.65)
   cut.value.lerp(concealed,S(.005,.155,amount))
  }
 }
}


 return {limbs,waist,ribs,lowerBack,skirt,bag,gourd,gear,ties,gaze,lids,drape,fitBoots}
}
const kn=L=>L.map(({leg,shin,foot,upper,fore,hand})=>[leg,shin,foot,upper,fore,hand])
const bones=[base,spine,head,...kn(limbs).flat()]
;['髖','胸','頭','右大腿','右小腿','右足','右上臂','右前臂','右手','左大腿','左小腿','左足','左上臂','左前臂','左手'].forEach((k,j)=>bones[j].name=k)
root.updateMatrixWorld(true)
root.userData.rig=new T.Skeleton([...bones,waist,ribs,lowerBack,...limbs.flatMap(l=>l.hand.userData.fingers)])
if(dressed)bind(root.userData.rig)
// With intermittent shadow refresh the shadow pass may have populated the
// renderer's skeleton cache under the next colour pass's frame number.
// At a seek the rigid cuff would move immediately, leaving the animated
// palm and sleeve in the previous pose. Sync the bone texture at draw time.
root.traverse(m=>{
 if(m.isSkinnedMesh)m.onBeforeRender=function(){this.skeleton.update()}
})
root.userData.joints={turn,base,spine,head,limbs,skirt}
root.userData.reachPoint=(s,offset=V(0,-.082,0))=>limbs[+(s>0)].hand.localToWorld(offset.clone())
// Elbow and wrist constraints, independent of the inclination of the torso.
function placeArm(l,target,pole,weight,tip,elbowHeight=0){
 const {s,upper,fore,hand}=l
 const origin=upper.position.clone().multiply(spine.scale).applyQuaternion(spine.quaternion).add(base.position)
 let delta=target.clone().sub(origin),d=clamp(delta.length(),.095,.583)
 delta.normalize()
 const u=armLength,v=foreLength,h=(u*u-v*v+d*d)/(2*d)
 const bend=pole.addScaledVector(delta,-pole.dot(delta)).normalize()
 const radius=sqrt(max(0,u*u-h*h))
 // Move the elbow around the shoulder–wrist axis when it would hit the
 // mat. This retains both segment lengths and the position of the hand.
 if(elbowHeight&&origin.y+h*delta.y+radius*bend.y<elbowHeight){
  const upPlane=axisY.clone().addScaledVector(delta,-delta.y)
  const pitch=clamp((elbowHeight-origin.y-h*delta.y)/max(.00001,radius*upPlane.length()),-1,1)
  upPlane.normalize()
  const out=new T.Vector3().crossVectors(delta,upPlane)
  if(out.dot(bend)<0)out.negate()
  bend.copy(upPlane).multiplyScalar(pitch).addScaledVector(out,sqrt(1-pitch*pitch))
 }
 const first=delta.clone().multiplyScalar(h).addScaledVector(bend,radius)
 const second=delta.clone().multiplyScalar(d).sub(first).normalize()
 let up=q().setFromUnitVectors(down,first.normalize())
 let lower=q().setFromUnitVectors(down,second)
 upper.quaternion.slerp(spine.quaternion.clone().invert().multiply(up),weight)
 fore.quaternion.slerp(up.invert().multiply(lower),weight)
 if(tip){
  let aim=tip.isQuaternion?tip:q().setFromUnitVectors(down,tip.normalize())
  hand.quaternion.slerp(lower.invert().multiply(aim),weight)
 }
}
// Foot IK holds both soles on the ground until the seated heels slide forward.
function legs(l,height,z,amount,stretch,angle){
 const {leg,shin,foot,s}=l
 const L=.408,K=.418
 const toe=stretch*1.15
 const ankle=.080*cos(toe)+.075*sin(toe)+.003
 const horizontal=max(.023,.396-z)
 const right=.038+.063*S(.14,.65,amount)
 const spread=mix(.125+.196*S(.07,.55,amount),angle,stretch)
 const reach=mix(Math.hypot(horizontal,right),.807,stretch)
 const drop=height-.025-ankle,d=clamp(Math.hypot(drop,reach),.102,L+K-.0002)
 let theta=Math.atan2(reach,drop)+Math.acos(clamp((L*L+d*d-K*K)/(2*L*d),-1,1))
 let knee=Math.acos(clamp((d*d-L*L-K*K)/(2*L*K),-1,1))
 let blend=S(0,.08,amount)
 leg.quaternion.slerp(q().setFromEuler(new T.Euler(-theta,s*spread,0,'YXZ')),blend)
 shin.quaternion.slerp(q().setFromAxisAngle(axisX,knee),blend)
 foot.quaternion.slerp(q().setFromEuler(new T.Euler(theta-knee-toe,s*.06,0,'XYZ')),blend)
 return [L*sin(theta)*sin(spread)+.09,-L*cos(theta)-.025,L*sin(theta)*cos(spread),.09+reach*sin(spread),ankle-height,reach*cos(spread)]
}
// Match a grasp to the centre of a handle between thumb and index finger.
// The pole vector controls elbow flexion while twist is resolved at the wrist.
function graspTarget(l,a){
 const {s}=l
 const local=([x,y,z])=>V(-x,y,-z)
 const inv=base.quaternion.clone().invert()
 const aim=local(a.dir).normalize().applyQuaternion(inv)
 const palm=q().setFromUnitVectors(down,aim)
 if(a.normal){
  let inward=local(a.normal).normalize().applyQuaternion(inv)
  inward.addScaledVector(aim,-inward.dot(aim)).normalize()
  let along=V(-s,0,0).applyQuaternion(palm)
  const roll=Math.atan2(aim.dot(along.clone().cross(inward)),along.dot(inward))
  palm.premultiply(q().setFromAxisAngle(aim,roll))
 }
 const offset=a.offset?V(...a.offset):a.writing?V(-s*.025,-.089,.028):V(-s*.026,-.096,.009)
 const tip=offset.applyQuaternion(palm)
 const wrist=local(a.grip).sub(base.position).applyQuaternion(inv).add(base.position).sub(tip)
 const pole=a.pole?local(a.pole).applyQuaternion(inv):V(s*.89,-.424,-.44)
 placeArm(l,wrist,pole,a.w,palm)
 l.hand.userData.touch=offset.copy(a.offset?V(...a.offset):a.writing?V(-s*.025,-.089,.028):V(-s*.026,-.096,.009))
}
root.userData.contact=s=>{
 const hand=limbs[+(s>0)].hand
 return hand.localToWorld((hand.userData.touch||V(0,-.083,0)).clone())
}
// Place both boots on the same triangle surface used by the terrain renderer.
// Samples include heel, toe and ball of foot. Preserve ankle pitch on toe-off,
// then resolve a fixed-length two bone leg against the resulting footprint.
const soles=[[-.028,-.08,-.031],[.028,-.08,-.031],[0,-.08,-.067],[0,-.08,.06],[0,-.08,.163],[.033,-.08,.112],[-.033,-.08,.112]].map(p=>V(...p))
function groundFeet(field,walk,fade){
 const yaw=root.quaternion.clone().multiply(turn.quaternion)
 const world=yaw.clone().multiply(base.quaternion)
 const toLocal=world.clone().invert(),size=root.scale.y
 const center=base.position.clone().applyQuaternion(yaw).multiplyScalar(size).add(root.position)
 const rows=limbs.map(({leg,shin,foot,s})=>{
  const a=leg.quaternion.clone(),b=a.clone().multiply(shin.quaternion)
  const ankle=leg.position.clone().add(shin.position.clone().applyQuaternion(a)).add(foot.position.clone().applyQuaternion(b))
  const footQ=world.clone().multiply(b).multiply(foot.quaternion)
  const at=ankle.applyQuaternion(world).multiplyScalar(size).add(center)
  const bottom=at.y+Math.min(...soles.map(v=>v.clone().applyQuaternion(footQ).y))*size
  const joint=leg.position.clone().applyQuaternion(world).multiplyScalar(size).add(center)
  return {leg,shin,foot,s,a,b,at,footQ,bottom,joint}
 })
 const low=Math.min(...rows.map(o=>o.bottom))
 let drop=Infinity
 for(const data of rows){
  const {at,footQ,joint}=data
  const x=at.x,z=at.z,h=.093
  const lift=max(0,data.bottom-low)*S(0,.53,walk)
  const normal=V(field(x-h,z)-field(x+h,z),2*h,field(x,z-h)-field(x,z+h)).normalize()
  const tilt=q().setFromUnitVectors(axisY,normal)
  const a=.92-.63*S(.015,.1,lift)
  footQ.premultiply(q().slerp(tilt,a*fade))
  let height=-Infinity
  for(const v of soles){
   const a=v.clone().applyQuaternion(footQ).multiplyScalar(size)
   height=max(height,field(x+a.x,z+a.z)-a.y)
  }
  at.y=mix(at.y,height+.0013+lift,fade)
  let length=(data.shin.position.length()+data.foot.position.length()-.00055)*size
  let room=sqrt(max(.021,length*length-(at.x-joint.x)**2-(at.z-joint.z)**2))
  drop=min(drop,at.y+room-joint.y)
 }
 const adjust=clamp(drop,-.187,.025)*fade
 base.position.y+=adjust/size
 for(const {leg,shin,foot,s,a,b,at,footQ,joint} of rows){
  joint.y+=adjust
  const d=at.sub(joint).applyQuaternion(toLocal)
  const u=shin.position.length(),v=foot.position.length(),h=clamp(d.length()/size,.145,u+v-.0001)
  const along=(u*u-v*v+h*h)/(2*h)
  d.normalize()
  const pole=V(s*.116,0,1)
  pole.addScaledVector(d,-pole.dot(d)).normalize()
  let thigh=d.clone().multiplyScalar(along).addScaledVector(pole,sqrt(max(0,u*u-along*along)))
  let shinDir=d.multiplyScalar(h).sub(thigh).normalize()
  const up=q().setFromUnitVectors(down.clone().applyQuaternion(a),thigh.normalize()).multiply(a)
  const below=q().setFromUnitVectors(down.clone().applyQuaternion(b),shinDir).multiply(b)
  leg.quaternion.copy(up)
  shin.quaternion.copy(up.invert().multiply(below))
  foot.quaternion.copy(below.invert().multiply(toLocal).multiply(footQ))
 }
}


function motion(l,f,w){
 let j=l.s<0?4:12
 let dir=(a,b)=>f[b].clone().sub(f[a]).normalize()
 let thigh=q().setFromUnitVectors(down,dir(j,j+1)),calf=q().setFromUnitVectors(down,dir(j+1,j+2))
 let shoulder=q().setFromUnitVectors(down,dir(j+4,j+5)),arm=q().setFromUnitVectors(down,dir(j+5,j+6))
 l.leg.quaternion.slerp(thigh,w)
 l.shin.quaternion.slerp(thigh.invert().multiply(calf),w)
 let a=dir(j+2,j+3)
 let footQ=q().setFromEuler(new T.Euler(-Math.atan2(a.y,a.z)-.627,.09*l.s,0))
 l.foot.quaternion.slerp(calf.invert().multiply(footQ),w)
 l.upper.quaternion.slerp(spine.quaternion.clone().invert().multiply(shoulder),w)
 l.fore.quaternion.slerp(shoulder.invert().multiply(arm),w)
}
root.userData.update=(time=0,walking=0,pose={})=>{
 const a=clamp(pose.sit||0),lying=clamp(pose.recline||0),sip=clamp(pose.sip||0),reach=clamp(pose.reach||0)
 const rest=pose.relaxed?1:0
 const stretch=S(.69,1,a),r=S(.02,.99,lying),w=clamp(walking)*(1-a),p=pose.stride??(time*5.75),breath=sin(time*2.34),sway=sin(p),rock=cos(p)
 const blink=max(pose.closed||0,r,clamp(1-abs((time+.7)%4.05-2.025)*9))
 if(gaze)gaze(time,blink)
 else if(lids){lids[1].position.y=-.011*blink;lids[2].position.y=.006*blink}
 const drop=S(.012,.752,a)
 let hip=.934-.026*w*(.5-.5*cos(p*2))-.777*drop-.011*r
 let clip=pose.clip||(a>.825?(pose.relaxed?'sit_chair_idle_relaxed_01':'sit_table_breathe_01'):'idle_breathe_01')
 if(w>.01)clip=pose.gait||'walk_neutral'
 const action=Tailor.actions[clip],gait=Tailor.frame(clip,pose.frame??(w>.01?p/tau:time/action.length))
 // Blend in joint positions relative to the pelvis, before solving bones of
 // fixed length. A change of speed never changes the dimensions of the person.
 if(pose.transition){
  let {clip:name,at,weight}=pose.transition
  let trans=Tailor.frame(name,at)
  let travel=Tailor.actions[name].travel
  const offset=V(trans[0].x,0,trans[0].z)
  for(let j=0;j<gait.length;j++){
   trans[j].sub(offset);trans[j].y+=travel[1]*clamp(at)
   gait[j].lerp(trans[j],weight)
  }
 }
 if(w>.01&&pose.fast>0){
  const brisk=Tailor.frame('run_neutral',p/tau)
  for(let i=0;i<gait.length;i++)gait[i].lerp(brisk[i],pose.fast)
 }
 if(w>.01&&pose.brisk>0){
  const quick=Tailor.frame('walk_fast_01',p/tau+.47)
  for(let i=0;i<gait.length;i++)gait[i].lerp(quick[i],pose.brisk)
 }
 let push=.419*clamp(sin(a*PI*1.17))*(1-drop*.58)
 let sideShift=0
 if(a>.005&&a<.826){
  // Blend captured trunk lean and weight transfer with heel contacts during descent.
  let k=clamp(.081+.826*a),m=Tailor.sample(pose.rising?'crouch_out':'crouch_in',pose.rising?.746-.681*k:k)
  const q=S(.01,.25,a)*(1-S(.49,.826,a))
  push=mix(push,Math.atan2(m[2].z-m[0].z,m[2].y-m[0].y)*.84,q*.74)
  hip=mix(hip,m[0].y+.034,q*.18)
  sideShift=(m[0].x-m[5].x*.13)*.37*q
 }
 if(a>.086&&a<.724){
  const z=clamp((a-.086)/.638)
  const seated=Tailor.sample(pose.rising?'sit_stand_up_chair_01':'sit_down_chair_01',pose.rising?1-z:z)
  const nx=seated[2].clone().sub(seated[0])
  push=mix(push,Math.atan2(nx.z,nx.y),.26*sin(z*PI)**2)
 }
 if(stretch&&Math.abs(gait[0].y-.581)<.1){
  const sway=Math.atan2(gait[2].z-gait[0].z,gait[2].y-gait[0].y)
  push+=(sway-.072)*stretch*.24
 }
 const swayWeight=pose.still?0:1
 base.position.set((gait[0].x*(1-drop)*swayWeight+sideShift),mix(hip,.935+(gait[0].y-.895)*.94,w),pose.anchored?.362*(1-S(.06,.78,a)):0)
 base.rotation.set(0,.092*w*sway+.015*sin(time*.9)*(1-a),.023*w*rock)
 spine.rotation.set(.02+.007*breath+.062*w+push-.075*stretch-(pose.pillow?1.481:pose.solo?1.523:1.201)*r+.23*reach-.045*sip+(pose.bend||0),-.186*w*sway+.02*sin(time)+.13*reach,-.082*S(.31,.69,a)*(1-stretch)+.034*stretch+.016*r)
 spine.scale.y=1+.003*breath
 const heading=gait[2].clone().sub(gait[0])
 if(stretch&&!r&&!pose.arms){
  // The torso keeps the small independent sway and head motion from the take.
  let eye=gait[3].clone().sub(gait[2]).normalize()
  spine.rotation.z+=clamp(-heading.x,-.17,.17)*stretch*.4
  spine.rotation.y+=clamp(eye.x,-.23,.23)*stretch*.23
 }
 const tilt=Math.atan2(heading.z,heading.y)
 if(!a&&!pose.work){spine.rotation.x+=clamp(tilt,-.16,.21)*.48;spine.rotation.z-=heading.x*.42}
 lowerBack.quaternion.identity().slerp(spine.quaternion,.685*r)
 waist.quaternion.identity().slerp(spine.quaternion,.41+.49*r)
 ribs.quaternion.identity().slerp(spine.quaternion,.77+.2*r)
 head.rotation.set(-.034+.024*sin(time*.94)-.036*w+.012*sin(2*p)*w+.05*drop+.145*r+.21*reach-.22*sip+push*.25+(pose.nod||0),(-.12+.21*sin(time*.55)*cos(time*.21))*(1-r)+.11*w*sway+(pose.pillow?.31:-.356)*r-.095*sip+(pose.turn||0),.012*cos(time*.92)+.14*r)
 if(!dressed){
 bag.rotation.z=-.32+.043*sin(time*4)*w
 gourd.rotation.z=-.19-.12*w*rock
 gear.visible=gourd.visible=role!=='liu'&&!pose.unburdened
 const restingTies=S(.46,.99,r)
 ties.forEach((m,i)=>{
  m.rotation.x=mix(.1+.047*sin(time*2.24+i)+.1*w,pose.solo?-.48:pose.pillow?-.41:-.11,restingTies)
  m.rotation.z=(.09*sin(time*1.48+i*.66)+.09*sway*w)*(1-restingTies)
 })
 }
 let knee
 for(let l of limbs){
  let {s,leg,shin,foot,upper,fore,hand}=l
  const stride=w*s*sway,lift=max(0,s*rock)*w
  leg.rotation.set(-.343*stride-.235*lift,0,s*.04)
  shin.rotation.set(.57*lift+.047,0,0)
  foot.rotation.set(-leg.rotation.x-shin.rotation.x+.125*lift,.083*s,0)
  upper.rotation.set(.099+.302*stride+.016*breath,0,s*(.158+.024*sin(time*1.07+s)+.022*w))
  fore.rotation.set(-.38-.081*stride-.065*w,0,-s*.11)
  hand.rotation.set(0,0,0)
  let fingers=hand.userData.fingers
  const action=pose.arms?.[s<0?0:1]
  // Keep the supporting palm open while the other hand closes on the cup.
  const grasp=action?.grasp??max(s<0?sip:0,.11*(1-a)+.16*w)
  Tailor.poseHand(fingers,s,grasp,action?.point,action?.writing)
  if(!pose.work&&a<.29){
   motion(l,gait,(w>.01?w*.978:pose.clip?.95:.68)*(1-S(.055,.29,a)))
   if(pose.side&&w>.002){
    const amount=w*clamp(abs(pose.side))
    const sweep=.25*sin(p+.17)*Math.sign(pose.side)*s
    leg.rotation.z+=sweep*amount;leg.rotation.x*=1-.64*amount
    foot.rotation.z-=sweep*amount
   }
  }
  if(a){
   knee=legs(l,hip,base.position.z,a,stretch,.206+.284*rest-.06*r)
   const armWeight=S(0,.26,a)
   const reaching=s===-1&&pose.cup
   const handDown=s>0?S(.26,.685,a):S(.19,.64,a)
   const support=V(s*.304,s>0&&role==='friend'?.078:.054,-.126)
   let target=V(s*.31,hip-.12,base.position.z+.362).lerp(support,handDown)
   let direction=V(0,-.5,.66).lerp(V(s*.3,-.21,.76),handDown)
   if(s<0){
    let relax=stretch*(1-S(.13,.66,r))
    target.lerp(V(-.242,.321,.232),relax)
    direction.lerp(V(.3,-.21,.84),relax)
   }
   if(lying){
    // Two travellers lie at right angles. One forearm supports the other
    // sleeper's head. Reach out *before* he settles instead of sliding
    // the arm through the head. Keep the elbows above the ground.
    if(pose.pillow){
     target.lerp(s>0?V(.052,.298,-.211):V(-.282,.094,.002),r)
     direction.lerp(V(-s*.18,-.03,.71),r)
    }else{
     target.lerp(s>0?V(.581,.077,-.641):V(-.303,.099,.094),r)
     direction.lerp(s>0?V(.371,.029,-.837):V(.186,-.11,.98),r)
    }
   }
   if(reaching){
    target.lerp(V(-.39,.125,.249),reach)
    target.lerp(V(-.136,.663,.169),sip)
    direction.lerp(V(.44,-.15,.53),reach)
    direction.lerp(V(.61,.59,-.018),sip)
   }
   if(pose.solo&&lying&&s>0){
    target.lerp(V(.084,.102,-.604),r)
    direction.lerp(V(-.45,.12,-.57),r)
   }
   const pole=V(s*.89,-.38,-.54)
   if(lying){
    if(pose.pillow&&s>0)pole.lerp(V(.63,.69,.4),r)
    else if(s>0)pole.lerp(V(.53,-.91,.26),r)
    else pole.lerp(V(-.747,-.575,.33),r)
   }
   placeArm(l,target,pole,armWeight,direction,.089*S(.32,.79,r))
   if(lying&&s>0&&!pose.pillow){
    const dir=V(.371,.03,-.837).normalize()
    const palm=q().setFromUnitVectors(down,dir)
    const inward=V(-s,0,0).applyQuaternion(palm)
    const roll=Math.atan2(dir.dot(inward.clone().cross(axisY)),inward.dot(axisY))
    palm.premultiply(q().setFromAxisAngle(dir,roll))
    hand.quaternion.slerp(spine.quaternion.clone().multiply(upper.quaternion).multiply(fore.quaternion).invert().multiply(palm),S(.5,1,r))
   }
   if(s>0&&handDown>.01&&r<1){
    const floor=handDown*(1-S(0,.69,r))
    const aim=direction.clone().normalize()
    let wanted=q().setFromUnitVectors(down,aim)
    const n=V(-s,0,0).applyQuaternion(wanted),up=down.clone().addScaledVector(aim,-down.dot(aim)).normalize()
    wanted.premultiply(q().setFromAxisAngle(aim,Math.atan2(aim.dot(n.clone().cross(up)),n.dot(up))))
    hand.quaternion.slerp(spine.quaternion.clone().multiply(upper.quaternion).multiply(fore.quaternion).invert().multiply(wanted),floor)
   }
  }else if(pose.work){
   let u=pose.work
   placeArm(l,V(s*.09,1.09+.37*u,.38+.12*(1-u)),V(s*.9,-.28,-.38),1,V(-s*.29,.54,.59))
   spine.rotation.x+=.12*(1-u)
  }
  if(action&&action.w>0)graspTarget(l,action)
 }
 // Ground the stance foot at its actual sole. The other foot is free to lift.
 if(pose.floor&&a<.13&&!pose.floating){
  groundFeet(pose.floor,w,1-S(.012,.125,a))
 }else if(a<.13&&!pose.floating){
  let bottom=Infinity
  for(let {leg,shin,foot}of limbs){
   const j=leg.quaternion.clone()
   const loc=shin.position.clone().applyQuaternion(j).add(leg.position)
   j.multiply(shin.quaternion)
   loc.add(foot.position.clone().applyQuaternion(j))
   j.multiply(foot.quaternion)
   for(let q of [V(0,-.078,-.059),V(0,-.08,.08),V(0,-.047,.178)]){
    bottom=min(bottom,q.applyQuaternion(j).add(loc).applyQuaternion(base.quaternion).y+base.position.y)
   }
  }
  base.position.y+=clamp(.003-bottom,-.052,.034)*(1-S(.015,.13,a))
 }
 if(dressed){drape(a,w,r,pose);return}
 fitBoots(a)
 for(const l of limbs)l.dress(l)
 drape(S(.0,.145,a),knee,w,sway,rock,p,hip)
}
root.userData.update(0)
return root
}
})();
