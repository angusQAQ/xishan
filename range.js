// Static foliage and stone groups use the same geometry and individual
// transforms for drawing and for contact. Test individual bounds, since the
// bound of an entire grove is almost always inside the viewing frustum.
function groveVisibility(scene,cam,gl){
 const T=THREE,clip=new T.Frustum(),matrix=new T.Matrix4()
 const sets=[]
 const M=new T.Matrix4(),ink=new T.Color()
 for(const group of scene.children){
  if(!group.isInstancedMesh||!group.instanceColor)continue
  const geometry=group.geometry
  if(!geometry.boundingSphere)geometry.computeBoundingSphere()
  const list=[]
  for(let j=0;j<group.count;j++){
   group.getMatrixAt(j,M);group.getColorAt(j,ink)
   const ball=geometry.boundingSphere.clone().applyMatrix4(M)
   ball.radius+=.159
   list.push({M:M.clone(),ink:ink.clone(),ball})
  }
  group.frustumCulled=false
  group.instanceMatrix.setUsage(T.DynamicDrawUsage);group.instanceColor.setUsage(T.DynamicDrawUsage)
  sets.push({group,list,seen:new Int32Array(list.length).fill(-1)})
 }
 return function(){
  clip.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  for(const {group,list,seen} of sets){
   // An out-of-frame branch can cast an on-screen shadow. Include every
   // caster on depth-map updates, then compact on normal animation frames.
   const shadow=group.castShadow&&gl.shadowMap.needsUpdate
   let n=0,dirty=false
   for(let j=0;j<list.length;j++){
    const cell=list[j]
    if(!shadow&&!clip.intersectsSphere(cell.ball))continue
    if(seen[n]!==j){
     group.setMatrixAt(n,cell.M);group.setColorAt(n,cell.ink)
     seen[n]=j;dirty=true
    }
    n++
   }
   group.visible=n>0;group.count=n
   if(dirty){group.instanceMatrix.needsUpdate=true;group.instanceColor.needsUpdate=true}
  }
 }
}

// Local geography in metres, -Z along the trail. A sky sphere supplies distant scenery.
class Expedition {
 constructor(canvas){
  this.canvas=canvas;this.cache={};this.meshes={};this.geos={};this.models={};this.field={}
  const T=THREE,probe=document.createElement('canvas').getContext('webgl2',{powerPreference:'high-performance'})
  const info=probe?.getExtension('WEBGL_debug_renderer_info')
  const unsupported=!info||/llvmpipe|swiftshader|software/i.test(probe.getParameter(info.UNMASKED_RENDERER_WEBGL))
  probe?.getExtension('WEBGL_lose_context')?.loseContext()
  const context=canvas.getContext('webgl2',{antialias:!unsupported,powerPreference:'high-performance'})
  if(!context)throw Error('WebGL 2 unavailable')
  let dbg=context.getExtension('WEBGL_debug_renderer_info')
  this.software=dbg&&/llvmpipe|swiftshader|software/i.test(context.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
  this.hardwareAA=context.getContextAttributes()?.antialias
  let gl=this.gl=new T.WebGLRenderer({canvas,context,alpha:false,antialias:false})
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false
  this.cam=new T.PerspectiveCamera(60,1,.024,1300)
  this.resize()
 }
 resize(q=this.quality||'auto'){
  this.quality=q
  let a=innerWidth/innerHeight,w=q==='max'?2600:q==='normal'?1730:q==='fast'?1050:this.software?1024:2000
  this.gl.setPixelRatio(Math.min(devicePixelRatio,1.8,w/Math.max(innerHeight,innerWidth)))
  this.gl.setSize(innerWidth,innerHeight,false)
  this.cam.aspect=a;this.cam.fov=a<1?75:58;this.cam.updateProjectionMatrix()
 }
 async load(stage){
  // A first visit requests only the current environment and time span. Later
  // stations borrow cached meshes. Missing files are retried on a new visit.
  const all=stage==null,R=all?{forest:true,peak:true,boat:true,hall:true,mountain:true}:Landscape.stage(stage)
  const jobs=this.assetJobs??=new Map()
  const once=(k,fetcher)=>{
   if(!jobs.has(k))jobs.set(k,fetcher().catch(error=>{jobs.delete(k);throw error}))
   return jobs.get(k)
  }
  const T=THREE,root='assets/east/'
  const load=new T.TextureLoader()
  this.wind??={value:0}
  this.feet??={value:new T.Vector3(1000,0,1000)}
  this.partnerFeet??={value:new T.Vector3(1000,0,1000)}
  const types=['sedge','reed','frond','autumn','leaves','copse','herb','hedge'],scans=['log','roots','bolet','twigs','knurl','limb']
  const images=all?Daylight.names.slice():Daylight.range(stage)
  if(R.forest)images.push('grove')
  if(R.boat)images.push('range')
  if(R.peak||R.hill||stage===15)images.push('range')
  if(R.peak||R.mountain)images.push('alpine')
  if(R.boat)images.push('crag','cragN','earth')
  const crags=['outcrop','escarpment','detached','bank']
  if(R.mountain)images.push('canopy',...crags.flatMap(k=>[k,k+'A']))
  if(R.forest||R.peak||R.hill){
   images.push(...types,...scans.flatMap(k=>[k,k+'N']))
   if(!R.peak)images.push('cliff','cliffN','cliffA')
   let layers=['earth','path',...(R.forest?['mud','pebbles']:[]),...(R.peak||R.hill?['cliff','crag']:[])]
   for(let k of layers)images.push(k,k+'N',k+'A',k+'H')
  }
  let count=0
  const map=async k=>{
   const t=await load.loadAsync(root+k+(types.includes(k)?'.webp':'.jpg'))
   if(!/[NAH]$/.test(k))t.colorSpace=T.SRGBColorSpace
   if(!['range','grove','waters','autumn'].includes(k)){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=this.software?1:6}
   if(crags.includes(k.replace(/A$/,'')))t.flipY=false
   if(k.startsWith('sky_')){t.wrapT=T.ClampToEdgeWrapping;t.wrapS=T.RepeatWrapping;t.anisotropy=1}
   if(/^(stone|sedge|reed|frond|leaves|copse|herb|hedge)/.test(k)||scans.includes(k.replace(/N$/,'')))t.flipY=false
   this.cache[k]=t
  }
  const shapes=(id,list,repo=this.geos)=>fetch(root+id+'.bin').then(r=>r.arrayBuffer()).then(data=>{
   let offset=0
   for(const name of list){
    let [size,count]=new Uint32Array(data,offset,2);offset+=8
    let g=new T.BufferGeometry()
    for(const k of ['position','normal','uv']){
     let n=k==='uv'?2:3
     g.setAttribute(k,new T.BufferAttribute(new Float32Array(data,offset,size*n),n));offset+=4*size*n
    }
    g.setIndex(new T.BufferAttribute(new Uint32Array(data,offset,count),1));offset+=4*count;g.computeBoundingSphere();repo[name]=g
   }
  })
  const relief=()=>fetch(root+'lingling.bin').then(r=>r.arrayBuffer()).then(buffer=>{
   if(buffer.byteLength!==4194304)throw new Error('Incomplete elevation data')
   const map=new T.DataTexture(new Uint8Array(buffer),1024,1024,T.RGBAFormat)
   map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;this.cache.lingling=map
  })
  const shrubs=['brush','bramble','hedge','herb'],survey=['slate','rock','boulder','tuft','grass','fern'],woods=['roots','log','bolet','twigs','whorl','knurl','limb','bower','bedrock','smallrock']
  const queue=images.map(k=>once(k,()=>map(k)).then(()=>{this.onProgress?.(++count/images.length)}))
  if(R.peak)queue.push(once('elevation',relief))
  if(R.mountain)queue.push(once('ridge',()=>shapes('ridge',crags,this.bigRock={})),once('ridgeLight',()=>shapes('ridgeLight',crags,this.miniRock={})))
  if(R.hall||R.boat)queue.push(once('pavilion',()=>prepareHistoric(T)))
  if(R.forest||R.peak||R.hill)queue.push(once('undergrowth',()=>shapes('shrub',shrubs)),once('underlow',()=>shapes('lowshrub',shrubs,this.field)),once('survey',()=>shapes('survey',survey)),once('woods',()=>shapes('woods',woods)),once('field',()=>shapes('field',[...survey,...woods],this.field)))
  return Promise.all(queue).then(()=>{
   if(!R.forest&&!R.peak&&!R.hill||this.meshes.slate)return
   const tex=this.cache,library={stone:River.rockMaterial(tex)}
   for(let id of Object.keys(this.geos)){
    const k=({brush:'copse',bramble:'copse',slate:'stone',rock:'stone',boulder:'stone',smallrock:'stone',bedrock:'stone',tuft:'sedge',grass:'reed',fern:'frond',bower:'leaves',whorl:'leaves'})[id]||id
    let plant=['reed','sedge','frond','leaves','copse','hedge','herb'].includes(k)
    this.meshes[id]=library[k]??=(plant?new T.MeshLambertMaterial({map:tex[k],emissive:k==='leaves'?0x150900:0x0a0a01,side:T.DoubleSide,alphaTest:k==='leaves'?.4:.48}):new T.MeshStandardMaterial({map:tex[k],normalMap:tex[k+'N']||null,normalScale:new T.Vector2(.84,-.84),roughness:.92,side:T.DoubleSide}))
    if(plant){
     this.meshes[id].customProgramCacheKey=()=>k
     this.meshes[id].onBeforeCompile=shader=>{
      shader.uniforms.wind=this.wind;shader.uniforms.walker=this.feet;shader.uniforms.partner=this.partnerFeet
      shader.vertexShader='uniform float wind; uniform vec3 walker,partner;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       #ifdef USE_INSTANCING
       vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
       float wave=sin(p.x*1.28+p.z*.93+wind*.93)*.66+sin(p.z*2.11+wind*2.24)*.32;
       transformed.x+=wave*min(.034,abs(position.y)*.17);
       vec3 nearFoot=distance(p.xz,partner.xz)<distance(p.xz,walker.xz)?partner:walker;
       vec2 rel=p.xz-nearFoot.xz;
       float strength=(1.-smoothstep(.07,.57,length(rel)))*smoothstep(.006,.155,position.y);
       vec2 offset=rel/max(.041,length(rel))*.247;
       float fall=clamp(.91*(p.y-nearFoot.y),.0,.374);
       transformed+=inverse(mat3(instanceMatrix))*vec3(offset.x,-fall,offset.y)*strength;
       #endif`)
      if(k==='leaves')shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=vec3(diffuseColor.g*1.87+diffuseColor.r*.28,diffuseColor.g*.87,diffuseColor.b*.69);')
     }
    }
   }
  })
 }
 build(index){
  this.dispose?.()
  const T=THREE,V=T.Vector3, {sin,cos,max,min,abs,pow,PI}=Math,i=this.index=index
  const R=this.region=Landscape.stage(i),{zone,forest,hall,boat,peak}=R
  let seed=2352+zone*21931
  function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  const rand=(a,b)=>a+(b-a)*rnd(),clamp=(v,l,h)=>max(l,min(v,h)),ease=u=>u*u*(3-2*u)
  const tex=this.cache,cam=this.cam,scene=this.scene=new T.Scene(),gl=this.gl
  cam.fov=cam.aspect<1?76:59;cam.updateProjectionMatrix()
  for(let name of Daylight.names)if(this.cache[name]&&!Daylight.range(i).includes(name))this.cache[name].dispose()
  const photo=forest?'grove':'range',low=this.low=this.quality==='fast'||this.software&&this.quality==='auto'
  this.seat=null;this.water=null;this.pos=R.pos;this.goal=R.goal;this.ground=R.height
  this.mode='explore';this.elapsed=0;this.walkT=0;this.movement=0;this.guided=false;this.progress=0
  this.aftermath=false;this.preheated=null;this.path=null;this.trailMate={progress:0,speed:0,furthest:0}
  this.action=null;this.packed=false;this.channelAim=null
  let toDispose=[],borrowed=[],batches={},time=this.wind,sunset={value:0}
  const own=o=>(toDispose.push(o),o)
  const put=(o,x,y,z,p=scene)=>{o.position.set(x,y,z);p.add(o);return o}
  const mesh=(g,m,x=0,y=0,z=0,parent=scene)=>{let o=new T.Mesh(own(g),own(m));o.receiveShadow=o.castShadow=true;return put(o,x,y,z,parent)}
  const pool=(kind,x,y,z)=>{
   if(this.models[kind]?.userData.fast!=null&&this.models[kind].userData.fast!==low){
    this.models[kind+'_'+(!low)]=this.models[kind];this.models[kind]=this.models[kind+'_'+low]
   }
   let o=this.models[kind]??=(['friend','helper','liu','player'].includes(kind)?createTraveler(T,kind==='player'?'liu':kind,low):['boat','pavilion'].includes(kind)?createHistoric(T,kind):createRelic(T,kind))
   o.scale.setScalar(1);o.rotation.set(0,0,0);o.visible=true;borrowed.push(o);return put(o,x,y,z)
  }
  const stamp=(id,x,y,z,size,ry=0,col=0xffffff,rx=0,rz=0)=>{
   const o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');if(typeof size==='number')o.scale.setScalar(size);else o.scale.set(...size)
   o.updateMatrix();(batches[id]??=[]).push([o.matrix,new T.Color(col)])
  }
  let hemi=new T.HemisphereLight(forest?0xd4edff:0xf2f2f9,0xc5a585,forest?1.49:1.85),key=new T.DirectionalLight(0xffd69a,forest?3.15:2.95)
  key.position.set(forest?6.3:11,forest?15:8,-13)
  key.castShadow=true;let res=low?768:this.quality==='max'?4096:2048
  key.shadow.mapSize.set(res,res);key.shadow.bias=-.00025;key.shadow.normalBias=.012
  Object.assign(key.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.1,far:48})
  scene.add(hemi,key)
  scene.fog=new T.FogExp2(forest?0xa8a192:0xdfbea4,forest?.042:.0073)
  const uniforms={vista:{value:tex[photo]},offset:{value:forest?-.044:i===6?-.05:i===7?.15:0},t:time,dusk:sunset}
  const sunCycle=Daylight.setup({E:this,i,scene,key,hemi,tex,peak:peak||R.hill||boat,forest,boat,uniforms})
  const skyfn=sunCycle.skyfn
  const endShader='\n#include <colorspace_fragment>\n}'
  let sky=mesh(new T.SphereGeometry(760,48,30),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:skyfn+' varying vec3 ray;void main(){gl_FragColor=vec4(env(normalize(ray)),1.);'+endShader}))
  sky.castShadow=false;sky.renderOrder=3;sky.layers.enable(2)
  const before=[]
  const o={region:R,solids:[],thickets:[],tex,mesh,put,scene,own,pool,stamp,gl,cam,low,skyfn,uniforms,rnd,rand,before,key,hemi,E:this}
  const marker=this.marker=Landscape.build(o)
  const perform=Staging.setup(o)
  this.routeMemo=null
  const walk=R.walk=Footpaths.make(R,this)
  for(let [id,geo,mtx] of o.solids)walk.raster(id,geo,mtx)
  for(let bush of o.thickets)walk.patch(...bush)
  const composed=makeOptics(o)
  const player=this.body=pool('player',0,0,0)
  player.userData.joints.head.visible=false
  player.visible=false
  for(let id in batches){
   const all=batches[id],geo=(low?this.field:this.geos)[id],material=this.meshes[id]
   if(id==='roots'){
    for(let [mtx,color] of all){
     let root=own(geo.clone()).applyMatrix4(mtx)
     let p=root.attributes.position
     for(let j=0;j<p.count;j++)p.setY(j,p.getY(j)-mtx.elements[13]+R.height(p.getX(j),p.getZ(j))-.071)
     root.computeVertexNormals();walk.raster('roots',root)
     const obj=new T.Mesh(root,material);obj.castShadow=obj.receiveShadow=true;scene.add(obj)
    }
    continue
   }
   for(const [m] of all)walk.batch(id,geo,m)
   const cells={}
   for(let pair of all){
    const e=pair[0].elements,bin=low||all.length<10?'one':Math.floor(e[12]/10)+'|'+Math.floor(e[14]/10)
    ;(cells[bin]??=[]).push(pair)
   }
   for(let list of Object.values(cells)){
    let obj=own(new T.InstancedMesh(geo,material,list.length))
    list.forEach(([m,c],k)=>{obj.setMatrixAt(k,m);obj.setColorAt(k,c)})
    obj.receiveShadow=true;obj.castShadow=!['tuft','grass','fern','bedrock','herb','hedge'].includes(id)
    scene.add(obj)
   }
  }
  if(low)before.push(groveVisibility(scene,cam,gl))
  walk.finish()
  if(i<3){
   const a=[[-2.47,9.54],[-2.94,5.14],[-13.26,-2.56]][i]
   const b=[[-2.47,9.54],[-13.26,.24],[-.68,-4.82]][i]
   R.track=walk.track(...a,...b)
   if(i===1)R.outro=walk.track(...R.track.at(R.track.length),-13.26,-2.56)
   const [x,z]=R.track.at(0)
   R.fellow={x,z,radius:.641}
  }
  walk.place(this.pos)
  this.trail=[[this.pos.x,this.pos.z]];this.lookUntil=0;this.routeMemo=null
  const sparks=new T.BufferGeometry(),dust=[]
  for(let j=0;j<134;j++)dust.push(rand(-12,12),rand(-2,7),rand(-17,16))
  sparks.setAttribute('position',new T.Float32BufferAttribute(dust,3))
  const motes=new T.Points(own(sparks),own(new T.PointsMaterial({size:.009,color:0xffdd93,transparent:true,opacity:.26,depthWrite:false,blending:T.AdditiveBlending})));scene.add(motes)
  this.dispose=()=>{for(let o of borrowed)o.removeFromParent();for(let k of new Set(toDispose))k.dispose();key.shadow.dispose();scene.clear()}
  gl.shadowMap.needsUpdate=true
  const shadowStrength=key.intensity,hStrength=hemi.intensity,original=new T.Color(scene.fog.color)
  this.blocked=0
  let lastUpdate=-5,lastFootHeight=null,fastPace=0,movingTime=0,wasMoving=false,stoppingTime=9,stoppedFast=false,pressing=0
  this.render=(dt,controls={})=>{
   let p=this.pos,movie=this.mode==='film',g=R.goal
   this.elapsed+=dt;time.value=this.elapsed
   let t=time.value
   if(!movie){
    let {fore=0,side=0,turn=0,look=0,run=false}=controls
    p.yaw+=turn*dt*1.63;p.pitch=clamp(p.pitch+look*dt,-1.525,1.526)
    if(fore||side){this.guided=false;this.path=null}
    const prevX=p.x,prevZ=p.z
    if(dt===0)walk.place(p)
    const grass=walk.grassy(p.x,p.z)
    const speed=(boat?1.57:hall&&p.z<5?2.15:run?4.51:2.47)*(grass?.865:1)
    if(this.guided){
     if(this.path.length&&!walk.clear(p.x,p.z,...this.path[0]))this.replan(true)
     else if(!this.path.length&&t>=this.retryAt)this.replan(true)
     if(this.path.length){
      const [ax,az]=this.path[0],yaw=Math.atan2(p.x-ax,p.z-az)
      if(turn||look)this.lookUntil=t+1.3
      if(t>=this.lookUntil){
       p.pitch+=(-.205-p.pitch)*min(1,dt*5.7)
       p.yaw+=Math.atan2(sin(yaw-p.yaw),cos(yaw-p.yaw))*min(1,dt*8.6)
      }
      let left=speed*dt
      while(left>.0001&&this.path.length){
       const [u,v]=this.path[0],d=Math.hypot(p.x-u,p.z-v)
       if(d<.001){this.path.shift();continue}
       const t=min(1,left/d)
       walk.move(p,(u-p.x)*t,(v-p.z)*t)
       left-=d*t
       if(Math.hypot(p.x-u,p.z-v)<.002)this.path.shift()
       else break
      }
      // A sliding contact may keep moving the feet without advancing.
      if(!walk.inRing(p.x,p.z)){
       const watch=this.watch
       if(Math.hypot(p.x-watch.x,p.z-watch.z)>.24){
        this.watch={x:p.x,z:p.z,time:t}
        if(!this.path.includes(this.escapeEnd))this.escaping=false
       }else if(t-watch.time>.55)this.replan(true)
       if(!this.path.length&&t>=this.retryAt)this.replan(true)
      }
     }
    }else if(fore||side){
     const ds=speed*dt/max(1,Math.hypot(fore,side))
     walk.move(p,(cos(p.yaw)*side-sin(p.yaw)*fore)*ds,-(sin(p.yaw)*side+cos(p.yaw)*fore)*ds)
    }
    const walkLen=Math.hypot(p.x-prevX,p.z-prevZ)
    // Store the actual approach, including tight bends, for walking back out.
    if(walkLen>.0001){
     const a=this.trail.at(-1)
     if(Math.hypot(p.x-a[0],p.z-a[1])>.17||!walk.clear(...a,p.x,p.z,false)){
      this.trail.push([prevX,prevZ])
      if(this.trail.length>180)this.trail.shift()
     }
    }
    const request=min(1,Math.hypot(fore,side))*speed*dt
    pressing=walkLen<.27*request?pressing+dt:0
    this.blocked=pressing>.36?walk.contact(p.x,p.z):0
    this.movement+=(Number(walkLen>.0007)-this.movement)*min(1,dt*8)
    let moving=walkLen>.0007
    if(moving){
     if(!wasMoving)movingTime=0
     movingTime+=dt;stoppingTime=9
    }else{
     if(wasMoving){stoppedFast=fastPace>.49;stoppingTime=0}
     stoppingTime+=dt
    }
    wasMoving=moving
    fastPace+=(+!!(run&&moving&&!hall&&!boat)-fastPace)*(1-Math.exp(-dt*9.4))
    let stepSize=(boat?1.28:1.581)+.777*fastPace
    this.walkT+=walkLen*Math.PI*2/stepSize*(fore<-.05?-1:1)
    const h=R.foot(p.x,p.z)
    if(!dt)lastFootHeight=h
    lastFootHeight=lastFootHeight===null?h:lastFootHeight+(h-lastFootHeight)*(1-Math.exp(-dt*12))
    let bob=this.steady?0:this.movement
    cam.position.set(p.x,lastFootHeight+1.625+.017*sin(this.walkT*2)*bob+.003*sin(t*1.46),p.z)
    cam.rotation.set(p.pitch,p.yaw,.0026*sin(this.walkT*.5)*bob,'YXZ')
   }
   let f=movie?clamp((t-this.start)/this.duration,0,1):Number(this.aftermath),s=ease(f)
   this.progress=movie?f:0
   this.distance=Math.hypot(p.x-g.x,p.z-g.z);this.within=walk.inRing(p.x,p.z)
   if(this.guided&&this.within){this.guided=false;this.path=null}
   marker.visible=!movie&&!this.hideMarks&&!this.packed
   if(i===4)R.exit.visible=!movie&&!this.hideMarks&&this.packed
   if(movie)this.feet.value.set(1000,0,1000)
   else this.feet.value.set(p.x,R.foot(p.x,p.z),p.z)
   perform(t,movie,f,s,dt)
   if(i<3&&this.models.friend.visible)this.partnerFeet.value.copy(this.models.friend.position)
   else this.partnerFeet.value.set(1000,0,1000)
   player.visible=!movie&&p.pitch<-.54
   if(player.visible){
    let inset=min(.233,.042+max(0,walk.clearance(p.x,p.z))*.84)
    const x=p.x+sin(p.yaw)*inset,z=p.z+cos(p.yaw)*inset
    player.position.set(x,(boat?cam.position.y-1.625:R.foot(x,z))+.004,z)
    player.rotation.set(0,p.yaw,0)
    const strafe=controls.side||0
    let transition=null,weight=this.movement
    if(wasMoving&&movingTime<.44){
     const name=controls.run?'run_start':'walk_start',k=movingTime/.44
     transition={clip:name,at:k,weight:1-Landscape.smooth(.22,.92,k)}
    }else if(stoppingTime<.37){
     const name=stoppedFast?'run_stop':'walk_stop',k=stoppingTime/.37
     weight=max(weight,1-Landscape.smooth(0,1,k))
     transition={clip:name,at:.11+k*.89,weight:Math.sin(k*Math.PI)*.58}
    }
    player.userData.update(t,weight,{stride:this.walkT,gait:'walk_neutral',fast:fastPace,brisk:.51*(1-fastPace),transition,still:true,bend:.031,side:strafe,floor:boat||i===15?null:R.foot})
   }
   sunCycle.update(t,f)
   sky.position.copy(cam.position)
   motes.position.y=sin(.4*t)*.54;motes.rotation.y=t*.027;motes.visible=forest&&!this.hideMarks
   cam.layers.set(movie&&(i===10||i===11)?2:0)
   cam.updateMatrixWorld()
   if((!low||t-lastUpdate>(movie?.36:1.4))&&(!peak||movie||boat||hall||player.visible)){
    gl.shadowMap.needsUpdate=true;lastUpdate=t
   }
   for(let cb of before)cb(t,p,movie)
   if(composed)composed();else gl.render(scene,cam)
  }
 }
 beginDescent(){
  if(this.index!==4)return
  this.packed=true;this.goal=this.region.goal=this.region.downhill
  this.marker=this.region.exit;this.guided=false;this.path=null
  this.pos.x=-1.29;this.pos.z=-9.87;this.pos.yaw=-Math.PI+.093;this.pos.pitch=-.172
  this.region.obstacles=this.region.obstacles.filter(o=>o[3]!==14)
  this.region.walk.place(this.pos);this.routeMemo=null;this.trail=[[this.pos.x,this.pos.z]]
 }
 route(fresh=false){
  const R=this.region,p=this.pos,g=R.goal,cached=this.routeMemo
  if(this.within&&R.walk.inRing(p.x,p.z))return []
  if(!fresh&&cached&&cached.goal===g&&Math.hypot(cached.x-p.x,cached.z-p.z)<.47&&this.elapsed-cached.time<1.45)return cached.points
  const points=R.walk.plan(p.x,p.z,g.x,g.z,R.radius-.075)
  this.routeMemo={points,x:p.x,z:p.z,goal:g,time:this.elapsed}
  return points
 }
 guide(){
  this.guided=!this.region.walk.inRing(this.pos.x,this.pos.z)
  this.lookUntil=0
  if(this.guided)this.replan(!!this.blocked||this.region.walk.clearance(this.pos.x,this.pos.z)<.015)
 }
 replan(recover){
  const {walk,goal:g,radius}=this.region,p=this.pos
  this.watch={x:p.x,z:p.z,time:this.elapsed}
  this.escapeEnd=null;this.routeMemo=null
  this.path=[]
  // Escape along a verified approach or step sideways into open space.
  // Every segment is swept again because the companion may have moved.
  const escape=()=>{
   const back=[]
   let x=p.x,z=p.z
   for(let i=this.trail.length-1;i>=0;i--){
    const [a,b]=this.trail[i]
    if(!walk.clear(x,z,a,b))break
    back.push([a,b]);x=a;z=b
    if(Math.hypot(x-p.x,z-p.z)>.44&&walk.clearance(x,z)>.065)break
   }
   const exits=[]
   if(back.length&&Math.hypot(x-p.x,z-p.z)>.16)exits.push(back)
   const fan=[]
   for(let i=0;i<24;i++){
    const angle=i*Math.PI/12
    for(const r of [.74,.36,.14,.055]){
     const a=p.x+r*Math.cos(angle),b=p.z+r*Math.sin(angle)
     if(walk.clear(p.x,p.z,a,b)&&walk.clearance(a,b)>.012){
      fan.push({a,b,room:walk.clearance(a,b),i});break
     }
    }
   }
   fan.sort((a,b)=>b.room-a.room)
   const chosen=[]
   for(const v of fan){
    if(chosen.some(i=>Math.cos((i-v.i)*Math.PI/12)>.7))continue
    exits.push([[v.a,v.b]]);chosen.push(v.i)
    if(chosen.length===3)break
   }
   for(const steps of exits){
    const end=steps.at(-1),route=walk.plan(...end,g.x,g.z,radius-.075)
    if(route){this.escapeEnd=end;this.path=steps.concat(route);return}
   }
  }
  if(recover)escape()
  if(!this.path.length)this.path=this.route(true)||[]
  if(!recover&&!this.path.length)escape()
  if(!this.path.length&&this.region.fellow&&!this.trailMate.aside){
   // When the companion alone closes a narrow pass, find a place for him
   // to stand clear of the entire route. Never walk through his capsule.
   const route=walk.plan(p.x,p.z,g.x,g.z,radius-.075,false)
   if(route)this.makeRoom(route)
  }
  this.escaping=!!this.escapeEnd||!this.path.length
  this.retryAt=this.elapsed+(this.path.length?0:.65)
 }
 makeRoom(route){
  const {walk,fellow:m}=this.region,p=this.pos
  const distance=(x,z,a,b,c,d)=>{
   const u=c-a,v=d-b
   const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
   return Math.hypot(x-a-t*u,z-b-t*v)
  }
  const line=[[p.x,p.z],...route]
  for(const r of [.32,.62,.93,1.3,1.8,2.4]){
   for(let i=0;i<32;i++){
    const a=Math.atan2(m.z-p.z,m.x-p.x)+i*Math.PI/16
    const x=m.x+r*Math.cos(a),z=m.z+r*Math.sin(a)
    if(distance(p.x,p.z,m.x,m.z,x,z)<m.radius-.00001)continue
    if(!walk.clear(m.x,m.z,x,z,false)||walk.clearance(x,z,false)<.04)continue
    if(route.some(([u,v],j)=>distance(x,z,...line[j],u,v)<m.radius+.08))continue
    this.trailMate.aside={x,z,steps:0}
    this.retryAt=this.elapsed+r/1.25+.08
    return
   }
  }
 }
 shoot(){this.mode='film';this.aftermath=false;this.preheated=null;this.progress=0;this.start=this.elapsed;this.guided=false;this.path=null;this.duration=Staging.duration[this.index]}
}
