// Hand-scale scenery for the two stops in the old circuit.
const Fieldwork=(()=>{
 const T=THREE,V=(...a)=>new T.Vector3(...a),{PI,cos,sin,sqrt,min,max,hypot}=Math
 const smooth=(a,b,t)=>Landscape.smooth(a,b,t)
 function grasses(o,x,z){
  const {region:R,low,mesh,rand}=o
  const position=[],uv=[],normal=[],color=[],index=[],stem=[]
  // A tapering bent leaf has a midrib and a pair of slightly angled faces.
  // The wind and the hand turn the leaf at the sheath, leaving the base fixed.
  function blade(X,Y,Z,a,height,r,arc,kind){
   const lean=.04+.25*rand(0,1),dx=sin(a),dz=cos(a),offset=position.length/3
   const seed=rand(.251,.652),phase=.5+.5*sin(X*81.+Z*25)
   const freq=kind?.268:.917
   const steps=low?5:8
   const tint=new T.Color().setHSL(rand(.154,.265),rand(.275,.584),rand(.067,.198))
   if(kind)tint.setHSL(rand(.081,.117),.425,rand(.193,.346))
   for(let j=0;j<=steps;j++){
    const t=j/steps,theta=a+arc*t*.78
    const distance=height*t*(lean+arc*t*t*freq)
    const y=height*t*(1-.08*lean-.795*arc*arc*t*t*freq)
    const w=r*(kind?t<.71?.26:sin((t-.71)/.29*PI)*1.04+.097:(.46+.89*sin(PI*t))*(1-.93*t*t))
    for(let side of [-1,0,1]){
     const rib=side===0?-w*.287:0
     const q=rand(.912,1.065)*(.332+.749*sqrt(t))*(side===0?1.16:1)
     const n=V(sin(theta)+side*.48*cos(theta),.075+arc*t*t*2.74,cos(theta)-side*.48*sin(theta)).normalize()
     normal.push(...n.toArray())
     color.push(tint.r*q,tint.g*q,tint.b*q)
     position.push(X+dx*distance+cos(theta)*w*side+rib*dx,Y+y,Z+dz*distance-sin(theta)*w*side+rib*dz)
     uv.push(side*.5+.5,t)
     stem.push(X,Y,Z)
    }
    if(j>0){
     const k=offset+j*3
     index.push(k-3,k-2,k+1,k-3,k+1,k,k-2,k-1,k+2,k-2,k+2,k+1)
    }
   }
  }
  for(let j=0;j<(low?59:101);j++){
   let X=rand(-.51,.729),Z=rand(-1.292,-.726)
   if(j%4===1){X=rand(.71,1.48);Z=rand(-1.17,-.29)}
   const y=R.surface(x+X,z+Z)-.021,h=rand(.42,.711)*(.898+.13*cos(j))
   let a=rand(0,6.29)
   for(let k=0;k<(low?8:12);k++){
    const angle=a+k*2.399
    blade(X+.048*cos(angle),y,Z+.048*sin(angle),angle,h*rand(.77,1.11),rand(.006,.016),rand(.063,.719),false)
   }
   if(j%3===1)blade(X,y,Z,a,h*1.089,.0048,.255,true)
  }
  const g=new T.BufferGeometry()
  for(let [key,v,n] of [['position',position,3],['normal',normal,3],['uv',uv,2],['color',color,3],['stem',stem,3]])g.setAttribute(key,new T.Float32BufferAttribute(v,n))
  g.setIndex(index);g.computeBoundingSphere();g.boundingSphere.radius+=.66
  const sweep={value:0}
  const grass=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  const bend=s=>{
   s.uniforms.phaseTime=o.uniforms.t;s.uniforms.sweep=sweep
   s.vertexShader='attribute vec3 stem; uniform float sweep,phaseTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float flex=uv.y;
    float actor=-.324+1.126*sweep;
    float level=smoothstep(stem.x-.201,stem.x+.152,actor);
    float stroke=smoothstep(.0,.093,sweep)*level;
    float angle=stroke*(1.072+.218*flex+.142*sin(stem.z*27.));
    float co=cos(angle),si=sin(angle);
    vec3 q=transformed-stem;
    q.xz*=1.-.268*stroke;
    vec3 m=vec3(q.x*co+si*q.y,max(.0,q.y*co-q.x*si),q.z-.216*stroke*q.y);
    transformed=m+stem;
    transformed.x+=flex*flex*(.018*sin(2.46*phaseTime+stem.z*3.6)+.008*cos(stem.x*4.2+phaseTime*5.333))*(1.-.7*stroke);
   `)
  }
  grass.onBeforeCompile=s=>{
   bend(s)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*.182;\n#include <opaque_fragment>')
  }
  const m=mesh(g,grass,x,0,z)
  m.customDepthMaterial=o.own(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}))
  m.customDepthMaterial.onBeforeCompile=s=>{
   s.defines={...s.defines,USE_UV:1};bend(s)
  }
  m.name='披草・草葉與葉鞘'
  return (t,f)=>{sweep.value=R.i===4?1:smooth(.087,.167,f)}
 }

 function satchel(o,x,y,z){
  const {own,mesh,scene}=o
  const root=new T.Group(),flap=new T.Group()
  scene.add(root);root.add(flap)
  root.name='束帶行囊'
  // The ceramic ewer stands 29.2 cm tall, inside a 32 cm soft case.
  root.scale.set(1.035,1.33,1.05)
  const leather=own(new T.MeshStandardMaterial({map:Tailor.tex.leather,normalMap:Tailor.tex.leatherN,normalScale:new T.Vector2(.34,.34),color:0xbe8661,roughness:.82,side:T.DoubleSide}))
  const cloth=own(new T.MeshStandardMaterial({map:Tailor.tex.linen,normalMap:Tailor.tex.linenN,color:0xb8986a,normalScale:new T.Vector2(.276,.276),roughness:.93,side:T.DoubleSide,vertexColors:true}))
  const dark=own(new T.MeshStandardMaterial({map:Tailor.tex.linen,color:0x684f39,roughness:.92,side:T.DoubleSide}))
  const metal=own(new T.MeshStandardMaterial({color:0xc39753,metalness:.42,roughness:.438}))
  const seam=own(new T.MeshLambertMaterial({color:0x97643b}))
  const stitch=own(new T.MeshLambertMaterial({color:0xdcb885}))
  function line(points,r,mat,parent=root,closed=false){
   return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),closed?90:24,r,6,closed),mat,0,0,0,parent)
  }
  const profile=[[.0,.159,.081],[.032,.201,.123],[.063,.218,.131],[.12,.229,.136],[.171,.224,.132],[.218,.221,.129],[.237,.226,.131],[.243,.224,.13],[.247,.218,.124],[.237,.212,.119],[.209,.21,.12],[.081,.19,.096],[.044,.173,.089],[.015,.0,.0]]
  const sp=q=>Math.sign(q)*Math.abs(q)**.555
  function locus(row,a){
   const [h,w,d]=profile[row]
   let m=.011*cos(a*4.53)*sin(a*2.3)+.0033*sin(a*13.46+h*15)
   return V(sp(sin(a))*(w+m),h+.007*sin(a*3)*h/.23,sp(cos(a))*(d+m*.73))
  }
  const p=[],uv=[],index=[],color=[],n=80
  for(let j=0;j<profile.length;j++)for(let k=0;k<=n;k++){
   const a=k/n*PI*2,idx=j*(n+1)+k
   p.push(...locus(j,a).toArray());uv.push(2.2*k/n,3.87*profile[j][0])
   const c=(j>8?.1+.38*smooth(.078,.22,profile[j][0]):.764+.236*smooth(.03,.162,profile[j][0]))*(.917+.061*sin(3*a))
   color.push(c,c,c)
   if(j*k>0)index.push(idx-n-2,idx-n-1,idx,idx-n-2,idx,idx-1)
  }
  const g=new T.BufferGeometry()
  for(let [key,v,d] of [['position',p,3],['uv',uv,2],['color',color,3]])g.setAttribute(key,new T.Float32BufferAttribute(v,d))
  g.setIndex(index);g.computeVertexNormals()
  mesh(g,cloth,0,0,0,root)
  for(let j of [2,6,8]){
   const pts=Array.from({length:64},(_,i)=>locus(j,i*Math.PI/32))
   line(pts,j===6?.008:.0044,leather,root,true)
  }
  for(let s of [-1,1]){
   const X=.147*s
   line([V(X,.003,-.082),V(X,.06,-.133),V(X,.16,-.128),V(X,.223,-.126)],.009,leather)
   line([V(X,.014,.095),V(X,.074,.131),V(X,.14,.137),V(X,.209,.128)],.009,leather)
   line([V(.216*s,.164,.031),V(.242*s,.215,0),V(.258*s,.159,-.02),V(.248*s,.12,0),V(.226*s,.143,.02)],.006,seam)
   mesh(new T.TorusGeometry(.017,.0032,7,22),metal,X,.161,.136,root)
   mesh(new T.SphereGeometry(.006,9,6),metal,X,.195,.137,root)
  }
  mesh(new T.CylinderGeometry(.192,.173,.007,36),dark,0,.023,0,root).scale.z=.554
  flap.position.set(0,.257,-.127)
  // Soft leather lid and two lines of edging. Its hinge lies at the back seam.
  const lid=new T.PlaneGeometry(.465,.334,24,16).rotateX(-PI/2)
  const a=lid.attributes.position
  for(let j=0;j<a.count;j++){
   let x=a.getX(j),k=(a.getZ(j)+.167)/.334,fall=smooth(.715,1,k)
   a.setXYZ(j,x*(1-.082*k**4),.046*sin(k*2.78)-.062*fall-.004*(x/.219)**2+.003*cos(41*x),.347*k-.066*fall)
  }
  lid.computeVertexNormals();mesh(lid,leather,0,0,0,flap)
  for(let s of [-1,1]){
   line([V(s*.226,.001,0),V(s*.228,.034,.104),V(s*.224,.041,.215),V(s*.207,-.044,.282)],.0028,stitch,flap)
   mesh(new T.SphereGeometry(.0076,9,6),metal,s*.147,-.012,.286,flap)
  }
  const update=(f,task)=>{
   root.visible=f>.433&&f<.803
   if(!root.visible)return
   const up=smooth(.434,.555,f),down=smooth(.724,.807,f),clasp=smooth(.688,.734,f)
   const take=task?.type==='pack'&&task.taking>=0?sin(task.takeTime*PI):0
   root.position.set(x-.676*(1-up)-.89*down,y+.014+.385*up-.099*down+.061*sin(PI*up)-.004*take,z-.412-.181*up+.294*down)
   root.rotation.set(.043*up-.061*take,-.26*(1-up)+.448*down,.23*sin(up*PI)-.267*down)
   flap.rotation.x=-2.384*(1-clasp)
  }
  return update
 }
 // A short falling ribbon of liquid. The horizontal component covers the
 // distance to the cup interior in the time needed to fall from the spout.
 function pour({mesh,own}){
  const levels=17,n=11,vertices=new Float32Array(n*(levels+1)*3)
  const texture=[],triangles=[],geo=new T.BufferGeometry()
  const attr=new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',attr)
  for(let l=0;l<=levels;l++)for(let j=0;j<n;j++){
   const k=l*n+j,m=l*n+(j+1)%n
   texture.push(j/n,l/levels)
   if(l)triangles.push(k-n,m-n,k,m-n,m,k)
  }
  geo.setIndex(triangles)
  geo.setAttribute('uv',new T.Float32BufferAttribute(texture,2))
  const material=own(new T.MeshStandardMaterial({color:0xe9ba6d,metalness:.125,roughness:.11,transparent:true,opacity:.79,emissive:0x331908,side:T.DoubleSide,depthWrite:false}))
  const thread=mesh(geo,material,0,0,0)
  thread.castShadow=false;thread.frustumCulled=false;thread.renderOrder=4
  const wave=[0,1,2].map(()=>{
   const m=own(new T.MeshBasicMaterial({color:0xffe3af,transparent:true,depthWrite:false,side:T.DoubleSide}))
   const ob=mesh(new T.TorusGeometry(1,.039,5,32),m,0,0,0)
   ob.castShadow=false;ob.rotation.x=-PI/2;ob.renderOrder=5
   return ob
  })
  return (jug,cup,level,flow,t)=>{
   thread.visible=flow>.005
   if(!thread.visible){for(let ob of wave)ob.visible=false;return}
   const a=jug.localToWorld(jug.userData.spout.clone())
   const b=cup.localToWorld(V(.011,.081+.093*level,.0027*sin(15*t)))
   const h=max(.005,a.y-b.y),v=.27,travel=(sqrt(v*v+19.62*h)-v)/9.81
   for(let l=0;l<=levels;l++){
    const s=l/levels,q=travel*s,osc=32*t-9*s
    const x=a.x+(b.x-a.x)*s+.00088*sin(osc)*s
    const y=a.y-v*q-4.905*q*q
    const z=a.z+(b.z-a.z)*s+.00093*cos(osc)*s
    const r=.0066*sqrt(flow*v/(v+q*9.81))*(.975+.116*cos(osc)+.13*s*s)
    for(let j=0;j<n;j++){let theta=2*PI*j/n;attr.setXYZ(l*n+j,x+r*cos(theta),y,z+r*sin(theta))}
   }
   attr.needsUpdate=true;geo.computeVertexNormals()
   wave.forEach((ob,j)=>{
    const u=(t*1.57+j/3)%1
    ob.visible=true;ob.position.copy(b);ob.position.y+=.00064
    ob.scale.setScalar(.005+.043*u);ob.material.opacity=.7*flow*(1-u)**1.41
   })
  }
 }
 return {grasses,satchel,pour}
})()
