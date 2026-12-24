// Tang travellers. The GLBs are packed offline with their own vertex weights,
// textures and skin. Keep a single geometry and texture set per performer, even
// when the full-length shot and the eye-level rig are both in a scene.
const TravelerGLB=window.TravelerGLB=(()=>{
 const T=THREE,library=new Map()
 const roles=['liu','friend']
 async function load(role){
  const data=await (await fetch('assets/actors/'+role+'.glb')).arrayBuffer()
  const view=new DataView(data),n=view.getUint32(12,true),offset=n+28
  const spec=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,n)))
  const buffer=v=>offset+spec.bufferViews[v].byteOffset
  const attribute=k=>{
   const a=spec.accessors[k],components={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type]
   const type={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
   const values=new type(data,buffer(a.bufferView),a.count*components)
   return new T.BufferAttribute(values,components,!!a.normalized)
  }
  const maps=await Promise.all(spec.images.map(async({bufferView:k,mimeType},i)=>{
   const bytes=new Uint8Array(data,buffer(k),spec.bufferViews[k].byteLength)
   const bitmap=await createImageBitmap(new Blob([bytes],{type:mimeType}),{colorSpaceConversion:'none'})
   const texture=new T.Texture(bitmap);texture.flipY=false
   if(i===0)texture.colorSpace=T.SRGBColorSpace
   texture.anisotropy=i===0?4:2;texture.needsUpdate=true
   return texture
  }))
  const mat=new T.MeshStandardMaterial({map:maps[0],metalnessMap:maps[1],metalness:.58,roughnessMap:maps[1],roughness:1,normalMap:maps[2],normalScale:new T.Vector2(.56,.56),side:T.DoubleSide})
  mat.name=role==='liu'?'柳宗元 · 青襟':'其徒 · 青灰布袍'
  const keys={TANGENT:'tangent',POSITION:'position',TEXCOORD_0:'uv',NORMAL:'normal',JOINTS_0:'skinIndex',WEIGHTS_0:'skinWeight'}
  const attrs=new Map(),parts=[]
  for(let {name,primitives} of spec.meshes){
   const p=primitives[0],g=new T.BufferGeometry()
   for(let [k,v] of Object.entries(p.attributes)){
    if(!attrs.has(v))attrs.set(v,attribute(v))
    g.setAttribute(keys[k],attrs.get(v))
   }
   g.setIndex(attribute(p.indices))
   parts.push({name,g,mat})
  }
  library.set(role,parts)
 }
 let pending
 function prepare(){return pending??=Promise.all(roles.map(load))}
 // The scans have the open eyes baked into their albedo. Locate the canthi
 // in each head's bind space, so the lid follows the face even when reclined.
 function faceMaterial(source,role,lid){
  const mat=source.clone(),liu=role==='liu'
  mat.customProgramCacheKey=()=>role+'-lid'
  mat.onBeforeCompile=sh=>{
   sh.uniforms.lid=lid
   sh.vertexShader='varying vec3 restFace;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestFace=position;')
   sh.fragmentShader='varying vec3 restFace; uniform float lid;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    if(lid>0.001 && restFace.z>.055){
     vec2 eye=1000.*(restFace.xy-vec2(${liu?'0.001,1.6576':'0.0018,1.6547'}));
     float x=(abs(eye.x)-${liu?'28.6':'30.8'})/14.5;
     float y=eye.y-.9*x;
     float m=1.-smoothstep(.78,1.22,length(vec2(x,y/8.)));
     float edge=mix(7.5-4.*x*x,-3.4+3.0*x*x,lid);
     float sweep=smoothstep(edge-1.4,edge+.45,y);
     vec3 skin=${liu?'vec3(.386,.191,.129)':'vec3(.36,.165,.095)'};
     skin*=.97+.115*cos(y*.51+.35)-.13*x*x;
     float lash=1.-smoothstep(.14,1.34,abs(y-edge));
     skin*=1.-.76*lash*(1.-.32*x*x);
     diffuseColor.rgb=mix(diffuseColor.rgb,skin,m*max(sweep,smoothstep(.64,.94,lid)));
    }`)
  }
  return mat
 }
 function body({role,root,turn,base,spine,head,make}){
  const lid={value:0}
  const waist=make(base),ribs=make(base),lowerBack=make(base)
  waist.name='Lumbar';ribs.name='Ribcage';lowerBack.name='Sacrum'
  const limbs=[],extras=[]
  for(let s of [-1,1]){
   const name=s<0?'R_':'L_'
   const leg=make(base,s*.09,-.025),shin=make(leg,0,-.408),foot=make(shin,0,-.418)
   const upper=make(spine,s*.184,.438,-.006),fore=make(upper,0,-.286),hand=make(fore,0,-.298)
   const fingers=[make(hand)]
   fingers[0].name=name+'Palm'
   // Joint pitch is measured along the palm. Spread the four knuckles
   // across its width and oppose the thumb on the medial surface.
   for(let d=0;d<5;d++){
    const finger=make(fingers[0],s*(d===0?-.018:0),d===0?-.026:-[0,.072,.078,.076,.069][d],[.03,.028,.009,-.011,-.03][d])
    const mid=make(finger,0,d===0?-.026:-.033,d===0?.013:0)
    const end=make(mid,0,-.022)
    ;[finger,mid,end].forEach((b,i)=>{b.name=name+['Thumb','Index','Middle','Ring','Little'][d]+(i+1);fingers.push(b)})
   }
   const twist=make(fore,0,-.203);twist.name=name+'ForearmTwist'
   fingers.push(twist);hand.userData.fingers=fingers
   const shoulder=make(spine,s*.184,.438,-.006);shoulder.name=name+'Shoulder'
   const hemThigh=make(base,s*.09,-.025),hemCalf=make(hemThigh,0,-.408)
   hemThigh.name=name+'RobeThigh';hemCalf.name=name+'RobeShin'
   const toe=make(foot,0,-.056,.097);toe.name=name+'Toe'
   extras.push(shoulder,hemThigh,hemCalf,toe)
   limbs.push({leg,shin,foot,upper,fore,hand,s,twist,shoulder,hemThigh,hemCalf,toe})
  }
  const neck=make(spine,0,.561,.012);neck.name='Neck';extras.push(neck)
  const bind=rig=>{
   rig.bones.push(...extras);rig.calculateInverses();rig.init()
   // Mesh ownership controls first-person visibility. All three regions
   // have an identical bind matrix, including the vertices along the seams.
   const parents={Head:head,Body:spine,Arms:turn}
   for(const {name,g,mat} of library.get(role)){
    const mesh=new T.SkinnedMesh(g,name==='Head'?faceMaterial(mat,role,lid):mat)
    mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false
    parents[name].add(mesh);mesh.bind(rig,turn.matrixWorld)
   }
   root.userData.onBind?.(rig)
  }
  const q=new T.Quaternion()
  function drape(a,w,recline,pose){
   neck.quaternion.identity().slerp(head.quaternion,.48)
   for(const l of limbs){
    const {shoulder,upper,leg,shin,foot,hand,hemThigh,hemCalf,toe,twist}=l
    shoulder.quaternion.identity().slerp(upper.quaternion,.41)
    // Extract just the axial part of the wrist turn to avoid doubling
    // the flex at the cuff, including when lifting the cup to the mouth.
    q.set(0,hand.quaternion.y,0,hand.quaternion.w).normalize()
    twist.quaternion.identity().slerp(q,.47)
    hemThigh.quaternion.copy(leg.quaternion)
    hemCalf.quaternion.copy(shin.quaternion)
    if(!a){
     const other=limbs[+(l.s<0)]
     hemThigh.quaternion.slerp(other.leg.quaternion,.085*w)
     hemCalf.quaternion.slerp(other.shin.quaternion,.145*w)
    }
    const heel=Math.max(0,foot.rotation.x-.07)
    toe.rotation.x=-Math.min(.45,heel*.68)*(1-a)*w
   }
  }
  return {limbs,waist,ribs,lowerBack,bind,drape,gaze:(_time,blink)=>{lid.value=blink}}
 }
 return {has:role=>library.has(role),prepare,body,load,library}
})()

