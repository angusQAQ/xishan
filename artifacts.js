/* The silhouettes and ornament are original meshes and paintings. Sources:
   Cleveland Museum of Art 1951.396 (cup, at 2:1) and 2005.57 (ewer, 1:1).
   Environmental lighting and wood maps from Poly Haven (CC0).
   Character subset of Yuji Syuku by Kinuta Font Factory, OFL 1.1. */
(function(){
'use strict'
const PI=Math.PI,TAU=2*PI
let T,env,font,woodTex,normalTex
const cache=new Map()
function canvas(w,h,paint){
 const c=document.createElement('canvas'); c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
function once(id,fn){if(!cache.has(id))cache.set(id,fn());return cache.get(id)}
// Decode the RGBE scan lines of a 1K equirectangular probe into linear half floats.
function probe(bytes){
 const a=new Uint8Array(bytes),w=1024,h=512
 let cursor=new TextDecoder().decode(a.subarray(0,150)).indexOf('+X 1024\n')+8
 const raw=new Uint8Array(w*4),image=new Uint16Array(w*h*4)
 for(let y=0;y<h;y++){
  if(a[cursor]!==2||a[cursor+1]!==2)throw new Error('Invalid probe')
  cursor+=4
  for(let i=0;i<w*4;){
   const n=a[cursor++]
   if(!n)throw new Error('Truncated environment')
   if(n>128){raw.fill(a[cursor++],i,i+n-128);i+=n-128}
   else{raw.set(a.subarray(cursor,cursor+n),i);cursor+=n;i+=n}
  }
  for(let x=0;x<w;x++){
   const k=((h-1-y)*w+x)*4, mult=Math.pow(2,raw[x+3*w]-136)
   for(let j=0;j<3;j++)image[k+j]=T.DataUtils.toHalfFloat(Math.min(22,mult*raw[x+j*w]))
   image[k+3]=15360
  }
 }
 env=new T.DataTexture(image,w,h,T.RGBAFormat,T.HalfFloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.minFilter=env.magFilter=T.LinearFilter;env.needsUpdate=true
}
let ready,waiting=[],woodPrepared
// The prefiltered environment provides the GGX roughness levels used by Three.
function premapped(bytes){
 const data=new Uint8Array(bytes),w=384,h=512
 if(data.length!==w*h*4)throw Error('Incomplete reflection probe')
 const rgba=new Uint16Array(data.length)
 for(let i=0;i<data.length;i+=4){
  const k=Math.pow(2,data[i+3]-128)/255
  rgba[i]=T.DataUtils.toHalfFloat(data[i]*k)
  rgba[i+1]=T.DataUtils.toHalfFloat(data[i+1]*k)
  rgba[i+2]=T.DataUtils.toHalfFloat(data[i+2]*k)
  rgba[i+3]=15360
 }
 env=new T.DataTexture(rgba,w,h,T.RGBAFormat,T.HalfFloatType)
 env.mapping=T.CubeUVReflectionMapping;env.minFilter=env.magFilter=T.LinearFilter;env.needsUpdate=true
}
function begin(){
 const original=location.search.includes('bakeProbe=1')
 ready=fetch(original?'assets/props/forest.hdr':'assets/props/reflection.bin').then(r=>r.arrayBuffer()).then(original?probe:premapped).then(()=>{
  for(const m of waiting){m.envMap=env;m.needsUpdate=true}
  waiting=[]
 }).catch(()=>{waiting=[]})
}
function make(color,roughness=.45,metalness=.05,opt={}){
 let m=new T.MeshStandardMaterial({color,roughness,metalness,envMap:env||null,envMapIntensity:.62,...opt})
 if(!env)waiting.push(m)
 return m
}
function mesh(g,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);o.receiveShadow=o.castShadow=true;return o}
function lathe(g,p,m,n=80,x=0,y=0,z=0){
 let geo=new T.LatheGeometry(p.map(a=>new T.Vector2(a[0],a[1])),n)
 let uv=geo.attributes.uv
 for(let j=0;j<uv.count;j++){
  let v=p[j%p.length][2]
  if(v!=null)uv.setY(j,v)
 }
 return mesh(g,geo,m,x,y,z)
}
function tor(g,r,th,y,m,x=0,z=0){
 let t=mesh(g,new T.TorusGeometry(r,th,7,80),m,x,y,z)
 t.rotation.x=PI/2
 return t
}
function tube(g,p,r,m,n=9,seg=22){
 return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),seg,r,n,false),m)
}
function rounded(g,w,h,d,r,m,x,y,z){
 const b=new T.BoxGeometry(w,h,d,6,6,6),a=b.attributes.position,N=b.attributes.normal
 const dims=[w,h,d]
 for(let i=0;i<a.count;i++){
  const norm=[],xyz=[]
  for(let j=0;j<3;j++){
   const f=a.array[i*3+j]/dims[j]*6, d=dims[j]*.5-r
   norm[j]=Math.max(0,Math.abs(f)-1)*Math.sign(f)
   xyz[j]=Math.min(1,Math.max(-1,f))*d
  }
  const l=Math.hypot(...norm)
  for(let j=0;j<3;j++){norm[j]/=l;xyz[j]+=r*norm[j]}
  N.setXYZ(i,...norm);a.setXYZ(i,...xyz)
 }
 return mesh(g,b,m,x,y,z)
}
function flecks(c,w,h,number,f=1){
 for(let i=0;i<number;i++){
  c.fillStyle=i%2?'#eeeddb25':'#2111012a'
  c.fillRect(Math.random()*w,Math.random()*h,Math.random()*f*3+.5,Math.random()*f+.5)
 }
}
function scrollwork(c,x,y,scale,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
 function branch(flip) {
  c.save();c.scale(1,flip)
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(28,-15,47,-65,22,-86)
  c.bezierCurveTo(3,-103,-20,-83,-10,-67);c.bezierCurveTo(1,-50,21,-75,3,-78)
  c.bezierCurveTo(13,-60,-14,-74,-2,-83);c.bezierCurveTo(17,-98,54,-56,0,0)
  c.fill();c.stroke()
  for(let j=0;j<3;j++){
   c.save();c.translate(12+8*j,-14-j*14);c.rotate(-.66+j*.48)
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(8,0,18,-10,30,-7);c.bezierCurveTo(42,-4,35,2,29,3)
   c.bezierCurveTo(47,11,26,15,22,10);c.bezierCurveTo(26,20,13,21,8,11);c.closePath()
   c.fill();c.stroke()
   c.beginPath();c.moveTo(1,1);c.quadraticCurveTo(6,3,22,4);c.stroke()
   c.restore()
  }
  c.restore()
 }
 branch(1);branch(-1);c.restore()
}
function silverArt(){
 return canvas(2048,1024,(c,w,h)=>{
  c.fillStyle='#a39e91';c.fillRect(0,0,w,h)
  for(let j=0;j<h;j+=6)for(let i=(j%12)?0:3;i<w;i+=6){
   c.fillStyle='#635c4b';c.fillRect(i,j,4,4);c.fillStyle='#e8debe';c.fillRect(i,j,2,2)
  }
  c.fillStyle='#f3eee1';c.strokeStyle='#544c45';c.lineWidth=2.1
  for(let x=-128;x<w;x+=256){
   scrollwork(c,x,476,1.92,0)
   scrollwork(c,x+256,476,1.92,PI)
   for(let y of [148,812]){scrollwork(c,x,y,.78,0);scrollwork(c,x+128,y,.78,PI)}
   for(let i=0;i<8;i++){
    c.beginPath();c.moveTo(x+i*32,990);c.lineTo(x+(i+.5)*32,936);c.lineTo(x+(i+1)*32,990);c.closePath()
    c.fill();c.stroke()
   }
  }
  for(let y of [0,42,238,265,680,701,897,920,996]){
   c.fillStyle='#5c5345';c.fillRect(0,y,w,4);c.fillStyle='#f8f1d8';c.fillRect(0,y+5,w,7)
  }
  flecks(c,w,h,70000)
 })
}
function shade(g,w,h,x=0,y=.001,z=0,portable=false){
 const tex=once('contact',()=>canvas(128,128,c=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#140a04ee');grad.addColorStop(.4,'#170b04dd');grad.addColorStop(.53,'#120a067d')
  grad.addColorStop(.76,'#0905021f');grad.addColorStop(1,'#12090300')
  c.fillStyle=grad;c.fillRect(0,0,128,128)
 }))
 const obj=mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z)
 obj.castShadow=obj.receiveShadow=false;obj.rotation.x=-PI/2
 if(portable){
  let base=null
  obj.onBeforeRender=()=>{
   if(base==null)base=g.position.y
   obj.material.opacity=1-Math.min(1,Math.abs(g.position.y-base)*38)
  }
 }
}
function cup(g){
 const art=once('sil',silverArt)
 const relief=make(0xfff7e9,.35,.68,{map:art,bumpMap:art,bumpScale:.00014,envMapIntensity:1.72})
 const argent=make(0xe9e3d7,.24,.81,{envMapIntensity:1.16})
 const gilded=make(0xeab452,.29,.72,{envMapIntensity:1.39,side:T.DoubleSide})
 lathe(g,[[0,0],[.038,0],[.04,.001],[.0402,.003],[.039,.004],[.037,.005]],argent)
 lathe(g,[[.037,.005,.91],[.034,.007,.87],[.023,.012,.81],[.018,.016,.76],[.013,.021,.7]],relief)
 lathe(g,[[.013,.021],[.011,.024],[.0108,.029],[.0118,.031],[.0155,.033],[.0172,.035],[.0178,.0385],[.017,.042],[.015,.044],[.0102,.046],[.0097,.047],[.0097,.061],[.0101,.062],[.03,.0623],[.0305,.063]],argent)
 lathe(g,[[.0305,.063,0],[.0305,.073,.09],[.034,.074,.14],[.041,.076,.19],[.048,.079,.24],[.052,.082,.28],[.057,.087,.31],[.061,.095,.35],[.0635,.105,.41],[.065,.118,.49],[.067,.135,.61],[.068,.144,.707]],relief)
 lathe(g,[[.068,.144],[.069,.145],[.070,.147],[.069,.149],[.069,.151]],argent)
 lathe(g,[[.069,.151,.764],[.071,.169,.95],[.071,.173,.99]],relief)
 lathe(g,[[.071,.173],[.0728,.174],[.073,.179],[.0726,.18],[.0708,.18]],argent)
 for(let [r,t,y] of [[.031,.0008,.063],[.031,.0009,.073],[.0685,.0008,.143],[.072,.0007,.173]])tor(g,r,t,y,argent)
 lathe(g,[[.0708,.18],[.070,.177],[.066,.14],[.062,.105],[.056,.088],[.043,.08],[.025,.078],[0,.078]],gilded)
 let wine=make(0x6a2b0d,.095,.14,{envMapIntensity:.65,transparent:true,opacity:.88,side:T.DoubleSide})
 // In a tipped cup, the surface must stay horizontal in world space and
 // intersect the inner bowl. A disc attached to the rim would rotate with it.
 // Trace a contour from a point inside the fluid to the measured bowl profile.
 const count=72,geo=new T.BufferGeometry(),tri=[]
 const pos=new T.BufferAttribute(new Float32Array((count*2+1)*3),3).setUsage(T.DynamicDrawUsage)
 for(let k=0;k<count;k++){
  const i=k+1,j=(k+1)%count+1
  tri.push(0,i,j,i,i+count,j,j,i+count,j+count)
 }
 geo.setAttribute('position',pos);geo.setIndex(tri)
 const surface=mesh(g,geo,wine),up=new T.Vector3(),inv=new T.Quaternion()
 surface.castShadow=false;surface.frustumCulled=false
 const inner=h=>h<.078||h>.18?-1:h<.08?.025+9*(h-.078):h<.088?.043+1.625*(h-.08):h<.105?.056+.353*(h-.088):.062+.109*(h-.105)
 let last=''
 g.userData.fill=t=>{
  t=Math.min(1,Math.max(t,0))
  up.set(0,1,0).applyQuaternion(inv.copy(g.quaternion).invert())
  let sx=-up.x/up.y,sz=-up.z/up.y,rise=Math.hypot(sx,sz)
  const key=[t,sx,sz].map(x=>Math.round(x*10000)).join(',')
  if(key===last)return
  last=key
  const h=Math.min(.17935-.0708*rise,.081+.093*t-.052*rise*(1-t)**2.5)
  const r0=h>=.079?0:Math.min(.057,(.084-h)/rise)
  const x0=r0*sx/(rise||1),z0=r0*sz/(rise||1)
  let y0=h+r0*rise
  surface.visible=t>.001&&r0<=inner(y0)
  if(!surface.visible)return
  pos.setXYZ(0,x0,y0,z0)
  for(let k=0;k<count;k++){
   const dx=Math.sin(k*TAU/count),dz=Math.cos(k*TAU/count),dy=dx*sx+dz*sz
   let l=0,r=.15
   for(let n=0;n<12;n++){
    const m=(l+r)*.5,x=x0+dx*m,z=z0+dz*m,h=y0+dy*m
    if(Math.hypot(x,z)>inner(h))r=m;else l=m
   }
   const v=l*.957
   pos.setXYZ(k+1,x0+dx*v,y0+dy*v,z0+dz*v)
   pos.setXYZ(count+k+1,x0+dx*l,y0+dy*l+.00046,z0+dz*l)
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 };g.userData.fill(.86);shade(g,.162,.162,0,.001,0,true)
}
function ewerGlaze(){
 return canvas(1536,1024,(c,w,h)=>{
  let bg=c.createLinearGradient(0,0,0,h)
  for(let p of [[0,'#7e7549'],[.28,'#97925f'],[.55,'#8d8b50'],[.82,'#8e8656'],[.91,'#b08a58'],[1,'#b2956b']])bg.addColorStop(...p)
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  for(let j=0;j<20;j++){
   for(let i=0;i<13;i++){
    let x=38+j*(w/20)+Math.random()*18-9+Math.sin(.55*i+j)*8,y=75+62*i
    c.save();c.translate(x,y);c.rotate((Math.random()-.5)*.42);c.scale(.6+Math.random()*.19,1.2+Math.random()*.5)
    const r=30+Math.random()*25,pool=c.createRadialGradient(0,0,0,0,0,r)
    pool.addColorStop(0,'#3c1f13ed');pool.addColorStop(.34,'#552611f3');pool.addColorStop(.66,'#6b371cde');pool.addColorStop(.86,'#622e1570');pool.addColorStop(1,'#82462100')
    c.fillStyle=pool;c.fillRect(-r,-r,2*r,2*r);c.restore()
   }
  }
  for(let i=0;i<170;i++){c.fillStyle=i%2?'#391e0f15':'#efe6b41c';c.fillRect(0,Math.random()*h,w,.3+Math.random()*2)}
  flecks(c,w,h,85000,1.2)
 })
}
function jug(g){
 const paint=once('glaze',ewerGlaze)
 const glazed=make(0xffffff,.215,.13,{map:paint,bumpMap:paint,bumpScale:.00024})
 const celadon=make(0x85794e,.22,.08,{bumpMap:paint,bumpScale:.00007,side:T.DoubleSide})
 const umber=make(0x5d341d,.39,.08)
 lathe(g,[[0,0],[.061,0],[.064,.002],[.065,.006],[.065,.011],[.067,.014]],make(0x926946,.76))
 let body=[[.067,.014],[.075,.018],[.083,.023],[.089,.03],[.094,.041],[.096,.058],[.098,.085],[.099,.113],[.098,.136],[.096,.161],[.093,.181],[.089,.199],[.083,.216],[.076,.23],[.069,.241],[.06,.25],[.05,.255],[.042,.258]]
 lathe(g,body.map(([r,y])=>[r,y,(y-.014)/.244]),glazed,112)
 lathe(g,[[.042,.258],[.04,.26],[.0397,.275],[.04,.28],[.043,.283],[.05,.284],[.0515,.286],[.051,.29],[.049,.292],[.044,.292],[.04,.29],[.037,.285],[.036,.26],[.036,.2]],celadon)
 lathe(g,[[.036,.20],[0,.2]],make(0x1a0c05,.96))
 tor(g,.0415,.00135,.258,celadon)
 for(let dz of [-.0045,.0045]){
  tube(g,[[-.037,.271,dz],[-.05,.282,dz],[-.064,.282,dz],[-.077,.272,dz],[-.088,.245,dz],[-.093,.215,dz],[-.097,.185,dz],[-.099,.172,dz],[-.09,.166,dz]],.0051,celadon,12,32)
 }
 const lip=lathe(g,[[.018,0],[.018,.01],[.014,.034],[.013,.047],[.009,.047],[.01,.034],[.012,0]],celadon,6,.055,.235,0)
 lip.rotation.z=-.855
 const opening=lathe(g,[[.013,0],[0,0]],make(0x221408,.94),6,.066,.245,0)
 opening.rotation.z=lip.rotation.z
 for(let s of [-1,1]){
  for(let dx of [-.003,.003])tube(g,[[dx,.27,s*.037],[dx,.267,s*.049],[dx,.259,s*.056],[dx,.249,s*.063],[dx,.244,s*.057]],.0041,umber)
  const boss=mesh(g,new T.SphereGeometry(.012,18,12),celadon,0,.243,s*.064)
  boss.scale.set(1.1,.94,.65)
 }
 shade(g,.308,.308,0,.001,0,true);g.userData.spout=new T.Vector3(.09,.266,0)
}
function woven(){
 return canvas(1024,1024,(c,w,h)=>{
  c.fillStyle='#6c4525';c.fillRect(0,0,w,h)
  for(let axis=0;axis<2;axis++){
   if(axis){c.translate(w,0);c.rotate(PI/2)}
   for(let i=0;i<128;i++){
    const col='#'+['d1a15c','c38b4d','f2c37a','c9964f','ebb663','cd9d57','eaca8c'][Math.floor(Math.random()*7)]
    for(let j=-3;j<129;j++){
     if(((i+j)%4+4)%4!==(axis?(i*2+1)%4:0))continue
     let x=i*8,y=j*8
     const grad=c.createLinearGradient(x,y,x,y+21)
     grad.addColorStop(0,'#533119');grad.addColorStop(.22,col);grad.addColorStop(.56,col);grad.addColorStop(1,'#69421d')
     c.fillStyle=grad;c.fillRect(x,y,7.7,19)
     c.fillStyle='#73401947';c.fillRect(x,y,1.2,19)
     c.fillStyle='#ffecd063';c.fillRect(x+1.4,y+3,.6,9)
    }
   }
  }
  flecks(c,w,h,65000)
 })
}
function brocade(){
 return canvas(1024,96,(c,w,h)=>{
  c.fillStyle='#482622';c.fillRect(0,0,w,h)
  for(let n of [6,11,16,80,85,90]){
   c.fillStyle=n===11||n===85?'#e7b358':'#b87f37';c.fillRect(0,n,w,2)
  }
  c.strokeStyle='#c68a4b';c.lineWidth=2
  for(let j=-1;j<9;j++){
   c.beginPath();c.moveTo(j*128,48);c.lineTo(j*128+32,22);c.lineTo(j*128+64,48);c.lineTo(j*128+32,74);c.closePath();c.stroke()
   c.fillStyle='#dcab60'
   for(let a=0;a<8;a++){
    c.save();c.translate(j*128+32,48);c.rotate(a*PI/4)
    c.beginPath();c.ellipse(9,0,8,3.1,0,0,TAU);c.fill();c.restore()
   }
   c.fillRect(j*128+64,47,64,2);c.fillRect(j*128+89,42,12,12)
  }
  for(let j=0;j<h;j+=2){c.fillStyle='#1f100c40';c.fillRect(0,j,w,.85)}
  flecks(c,w,h,12000)
 })
}
function mat(g){
 const fiber=once('rush',()=>{let t=woven();t.repeat.set(3,2);return t})
 const rush=make(0xe1ceaf,.91,0,{envMapIntensity:.22,map:fiber,bumpMap:fiber,bumpScale:.0015})
 const trim=make(0xf7e2c4,.79,0,{map:once('braid',()=>{let t=brocade();t.repeat.x=3;return t})})
 const rope=make(0x865534,.77)
 const bulk=rounded(g,2.39,.018,1.58,.008,rush,0,.009,0)
 // Reproject the small corner rings using real space so that the binding pattern keeps its scale.
 let pos=bulk.geometry.attributes.position,uv=bulk.geometry.attributes.uv
 for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/2.4+.5,.5-pos.getZ(i)/1.6)
 for(let s of [-1,1]){
  rounded(g,2.4,.021,.055,.006,trim,0,.0105,s*.772)
  const edge=rounded(g,1.49,.021,.055,.006,trim,s*1.172,.0105,0);edge.rotation.y=PI/2
  tube(g,[[-1.197,.014,s*.798],[0,.014,s*.798],[1.197,.014,s*.798]],.003,rope,8,4)
  tube(g,[[s*1.198,.014,-.772],[s*1.198,.014,0],[s*1.198,.014,.772]],.003,rope,8,4)
 }
}
function scroll(g){
 let clip=0
 const columns=['始得西山宴遊記','引觴滿酌頹然就醉','不知日之入蒼然暮色','自遠而至至無所見','而猶不欲歸心凝形釋','與萬化冥合然後知吾','嚮之未始遊遊於是乎','始故為之文以志','是歲元和四年也']
 const paper=canvas(2048,1152,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,w,0)
  for(let q of [[0,'#795437'],[.045,'#be905e'],[.085,'#efd4a3'],[.5,'#f6e1b5'],[.915,'#ecd4a8'],[.955,'#cda671'],[1,'#7b573f']])grad.addColorStop(...q)
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  c.fillStyle='#933a2840';c.fillRect(0,97,w,3);c.fillRect(0,1062,w,3)
  for(let j=0;j<10;j++)c.fillRect(272+j*174,98,2,965)
  flecks(c,w,h,180000,2.15)
 })
 const page=mesh(g,new T.PlaneGeometry(1,.56),make(0xd7cbaa,.95,0,{envMapIntensity:.19,map:paper,bumpMap:paper,bumpScale:.0001}),-.068,.635,.029)
 page.rotation.x=-PI/2
 const ink=canvas(2048,1152,()=>{})
 let maxLetters=columns.reduce((n,a)=>n+a.length,0),x=-.068,z=.029
 const written=mesh(g,new T.PlaneGeometry(1,.56),new T.MeshBasicMaterial({map:ink,transparent:true,opacity:.92,depthWrite:false}),x,.636,z)
 written.rotation.x=-PI/2;written.castShadow=false
 const cx=ink.image.getContext('2d')
 const handle=make(0x4c2213,.27,.04),bronze=make(0xbd8a39,.38,.65)
 const roll=make(0xb89455,.74)
 for(let s of [-1,1]){
  const axis=lathe(g,[[0,-.34],[.02,-.34],[.022,-.333],[.021,-.316],[.014,-.311],[.014,.311],[.021,.316],[.022,.333],[.02,.34],[0,.34]],handle,32,x+s*.482,.671,z)
  axis.rotation.x=PI/2
  const scrollEnd=lathe(g,[[0,-.28],[.037,-.28],[.037,.28],[0,.28]],roll,48,x+s*.482,.671,z)
  scrollEnd.rotation.x=PI/2
  for(let t of [-1,1]){
   let end=tor(g,.0215,.0018,.671,bronze,x+s*.482,z+t*.321);end.rotation.x=0
   for(let j=0;j<4;j++){
    const line=tor(g,.0365-j*.006,.00064,.671,make(0x986536,.8),x+s*.482,z+t*.2805)
    line.rotation.x=0
   }
  }
 }
 const brush=new T.Group();g.add(brush);g.userData.brush=brush
 lathe(brush,[[0,0],[.004,.012],[.0057,.022],[.005,.034],[0,.034]],make(0x231914,.86),16)
 lathe(brush,[[0,.033],[.008,.033],[.008,.059],[.006,.06],[.006,.295],[.007,.298],[.007,.304],[0,.304]],handle,18)
 for(let y of [.038,.054,.28,.288,.301])tor(brush,y<.06?.008:.0068,.0008,y,bronze)
 const stamp=make(0x781c0e,.4)
 rounded(g,.063,.067,.063,.004,stamp,-.702,.663,-.142)
 rounded(g,.059,.002,.059,.001,bronze,-.702,.646,-.142)
 mesh(g,new T.SphereGeometry(.026,22,12),stamp,-.702,.707,-.142)
 function write(k,force){
  clip=Math.max(0,Math.min(1,k))
  const current=Math.floor(clip*maxLetters)
  let count=0,u=0,v=0
  if(brush.userData.last!==current||force){
   cx.clearRect(0,0,2048,1152);cx.textAlign='center';cx.textBaseline='middle'
   cx.fillStyle='#19160f'
   for(let col=0;col<columns.length;col++){
    cx.font=(col?100:129)+'px TangScroll, KaiTi, serif'
    for(let i=0;i<columns[col].length;i++){
     if(count>current)break
     u=1751-col*174+Math.sin(count*33)*4;v=166+i*(col?103:122)+Math.sin(count*48)*3
     if(count<current){
      cx.save();cx.translate(u,v);cx.rotate(.027*Math.sin(count*13));cx.fillText(columns[col][i],0,0);cx.restore()
     }
     count++
    }
   }
   if(current===maxLetters){
    cx.fillStyle='#b83525';cx.fillRect(148,824,70,159);cx.font='46px TangScroll, serif';cx.fillStyle='#fae7c1'
    ;[...'柳宗元'].forEach((w,i)=>cx.fillText(w,183,856+i*47))
   }
   ink.needsUpdate=true;brush.userData.last=current;brush.userData.u=u;brush.userData.v=v
  }
  u=brush.userData.u;v=brush.userData.v
  // A lifted nib returns to the top of each new vertical line in an arc.
  // Move from one character to the next continuously during the last third of a beat.
  const list=columns.flatMap((col,j)=>[...col].map((_,i)=>[1751-j*174,166+i*(j?103:122),j]))
  let a=list[Math.min(list.length-1,current)],b=list[Math.min(list.length-1,current+1)]
  let f=clip*maxLetters-current,change=a[2]!==b[2]
  let f0=Math.max(0,Math.min(1,(f-(change?.21:.69))/(change?.79:.31)))
  let travel=f0*f0*(3-2*f0),swing=Math.sin(Math.PI*travel)
  u=a[0]+(b[0]-a[0])*travel
  v=a[1]+(b[1]-a[1])*travel
  brush.position.set(x+(u/2048-.5)+.011*Math.sin(clip*1220),.637+.003*Math.abs(Math.sin(clip*576))+(change?.119:.016)*swing,z+(v/1152-.5)*.56+.011*Math.cos(clip*820))
  brush.rotation.set(.235,.12,-.47+.075*Math.sin(clip*428))
 }
 g.userData.write=write
 write(1)
 if(window.FontFace){
  font=font||new FontFace('TangScroll',"url(assets/props/scroll.ttf)").load()
  font.then(f=>{document.fonts.add(f);write(clip,true)}).catch(()=>{})
 }
}
function desk(g){
 if(!woodTex){
  const loader=new T.TextureLoader()
  woodTex=loader.load('assets/props/diff.jpg');woodTex.colorSpace=T.SRGBColorSpace;woodTex.anisotropy=8
  normalTex=loader.load('assets/props/nor_gl.jpg')
 }
 const elm=make(0xbb8059,.44,.03,{map:woodTex,normalMap:normalTex,normalScale:new T.Vector2(.75,.75)})
 const black=make(0x402116,.27,.09),gold=make(0xb68539,.33,.52),dark=make(0x311a12,.39)
 rounded(g,1.84,.068,.9,.009,elm,0,.596,0)
 rounded(g,1.81,.019,.874,.008,black,0,.557,0)
 rounded(g,1.793,.004,.87,.001,gold,0,.548,0)
 for(let i of [-1,1]){
  rounded(g,1.729,.075,.046,.007,elm,0,.51,i*.369)
  rounded(g,1.712,.016,.052,.006,dark,0,.471,i*.369)
  const apron=mesh(g,new T.PlaneGeometry(1.425,.053),make(0xd2bb90,.56,.05,{map:once('apron',()=>{const t=brocade();t.repeat.x=2;return t})}),0,.509,i*.393)
  if(i<0)apron.rotation.y=PI
  rounded(g,.049,.084,.765,.005,elm,i*.792,.511,0)
  rounded(g,.055,.058,.743,.006,elm,i*.79,.146,0)
  for(let j of [-1,1]){
   const a=i*.787,b=j*.351
   rounded(g,.087,.495,.087,.011,elm,a,.263,b)
   for(let y of [.045,.453]){
    rounded(g,.105,.043,.105,.009,black,a,y,b)
    rounded(g,.105,.006,.105,.002,gold,a,y+.009,b)
   }
   rounded(g,.124,.031,.122,.007,dark,a,.016,b)
   const bracket=tube(g,[[a,.321,b],[a-i*.017,.377,b],[a-i*.073,.432,b],[a-i*.178,.48,b]],.022,black,12,14)
  }
 }
 // Smooth slate inkstone with worn concave reservoir, ink stick, and celadon water pot.
 const slate=make(0x383a37,.55)
 const pool=lathe(g,[[0,0],[.101,0],[.107,.003],[.109,.021],[.105,.032],[.096,.034],[.09,.032],[.08,.019],[.065,.016],[0,.015]],slate,56,.647,.631,-.099)
 pool.scale.z=1.41
 const ink=lathe(g,[[.082,0],[0,0]],make(0x080907,.17,.03),48,.647,.653,-.099)
 ink.scale.z=1.41
 const cake=rounded(g,.048,.024,.165,.003,make(0x1b1714,.4),.735,.675,-.10)
 cake.rotation.y=.34
 for(let j=0;j<4;j++){const q=rounded(g,.026,.001,.002,.0004,gold,.735+j*.009,.6873,-.1+j*.026);q.rotation.y=.34}
 lathe(g,[[0,0],[.037,0],[.046,.01],[.054,.034],[.044,.061],[.032,.068],[.035,.074],[.03,.074],[.025,.068],[.039,.037],[0,.025]],make(0x8fafa5,.24,.05),44,.492,.631,-.284)
 shade(g,.42,.57,.647,.632,-.099);shade(g,.21,.21,.492,.632,-.284)
 shade(g,.159,.159,-.702,.632,-.142)
 scroll(g)
}
window.prepareRelics=three=>{
 T=three
 if(!ready)begin()
 if(!woodPrepared)woodPrepared=Promise.all(['diff','nor_gl'].map(k=>new T.TextureLoader().loadAsync('assets/props/'+k+'.jpg'))).then(([d,n])=>{
   woodTex=d;woodTex.colorSpace=T.SRGBColorSpace;woodTex.anisotropy=4;normalTex=n
 }).catch(e=>{woodPrepared=null;throw e})
 return Promise.all([ready,woodPrepared])
}
window.createRelic=function(three,kind){
 T=three
 if(!ready)begin()
 const g=new T.Group();g.name='Yongzhou_'+kind
 ;({jug,cup,mat,desk})[kind](g)
 return g
}
})()
