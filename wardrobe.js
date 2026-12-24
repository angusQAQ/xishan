// FBX pose samples and weighted face/hand meshes, baked by source/bake.py.
// Microsoft Rocketbox (c) 2020 Microsoft, MIT. See assets/actors/LICENSE.txt.
const Tailor={
 async prepare(){
  const T=THREE,path='assets/actors/',L=new T.TextureLoader(),tex=this.tex={},models=this.models=[]
  const names='leather leatherN linen linenN m024_body_color m024_head_color m024_head_normal'.split(' ')
  let textures=names.map(async name=>{
   const m=tex[name]=await L.loadAsync(path+name+'.jpg')
   if(!name.endsWith('N')&&!name.endsWith('_normal'))m.colorSpace=T.SRGBColorSpace
   m.anisotropy=4;m.wrapS=m.wrapT=T.RepeatWrapping
  })
  // The close shots use the subdivided hand surfaces. The last bone at the
  // wrist follows the forearm, so grip rotation deforms the whole transition.
  const palms=this.palms=[]
  const read=(file,dest,hand)=>fetch(path+file).then(r=>{if(!r.ok)throw Error(file+' '+r.status);return r.arrayBuffer()}).then(bytes=>{
   let v=new DataView(bytes),p=0
   while(p<v.byteLength){
    const n=v.getUint32(p,true),cnt=v.getUint32(p+4,true);p+=8
    const g=new T.BufferGeometry(),pos=new Float32Array(n*3),norm=new Int8Array(n*3),uv=new Uint16Array(n*2),wt=new Uint8Array(n*4),ix=new Uint16Array(n*4)
    for(let k=0;k<n;k++,p+=hand?24:20){
     for(let a=0;a<3;a++){pos[k*3+a]=v.getInt16(p+a*2,true)/(hand?25000:10000);norm[k*3+a]=v.getInt8(p+6+a)}
     for(let a=0;a<2;a++)uv[k*2+a]=v.getUint16(p+10+a*2,true)
     for(let a=0;a<4;a++){
      ix[k*4+a]=hand?v.getUint8(p+14+a):a
      wt[k*4+a]=v.getUint8(p+(hand?18:14)+a)
     }
    }
    g.setIndex(new T.BufferAttribute(new Uint16Array(bytes,p,cnt),1));p+=cnt*2
    g.setAttribute('position',new T.BufferAttribute(pos,3))
    g.setAttribute('normal',new T.BufferAttribute(norm,3,true))
    g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setAttribute('skinWeight',new T.BufferAttribute(wt,4,true))
    g.setAttribute('skinIndex',new T.BufferAttribute(ix,4))
    dest.push(g)
   }
  })
  const bin=Promise.all([read('travelers.bin',models,false),read('palms.bin',palms,true)])
  await Promise.all([...textures,bin,TravelerGLB.prepare(),fetch(path+'weights.json').then(r=>r.json()).then(j=>this.rig=j),fetch(path+'performances.json').then(r=>r.json()).then(j=>this.actions=j)])
 },
 profile(role){return this.rig[role==='helper'?'10':'09']},
 frame(name,t){
  const info=this.actions[name]
  const clip=info.frames,phase=info.loop?((t%1+1)%1)*clip.length:Math.min(1,Math.max(0,t))*(clip.length-1)
  const i=Math.floor(phase),w=phase-i,a=clip[i],b=clip[(i+1)%clip.length]
  return a.map(([x,y,z],j)=>new THREE.Vector3(x,y,z).lerp(new THREE.Vector3(...b[j]),w))
 },
 sample(name,t){
  const a=this.actions[name],v=this.frame(name,t)
  if(!a.loop)for(const p of v)p.addScaledVector(new THREE.Vector3(...a.travel),t)
  return v
 },
 attach(p,role,id){
  const T=THREE,name=role==='helper'?'m024':'m017',g=id?this.palms[(role==='helper'?2:0)+id-1]:this.models[role==='helper'?3:0]
  const mat=new T.MeshStandardMaterial({map:this.tex[name+(id?'_body_color':'_head_color')],normalMap:id?null:this.tex[name+'_head_normal'],roughness:.68,normalScale:new T.Vector2(.65,-.65),color:id?0xf0d4be:0xfaf2e9,side:T.DoubleSide})
  const obj=new T.SkinnedMesh(g,mat);obj.receiveShadow=obj.castShadow=true;obj.frustumCulled=false
  const joints=Array.from({length:id?17:4},()=>new T.Bone())
  obj.add(joints[0])
  if(id){
   const hand=this.profile(role).hands[id-1]
   const piv=hand.pivots.map(a=>new T.Vector3(...a))
   for(let i=1;i<16;i++){
    let parent=(i-1)%3===0?0:i-1
    joints[parent].add(joints[i]);joints[i].position.copy(piv[i]).sub(piv[parent])
    joints[i].name='Bip01 '+(id===1?'R':'L')+' Finger'+Math.floor((i-1)/3)+((i-1)%3||'')
   }
  }else joints[0].add(...joints.slice(1))
  obj.updateMatrixWorld(true)
  obj.bind(new T.Skeleton(joints));obj.normalizeSkinWeights()
  if(!id){obj.position.set(0,.014,-.009);obj.scale.set(.92,.948,.92)}
  else{
   obj.scale.set(.94,.967,.94);obj.rotation.y=id===1?-.18:.18
   const anchor=joints[16]
   anchor.name='腕側・前臂'
   anchor.position.copy(p.position);anchor.scale.copy(obj.scale)
   anchor.quaternion.copy(obj.quaternion);p.parent.add(anchor)
  }
  p.add(obj);return joints
 },
 poseHand(joints,side,grip,point=false,writing=false){
  for(let d=0;d<5;d++)for(let n=0;n<3;n++){
   const joint=joints[d*3+n+1]
   const g=(point&&d===1)?0:grip
   const amount=([.093,.123,.065][n]+(d-2)*.013)+g*[.72,.99,.58][n]*(.86+.042*d)
   if(d===0)joint.rotation.set(.03+g*.18,-side*g*.18,side*(.082+g*.23))
   else joint.rotation.set((d-2)*-.016,n===0?(d-2)*.012:0,-side*(point&&d===1?.015:amount*(writing&&d===1?.63:1)))
  }
 },
 // Positions are already in the common bind space. Transfer the four weights on
 // each ring from the nearest cross-section of the original FBX surface.
 skin(parent,geo,material,joints,weightAt){
  const T=THREE,n=geo.attributes.position.count,w=new Float32Array(n*4),id=new Uint16Array(n*4)
  for(let j=0;j<n;j++){
   const a=weightAt(j,geo.attributes.position)
   let sum=a[0]+a[1]+a[2]+a[3]
   if(!sum)throw Error('Invalid skin weights')
   for(let l=0;l<4;l++){id[j*4+l]=l;w[j*4+l]=a[l]/sum}
  }
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(id,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4))
  const obj=new T.SkinnedMesh(geo,material)
  obj.frustumCulled=false;obj.receiveShadow=obj.castShadow=true
  parent.add(obj);parent.updateWorldMatrix(true,true)
  const skel=new T.Skeleton(joints)
  obj.bind(skel,obj.matrixWorld);obj.normalizeSkinWeights()
  return obj
 },
 material(role){
  const T=THREE,robe=role==='liu'
  const main=this.tex[robe?'brocade':'linen'],bump=this.tex[robe?'silkN':'linenN']
  const cloth=new T.MeshPhysicalMaterial({map:main,normalMap:bump,side:T.DoubleSide,vertexColors:true,sheen:robe?.235:.14,sheenRoughness:.76,sheenColor:robe?0x869791:0xe6c992,normalScale:new T.Vector2(.36,.36),roughness:robe?.64:.94})
  // Wrap a single robe panel around each body section. The ribbing tile is much finer.
  cloth.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
   vec4 yarn = texture2D( map, vMapUv*vec2(.36,.302) );
   diffuseColor *= vec4(${robe?'yarn.rgb*1.52+vec3(.008,.014,.015)':'vec3(yarn.r*1.76+.24)'},1.);`)
  }
  if(robe)cloth.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
    vec2 q=vMapUv;
    float zone=clamp((WEAVEZONE),0.,1.);
    vec4 yarn=texture2D(map,q*vec2(.217,.184));
    vec3 shadowBlue=vec3(.012,.035,.056);
    float weight=smoothstep(.029,.157,yarn.g);
    yarn.rgb=mix(shadowBlue*(.91+.17*weight),vec3(.015,.042,.067)+weight*vec3(.075,.092,.072),zone);
    diffuseColor *= vec4(yarn.rgb,1.);
   `)
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>', '')
   s.fragmentShader=s.fragmentShader.replace('WEAVEZONE','/*WEAVEZONE*/(0.076+0.42*smoothstep(1.19,1.87,vMapUv.y))')
  }
  cloth.customProgramCacheKey=()=>role
  return cloth
 }
}
