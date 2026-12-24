// Tang Yongzhou is a teaching interpretation. The terrace follows Liu's own
// account of the west hall, bamboo, steep ground, pond, river and distant hills
// in 永州法華寺新作西亭記. Positions are local metres, distances compressed.
const West=(()=>{
 const T=THREE,V=(...a)=>new T.Vector3(...a),{PI,cos,sin,abs,hypot,sqrt,max,min,exp,floor,pow}=Math
 const S=(a,b,v)=>Landscape.smooth(a,b,v),lerp=(a,b,u)=>a+(b-a)*u
 const n=(a,b)=>Landscape.noise(a,b),noise=(x,z)=>2*n(x,z)-1
 const bound=(x,a,b)=>max(a,min(b,x))
 function court(x,z){
  const center=1.52*sin(.246*(z-6.5)),edge=max(abs(x)-6.11,-z-6.06)
  const rim=max(0,edge)
  let h=-.638
  // Level site at the top of Dongshan. The western shoulder drops away,
  // while a gently winding bamboo path approaches from the east.
  const rock=S(5,11,max(abs(x),-z)),r=n(.25*x+9.71,z*.22)
  h-=pow(rim,1.288)*(.917-.226*noise(x*.21,z*.17))
  h+=rock*(1.028*(r-.5)+.135*noise(x*.91,z*.81))
  const road=S(6.39,9.16,z)
  h-=road*(.263*(z-6.98)+.18*sin(z*.72))
  h+=road*(.138*noise(.21*x,.17*z)+.026*noise(3*x,3.25*z))
  h+=S(1.05,5.82,abs(x-center))*road*(.22+.53*r)
  h-=.415*max(0,z-20)
  return h
 }
 function step(x,z,base=court){
  if(z<=5.062&&max(abs(x),-z)<5.06)return 0
  if(abs(x)<1.67&&z>=5.06&&z<6.86)return -.105*min(5,1+floor((z-5.06)/.36))
  return base(x,z)
 }
 function courtBounds(x,z){
  // The opening is between the east posts. Project onto the nearest of the
  // terrace, steps or footpath rather than letting the camera pass a rail.
  if(abs(x)<=1.394)return [x,z]
  const side=Math.sign(x)
  if(z<4.241)return [side*min(4.164,abs(x)),z]
  if(z<6.965){
   if(z-4.241<abs(x)-1.394&&z<5.48)return [side*min(4.164,abs(x)),4.235]
   if(6.965-z<abs(x)-1.394&&z>=5.48)return [x,6.965]
   return [side*1.394,z]
  }
  return [x,z]
 }
 function geology(x,z){
  // A broken sandstone spine. Ridges share stable coordinates from all
  // three viewpoints: the first glimpse, the high western pavilion and boat.
  let rough=noise(.24*x-1.9,.198*z+22.1)
  const h=noise(x*.084,z*.087)
  const u=x+2.06*h+.43*rough,v=z+1.98*noise(x*.124+5,z*.082)-.64*rough
  const ridge=(x0,z0,axis,r,d,p,s)=>{
   let a=u-x0,b=v-z0
   const k=hypot((a+axis*b)/r,(b-.31*axis*a)/d)
   return p*exp(-pow(k,s))
  }
  const spine=max(
   ridge(0,0,.74,11.8,16.6,31,2.52),
   ridge(8.23,-6.22,.31,10.4,13.5,25,2.23),
   ridge(-11.6,3,.84,10.04,11.27,22.8,2.27),
   ridge(16.1,3.8,.61,6.62,13.11,17,2.1),
   ridge(-3,13.1,-.32,10,11,14,2.05))
  const summit=ridge(0,0,.67,28,21,16.47,1.45)
  const shoulder=max(ridge(-37,-1,-.18,26,18,20,1.6),ridge(44,-1,.93,22,33,20,1.72),ridge(23,13,-.75,24,16,15,1.67))
  const foundation=max(0,14-abs(v)*.303)+3.17*noise(x*.053,z*.071)
  const fine=1.36*rough+.84*noise(.53*x,.475*z)+.324*noise(1.12*x,1.16*z)+.152*noise(x*3.1,z*2.61)
  return -26+max(foundation+.749*spine+summit,.41*foundation+shoulder)+3.264*h+fine
 }
 function formations(o,group,rows,alongWater=false){
  const {own,tex,low,E,uniforms}=o
  const data=low?E.miniRock:E.bigRock,keys=Object.keys(data)
  keys.forEach((key,index)=>{
   const matching=rows.filter(r=>r[0]===index)
   if(!matching.length)return
   const mat=own(new T.ShaderMaterial({
    uniforms:{...uniforms,panel:{value:tex[key]},pores:{value:tex[key+'A']},topper:{value:tex.canopy},shade:{value:alongWater?.2:1}},
    side:T.DoubleSide,
    vertexShader:`
     varying vec3 outward,world,local;
     varying vec2 st;
     void main(){
      mat3 im=mat3(instanceMatrix);
      vec3 scale2=vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]));
      outward=normalize(im*(normal/scale2));
      local=(instanceMatrix*vec4(position,1.)).xyz;
      world=(modelMatrix*vec4(local,1.)).xyz;
      st=uv;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
     }`,
    fragmentShader:`
     varying vec3 outward,world,local;
     varying vec2 st;
     uniform sampler2D panel,pores,topper;
     uniform vec3 radiant,mistTint;
     uniform vec4 lightTime;
     uniform float shade;
     void main(){
      vec3 axis=normalize(outward);
      vec3 surface=texture2D(panel,st).rgb;
      vec3 ash=texture2D(pores,st).rgb;
      float d=dot(surface,vec3(.27,.61,.12));
      vec3 tint=mix(surface,d*vec3(.89,.928,.917),.668);
      vec3 leaf=texture2D(topper,local.xy*.042+local.xz*.066).rgb;
      float greenery=smoothstep(.276,.807,axis.y+leaf.g*.973-d*.234);
      vec3 rock=mix(tint,leaf*.82+.008,greenery);
      vec3 light=normalize(radiant);
      float sun=max(0.,dot(axis,light));
      float shelf=smoothstep(-.66,.98,axis.y)*.71+.28;
      float occlusion=(.48+shelf*.53)*(.286+.714*ash.x);
      vec3 col=rock*occlusion*(vec3(.362,.476,.607)+vec3(1.24,1.11,.89)*sun);
      float dist=distance(cameraPosition,world);
      float mist=(1.-smoothstep(-12.,12.,local.y))*shade;
      vec3 air=mix(vec3(.102,.157,.199),mistTint,.245+lightTime.y*.13);
      float fog=clamp(.012+.146*smoothstep(42.,131.,dist)+.127*mist,.0,.5);
      gl_FragColor=vec4(mix(col,air,fog),1.);
      #include <colorspace_fragment>
     }`
   }))
   const slab=own(new T.InstancedMesh(data[key],mat,matching.length))
   const tmp=new T.Object3D()
   matching.forEach(([,x,y,z,w,h,d,a,b,c],k)=>{
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
    tmp.rotation.set(b||0,a||0,c||0,'YXZ');tmp.updateMatrix()
    slab.setMatrixAt(k,tmp.matrix)
   })
   slab.name='掃描岩層・'+key;group.add(slab)
  })
 }
 function massif(o,group){
  const outcrops=[
   [1,-.19,11.1,7.49,16.1,12.36,5.4,.516,-.213,.137],
   [0,-5.12,6.1,10.48,7.24,12.31,5.829,.081,-.272,-.009],
   [2,-5.79,15.38,6.63,4.7,7.49,5.58,-.167,-.106,.105],
   [0,.376,13.12,7.51,7.134,11.1,6.11,.6,-.262,.18],
   [1,2.91,18.45,3.43,9.97,6.93,5.84,.877,-.226,.063],
   [2,2.2,21.8,2.16,5.1,3.346,5.01,.526,-.127,.056],
   [1,-12.8,4.62,5.74,8.36,13.68,4.77,-.36,-.085,.192],
   [0,-11.13,7.48,7.64,7.83,8.32,4.83,.124,-.243,.019],
   [0,-16.4,4.16,5.07,5.43,10.178,6.19,-.351,-.14,.083],
   [1,-1.8,4.43,11.92,10,8.87,4.86,.044,-.14,-.14],
   [1,14.21,-1.09,11.71,13.1,9.57,5.93,.283,-.186,.159],
   [2,12.43,3.89,7.94,6.56,7.17,5.86,.99,-.15,-.24],
   [0,15.7,1.02,8.671,6.43,10.15,6.4,.59,-.37,.054],
   [2,10.35,2.1,11.84,4.6,6.14,4.626,.551,-.116,-.11],
   [1,-24,-13.82,2.63,12.8,13.32,9.24,-.127,-.14,-.08],
   [0,-19,-7.13,7,9.63,11.37,7.9,.18,-.213,.071],
   [2,5.3,4.8,6.187,4.243,9.232,6.1,.454,-.36,.062],
   [1,3.841,-5.81,16.48,8.4,7.49,6.55,.7,-.246,-.228],
   [2,.476,-4.92,17.29,7.51,5.717,6.35,.17,-.073,.22],
   [0,6.17,-6.14,16.84,7.71,8.29,5.88,.22,-.24,.248]
  ]
  for(let j=0;j<52;j++){
   const x=-19.4+42.7*n(74,j*2.33),z=3.8+16.45*n(j*1.42,86)
   let y=geology(x,z),w=1.8+3.41*n(j*.832,51)
   if(y<-9.5)continue
   outcrops.push([2,x,y-.72*w,z,w,w*1.16,w*.763,3.14*sin(j*334),.22*cos(.72*j),.18*sin(.27*j)])
  }
  formations(o,group,outcrops)
 }
 // Leaf sprays grow in whorls. Their ellipsoidal normals carry the same
 // directional light as the ground, even as the camera moves around the tree.
 function crownMask(){
  const size=256,buf=new Uint8Array(size*size*4)
  let seed=33778
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function spray(x,y,r,shade){
   for(let i=0;i<168;i++){
    const a=rnd()*PI*2,rad=sqrt(rnd())*r,dx=rad*cos(a),dy=rad*sin(a)
    const leaf=r*(.062+rnd()*.181),pos=x+dx,vert=y+dy
    let q=bound(.673+.31*dy/r+.22*(1-rad/r)+.45*(rnd()-.5),.12,1.32)*shade
    const cr=(.45+.55*sqrt(max(0,1-(rad/r)**2)))
    for(let u=max(0,floor(pos-leaf));u<=min(size-1,pos+leaf);u++)for(let v=max(0,floor(vert-leaf));v<=min(size-1,vert+leaf);v++){
     const g=(u-pos)/leaf,f=(v-vert)/leaf,h=(g*g+f*f+g*f*.93)
     if(h>=.95)continue
     const index=(u+v*size)*4
     let bright=bound((q+.19*(1-h))*164,16,254)
     if(buf[index+3]&&buf[index]>bright&&rnd()<.71)continue
     buf[index]=bright
     buf[index+1]=128+floor(96*cr*dx/r)
     buf[index+2]=128+floor(96*cr*dy/r)
     buf[index+3]=255
    }
   }
  }
  for(let i=0;i<35;i++){
   const a=i*2.39996323,d=87.5*sqrt(i/35),x=128+cos(a)*d,y=128+sin(a)*d
   for(let j=0;j<6;j++){
    const b=rnd()*6.28,r=rnd()*21
    spray(x+cos(b)*r,y+sin(b)*r,11+13*rnd(),.85+.29*rnd())
   }
  }
  const tex=new T.DataTexture(buf,size,size,T.RGBAFormat)
  tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true
  return tex
 }
 function copse(o,group,points,near){
  const {low,tex,mesh,uniforms}=o
  const pos=[],index=[],uv=[],color=[],norm=[]
  const add=(x,y,z,u,v,tone,a,b,nx=0,ny=0,nz=0)=>{
   pos.push(x,y,z);uv.push(u,v);color.push(tone,a,b);norm.push(nx,ny,nz);return pos.length/3-1
  }
  for(let i=0;i<points.length;i++){
   const [x,y,z,h,evergreen]=points[i],seed=i*1.7778
   const shade=.624+n(.45*x,.54*z)*.578+.137*sin(i*4.763)
   const u=n(seed,2.47),v=n(seed,38.11)
   const bx=x+.08*h*cos(seed*17),bz=z+.097*h*sin(seed*13),r=h*.0232
   const b=add(x-r,y,z+r,0,0,-.77,u,v)
   add(x+r,y,z-r,0,0,-.89,u,v);add(bx,y+h*.954,bz,0,0,-.471,u,v)
   index.push(b,b+2,b+1)
   const count=near?(low?7:13):(low?5:8)
   for(let j=0;j<count;j++){
    const a=j*2.39997+seed,theta=a+1.221+.45*sin(i+71.11*j),k=j/(count-1),sx=sin(a),cz=cos(a)
    const rad=evergreen?.12*(1-k):.201*sqrt(1-k*k)
    const px=bx+h*rad*sx,pz=bz+h*rad*cz,py=y+h*(evergreen?.334+.607*k:.502+.394*k)
    const w=(evergreen?.318-.19*k:.306+.109*cos(seed*3.27+j*.8))*h
    const height=w*(evergreen?.914:.837)
    const sideX=cos(theta),sideZ=sin(theta),tilt=(j%3-1)*.38
    const start=pos.length/3
    for(let q=0;q<4;q++){
     const tx=q%2?1:-1,ty=q>1?1:-1
     const xx=sideX*tx-sideZ*tilt*ty,zz=sideZ*tx+sideX*tilt*ty
     add(px+w*xx,py+height*ty,pz+w*zz,tx*.5+.5,ty*.5+.5,shade*(.74+.4*k+.2*ty),u,v,
       .85*sx+.76*xx,k+.736*ty,.85*cz+.76*zz)
    }
    index.push(start,start+1,start+2,start+1,start+3,start+2)
   }
  }
  if(!pos.length)return
  const g=new T.BufferGeometry()
  g.setIndex(index)
  for(const [k,a,m] of [['position',pos,3],['uv',uv,2],['tone',color,3],['bloom',norm,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,m))
  const trees=mesh(g,new T.ShaderMaterial({side:T.DoubleSide,
   uniforms:{...uniforms,grove:{value:tex.canopy},mask:{value:tex.crownMask??=crownMask()},closeBank:{value:near?1:0}},
   vertexShader:`
    varying vec2 coord;
    varying vec3 tint,world,p,axis;
    attribute vec3 tone,bloom;
    uniform float t;
    void main(){
     tint=tone;coord=uv;p=position;axis=bloom;
     p.x+=.019*uv.y*sin(1.27*t+p.x*.463+p.z*.508);
     world=(modelMatrix*vec4(p,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
   fragmentShader:`
    varying vec2 coord;
    varying vec3 tint,world,p,axis;
    uniform sampler2D grove,mask;
    uniform vec3 mistTint,radiant;uniform float closeBank;
    uniform vec4 lightTime;
    void main(){
     vec4 spray=texture2D(mask,coord);
     if(tint.x>0. && spray.a<.381)discard;
     vec3 tree=texture2D(grove,tint.yz+coord*.016,1.).rgb;
     vec3 fine=spray.rgb/max(.36,spray.a);
     vec3 N=normalize(axis+vec3(fine.g-.5,fine.b-.37,.19)*1.3);
     float sun=max(0.,dot(radiant,N));
     vec3 c=mix(tree,vec3(.042,.074,.023),.39)*tint.x;
     c*= (.319+fine.r)* (vec3(.465,.545,.704)+vec3(1.392,1.24,.919)*sun);
     if(tint.x<0.)c=vec3(.045,.028,.013)*(-tint.x);
     float dist=distance(cameraPosition,world);
     float mist=(1.-smoothstep(-12.,12.,p.y+.37*c.r))*(1.-closeBank*.754);
     vec3 air=mix(vec3(.102,.157,.199),mistTint,.245+lightTime.y*.13);
     float fog=clamp(.012+.146*smoothstep(42.,131.,dist)+.127*mist,.0,.5);
     gl_FragColor=vec4(mix(c,air,fog),1.);
     #include <colorspace_fragment>
    }`
   }))
  trees.castShadow=trees.receiveShadow=false
  trees.name='秋林深處';group.add(trees)
 }

 function range(o,woods,slope){
  const {region:R,low,tex,mesh,uniforms,scene,own}=o
  const river=R.boat
  const group=new T.Group()
  group.name='西山主脊、崖壁及山麓'
  const view=R.i===5?[-46,-2.7,-117]:R.i===6?[-16,1.1,-94]:[-16,14.65,-111]
  group.position.set(...view);scene.add(group)
  const W=216,H=104,nx=low?232:502,nz=low?146:326
  const land=new T.PlaneGeometry(W,H,nx,nz).rotateX(-PI/2)
  const a=land.attributes.position,values=new Float32Array((nx+1)*(nz+1)),blend=[]
  const top=V(0,-999,0)
  let nearest=V()
  const access=(i,j)=>values[bound(i,0,nx)+bound(j,0,nz)*(nx+1)]
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   // Concentrate geometry near the weathered crags on the central summit.
   const x=i/nx*2-1,z=j/nz*2-1,k=i+j*(nx+1)
   const xw=W*.5*(.32*x+.68*x**3),zw=H*.5*(.674*z+.326*z**3)
   let y=geology(xw,zw)
   y-=18*S(.91,1,abs(x))+12*S(.83,1,abs(z))
   values[k]=y;a.setXYZ(k,xw,y,zw)
   if(y>top.y)top.set(xw,y,zw)
  }
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const y=access(i,j)
   const k=low?4:9
   let a=0
   for(let t of [1,2,k])a+=max(0,(access(i-t,j)+access(i,j-t)+access(i+t,j)+access(i,j+t)-4*y)/(t*1.96))
   blend.push(1/(1+min(.78,a*.44)))
  }
  land.setAttribute('bakedAO',new T.Float32BufferAttribute(blend,1))
  land.computeVertexNormals()
  const rock=new T.ShaderMaterial({
   uniforms:{...uniforms,canopy:{value:tex.canopy},leaf:{value:tex.fernField??=woods()},granite:{value:tex.alpine},crag:{value:tex.crag},stoneN:{value:tex.cragN},earth:{value:tex.earth}},
   vertexShader:`
    attribute float bakedAO;
    varying vec3 p,N,world;
    varying float ao;
    void main(){
     p=position;world=(modelMatrix*vec4(position,1.)).xyz;N=normal;ao=bakedAO;
     gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
   fragmentShader:`
    varying vec3 p,N,world;
    varying float ao;
    uniform sampler2D canopy,leaf,granite,crag,stoneN,earth;
    uniform vec3 radiant,mistTint;
    uniform vec4 lightTime;
    uniform float t;
    vec4 sample3(sampler2D s,vec3 q,vec3 w){
     return texture2D(s,q.xy)*w.z+texture2D(s,q.zy)*w.x+texture2D(s,q.xz)*w.y;
    }
    void main(){
     vec3 axis=normalize(N);
     vec3 w=pow(abs(axis),vec3(3.12));w/=max(.001,w.x+w.y+w.z);
     vec3 uv=p*vec3(1.,1.146,1.);
     vec3 c=sample3(granite,uv*.061,w).rgb;
     vec3 m=sample3(crag,uv*.183,w).rgb;
     vec4 f=sample3(leaf,uv*.117+c.grg*.021,w);
     vec3 vein=sample3(stoneN,uv*.159,w).xyz-.5;
     vec3 color=texture2D(earth,p.xz*.023).rgb;
     float vegetation=smoothstep(.316,.697,axis.y*.726+f.b*.222+f.a*.096+c.r*.238);
     vec3 nn=normalize(axis+mix(vec3(vein.x,vein.y,vein.z-.41),vec3(f.x-.5,.029,f.y-.5),vegetation)*1.12);
     vec3 light=normalize(radiant);
     float bed=sin(5.342*p.y+.796*p.x+.97*p.z+.57*c.g);
     vec3 minerals=(c*.462+m*.713+.014)*vec3(.937,.94,.899)*(.988+.012*bed);
     vec3 bush=mix(vec3(.029,.061,.031),vec3(.147,.149,.043),clamp(c.g*2.6+color.r*.64,0.,1.));
     bush=mix(bush,vec3(.235,.105,.019),smoothstep(.71,1.06,f.w+color.r*.85)*.74);
     bush=mix(bush,sample3(canopy,uv*.037,w).rgb,.87)*(.74+.59*f.b);
     float sun=clamp(dot(light,nn)+.018,.0,1.);
     vec3 col=mix(minerals,bush,vegetation)*(.765+.163*c.r);
     col*=ao*(vec3(.363,.435,.56)+sun*vec3(1.48,1.384,1.186));
     float dist=distance(cameraPosition,world);
     float mist=1.-smoothstep(-12.,12.,p.y+.37*c.r);
     vec3 air=mix(vec3(.102,.157,.199),mistTint,.245+lightTime.y*.13);
     float fog=clamp(.012+.146*smoothstep(42.,131.,dist)+.127*mist,.0,.5);
     col=mix(col,air,fog);
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
    }`
  })
  const ridge=mesh(land,rock);ridge.castShadow=ridge.receiveShadow=false
  ridge.name='怪特之西山';group.add(ridge)
  const worldTop=R.westTop=top.clone().add(group.position)
  massif(o,group)
  const pines=[]
  for(let i=0;i<(low?5350:9800);i++){
   const u=n(i*3.179,7.13)*63-29,z=n(i*4.153,99)*29-7,x=u-.34*z
   const h=geology(x,z),w=.581+1.18*n(x+99,z-120)
   if(h<-11.7||abs(h-geology(x+.32,z))>.694||n(x*.521,z*.32)<.29)continue
   pines.push([x,h-w*.122,z,w,i%5===0||h>11])
  }
  copse(o,group,pines,false)
  if(river){
   R.riverTravel=travel=>{group.position.z=view[2]+travel;worldTop.copy(top).add(group.position)}
  }
 }

 function floodplain(o,woods,waves){
  const {region:R,mesh,scene,own,tex,low,uniforms}=o,boat=R.boat
  const sea=boat?-.355:-15.72
  const base=boat?-4:-36,dx=246,dz=boat?156:210
  const group=new T.Group();group.name='山下瀟水與陂池'
  scene.add(group)
  const middle=x=>base+4.11*sin(x*.074)+2.17*cos(x*.141)
  const radius=x=>(boat?28.76:6.42)+1.98*n(x*.084,-2)+1.876*cos(x*.245)
  const patch=(x,z)=>hypot(x*.74-4.7,z+19.6)-3.15+n(.29*x,.34*z)
  function terrain(x,z){
   let dist=abs(z-middle(x))-radius(x),side=n(x*.069,z*.093)
   if(!boat)dist=min(dist,patch(x,z))
   if(dist<0)return sea+.429*max(-5,dist)
   let ridges=side*5.82+1.38*noise(x*.18,z*.116)+.646*noise(x*.56,z*.581)
   let depth=.117+.437*dist+(.074+.104*dist)*ridges
   if(!boat){
    depth*=.452+.334*S(-19.,16.,z)+.334*S(-38.,-75.,z)
    depth*=1-.84*exp(-((z+23)**2)/64)
   }else depth*=.91
   return sea+min(2.94+6.29*side+1.18*n(x*.57,z*.5),depth)
  }
  const h=new T.PlaneGeometry(dx,dz,low?181:346,low?160:316).rotateX(-PI/2)
  const a=h.attributes.position,level=[]
  for(let i=0;i<a.count;i++){
   let x=a.getX(i),z=a.getZ(i)-11,y=terrain(x,z)
   const bank=max(abs(x)-112,abs(z+11)-dz*.5+11)
   const d=max(.0,abs(z-middle(x))-radius(x))
   if(!boat&&abs(x)<19&&z>-21&&z<15)y=min(y,court(x,z)-1+S(5.2,13.45,max(abs(x),-z))*88)
   // It is one watertight grid. Water is the exposed channel in that grid.
   level.push(y-sea);a.setXYZ(i,x,max(sea,y)-max(0,bank)**1.36,z)
  }
  h.setAttribute('level',new T.Float32BufferAttribute(level,1));h.computeVertexNormals()
  const field=new T.ShaderMaterial({
   uniforms:{...uniforms,canopy:{value:tex.canopy},stone:{value:tex.crag},tree:{value:tex.fernField??=woods()},swell:{value:tex.slope??=waves()}},
   vertexShader:`
    attribute float level;
    varying vec3 p,normal0,world;
    varying float bank;
    void main(){
     p=position;normal0=normal;bank=level;
     world=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
   fragmentShader:`
    varying vec3 p,normal0,world;
    varying float bank;
    uniform sampler2D stone,tree,swell,canopy;
    uniform vec3 radiant,mistTint;
    uniform float t;
    void main(){
     vec3 N=normalize(normal0);
     vec3 axis=pow(abs(N),vec3(3.0));axis/=max(.001,axis.x+axis.y+axis.z);
     vec3 f=p*vec3(.035,.041,.035);
     vec4 c=texture2D(stone,f.xy*2.28)*axis.z+texture2D(stone,f.xz*2.28)*axis.y+texture2D(stone,f.zy*2.28)*axis.x;
     vec4 leaf=texture2D(tree,p.xz*.086+c.rg*.018);
     vec3 e=normalize(cameraPosition-world);
     vec3 w=normalize(normal0+.98*vec3(leaf.r-.5,.017,leaf.g-.5));
     vec3 shore=mix(vec3(.029,.073,.031),vec3(.138,.127,.033),smoothstep(.13,.93,leaf.a+c.r*.46));
     vec3 leaves=texture2D(canopy,f.xy).rgb*axis.z+texture2D(canopy,f.zy).rgb*axis.x+texture2D(canopy,f.xz).rgb*axis.y;
     shore=mix(shore,leaves,.902)*(.531+.69*leaf.b);
     float border=smoothstep(.129,.917,bank+1.21*c.b+leaf.g*.25);
     float cliff=smoothstep(.288,.643,N.y+.294*leaf.r-.186*c.r);
     vec3 soil=mix(c.rgb*mix(.52,.806,border),shore,border*cliff);
     vec3 land=soil*(vec3(.37,.433,.62)+max(.0,dot(w,radiant))*vec3(1.54,1.494,1.34));
     vec2 v=texture2D(swell,p.xz*.18+vec2(.034*t,.01*t)).rg-.5;
     v+=(texture2D(swell,p.zx*.61+vec2(.004*t,-.018*t)).rg-.5)*.35;
     vec3 wave=normalize(vec3(v.x*.121,1.,v.y*.216));
     float glint=clamp(dot(reflect(-e,wave),radiant),0.,1.);
     vec3 river=mix(vec3(.039,.105,.093),vec3(.408,.547,.594),1.-smoothstep(.0,.754,e.y));
     river+=v.y*.047+pow(glint,114.)*vec3(1.37,1.04,.742);
     river=mix(river,vec3(.041,.083,.075),smoothstep(-2.61,.186,bank)*.73);
     vec3 col=mix(river,land,smoothstep(-.12,.066,bank));
     float dist=distance(cameraPosition,world);
     float fog=clamp(.024+.173*smoothstep(28.,111.,dist)+.103*smoothstep(37.,132.,dist),.0,.5);
     col=mix(col,mix(mistTint,vec3(.15,.237,.316),.49),fog);
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
    }`
  })
  // Boat water has its own wave geometry, reflection and oar ripples.
  if(boat)field.fragmentShader=field.fragmentShader.replace('vec4 c=','if(bank<-.085)discard; vec4 c=')
  const earth=mesh(h,field);earth.castShadow=earth.receiveShadow=false;group.add(earth)
  // Tree crowns along the water line. Each is a cluster of leaves, with its
  // base fixed into the bank above the water regardless of camera position.
  const points=[],tmp=new T.Object3D(),coast=[]
  for(let j=0;j<(low?2020:3870);j++){
   const x=72*noise(j*3.743,453),z=middle(x)+((j%4)?-1:1)*(radius(x)+.789+10.422*n(j*5.37,5.49))
   const y=terrain(x,z)
   if(y<sea+.061)continue
   const s=1.01+2.28*n(32.2,j*.689)
   points.push([x,y-s*.236,z,s,j%9===0])
  }
  copse(o,group,points,true)
  for(let j=-21;j<=21;j++){
   const x=j*3.36+cos(j*63.31),z=middle(x)-radius(x)
   if(j%7===0||n(j,.92)<.26)continue
   coast.push([j%4?2:3,x,sea-.461,z-.451,1.97+4.27*n(.973*j,3.16),.93+1.89*n(j*1.35,4.74),2.71+n(.31*j,22),sin(j*3.171)*.872,.033*cos(j),.135*sin(j)])
  }
  for(let j=0;j<(low?85:163);j++){
   const x=104*n(j*3.76,86)-52,z=middle(x)-radius(x)
   const w=.494+2.511*n(23,j*1.64)
   coast.push([2,x,sea-.269*w,z+1.416*noise(j*1.464,67),w*1.23,.246+w*.671,w*1.213,3.14*sin(j*1.389),.21*cos(j),.317*sin(j)])
  }
  formations(o,group,coast,true)
  if(boat){
   const move=R.riverTravel
   R.riverTravel=x=>{move(x);group.position.z=x}
  }
  if(!boat){
   // A pocket of lotus leaves on the lower pond, mentioned in 西亭記.
   const disc=own(new T.CircleGeometry(1,9,0,5.83))
   const pads=own(new T.InstancedMesh(disc,own(new T.MeshLambertMaterial({side:T.DoubleSide})),111))
   for(let j=0;j<111;j++){
    let a=j*2.39996323,r=sqrt(n(j*.877,7.42))*2.176
    tmp.position.set(6.33+1.2*r*sin(a),sea+.008+.027*n(j*.386,.7),-19.69+r*cos(a))
    tmp.rotation.set(-PI*.5+.067*sin(j),.08*cos(a),a)
    tmp.scale.setScalar(.089+n(.21,j*.476)*.167);tmp.updateMatrix()
    pads.setMatrixAt(j,tmp.matrix);pads.setColorAt(j,new T.Color(j%6===0?0xb3af56:j%2?0x71853b:0x546d36))
   }
   group.add(pads);R.pond=V(6.33,sea,-19.69)
  }
 }

 function bamboo(o){
  const {mesh,own,scene,region:R,stamp,tex,low,uniforms}=o
  let seed=73249129
  const rand=(a,b)=>a+((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)*(b-a)
  const rough=R.surface
  R.surface=(x,z)=>step(x,z,rough)
  o.E.ground=R.surface
  // Dress the cut face of five steps with scan-mapped weathered stone.
  const stone=new T.MeshStandardMaterial({map:tex.crag,normalMap:tex.cragN,normalScale:new T.Vector2(.53,.53),color:0xb6b1a3,roughness:.85})
  for(let i=0;i<5;i++){
   for(let j=0;j<3;j++){
    const w=1.102+.0067*i,z=5.244+i*.36
    let g=new T.BoxGeometry(w-.003,.734-i*.105,.373,3,1,2),uv=g.attributes.uv
    for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*.663+j*.346-.22*i,uv.getY(k)*.302-.13*i)
    let m=mesh(g,stone,(j-1)*w,-.4725-i*.0525,z)
    m.rotation.z=.0009*sin(i+4*j)
   }
  }
  for(let s of [-1,1]){
   const trim=mesh(new T.BoxGeometry(.214,.246,1.996),stone,s*1.764,-.273,5.932)
   trim.rotation.x=.286
   mesh(new T.BoxGeometry(.263,.433,.262),stone,s*1.756,-.46,6.95)
  }

  // Stalk and blades are true geometry, modelled in metres. Dark nodes alternate
  // with a pale ring and slightly flared sheath. Flexible leaf branches sway.
  function shape(foliage){
   const pos=[],row=[],index=[],tint=[],uv=[]
   let count=0
   const vertex=(x,y,z,color,u,v)=>{pos.push(x,y,z);tint.push(color.r,color.g,color.b);uv.push(u,v);return count++}
   const pattern=(y,phase)=>V(.039*sin(y*.916+phase)+.18*(y/7)**2,y,.024*cos(phase+y*.59)-.19*(y/7)**3)
   const stalk=V(0,1,0)
   function pole(a,b,r,d,c,t=6){
    const ax=b.clone().sub(a).normalize(),u=V(0,0,1).cross(ax).normalize(),v=ax.clone().cross(u).normalize()
    const base=count
    for(let k=0;k<=t;k++){
     const w=k/t*PI*2,dir=u.clone().multiplyScalar(cos(w)).addScaledVector(v,sin(w))
     for(let j of [0,1]){
      let p=(j?b:a).clone().addScaledVector(dir,j?d:r)
      const q=c.clone().multiplyScalar(.83+.18*n(k*.86,p.y))
      vertex(p.x,p.y,p.z,q,k/t,p.y)
     }
     const i=base+2*k
     if(k)index.push(i-2,i,i+1,i-2,i+1,i-1)
    }
   }
   const nodes=16
   if(!foliage){
    for(let j=0;j<nodes;j++){
     let a=j*.46,b=a+.46,r=.044-.031*(j/nodes)**2
     let hue=new T.Color(j%4===2?0x747849:0x727b48)
     pole(pattern(a-.003,0),pattern(b-.027,0),r*.97,r*.959,hue,low?5:10)
     pole(pattern(b-.031,0),pattern(b-.017,0),r*.969,r*1.06,new T.Color(0xada878),low?5:10)
     pole(pattern(b-.017,0),pattern(b+.003,0),r*1.08,r*.94,new T.Color(0x464932),low?5:10)
    }
   }else{
    for(let j=0;j<(low?10:21);j++){
     const start=pattern(2.285+.46*(j%11),0)
     const theta=2.414*j+sin(j),a=V(sin(theta),0,cos(theta)),b=V(a.z,0,-a.x)
     let len=.522+.838*n(j*3.63,6)
     const end=start.clone().addScaledVector(a,len).addScaledVector(stalk,rand(.26,.72))
     const mid=start.clone().lerp(end,.43).addScaledVector(stalk,.114)
     pole(start,mid,.0078,.0056,new T.Color(0x7c7956),3)
     pole(mid,end,.0056,.0016,new T.Color(0x70683a),3)
     for(let l=0;l<(low?10:23);l++){
      const s=l%2?1:-1,k=rand(.05,1.074),w=rand(.014,.037)
      let origin=mid.clone().lerp(end,k),size=rand(.14,.378)
      const leaf=a.clone().multiplyScalar(rand(.27,.92)).addScaledVector(b,.77*s).addScaledVector(stalk,rand(-.93,.19))
      const cross=V(-leaf.z,rand(-1.7,1.7),leaf.x).normalize()
      const col=new T.Color().setHSL(rand(.188,.277),rand(.34,.54),rand(.144,.341))
      const b0=vertex(origin.x,origin.y,origin.z,col,.5,0)
      for(let i=0;i<2;i++){
       const u=.37+.29*i,p=origin.clone().addScaledVector(leaf,u*size).addScaledVector(stalk,(.079*sin(u*PI)-.138*u*u)*size)
       for(let d of [-1,1]){
        const q=p.clone().addScaledVector(cross,d*w*(1-.32*i))
        vertex(q.x,q.y,q.z,col.clone().multiplyScalar(1+d*.067),d<0?0:1,u)
       }
      }
      const tip=origin.clone().addScaledVector(leaf,size).addScaledVector(stalk,-size*.241)
      vertex(tip.x,tip.y,tip.z,col,.5,1)
      index.push(b0,b0+2,b0+1,b0+1,b0+2,b0+4,b0+1,b0+4,b0+3,b0+3,b0+4,b0+5)
     }
    }
   }
   const g=new T.BufferGeometry()
   for(const [key,data,size]of [['position',pos,3],['color',tint,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
   g.setIndex(index);g.computeVertexNormals()
   return own(g)
  }
  const plants=[]
  const sprout=(x,z)=>{
   const y=rough(x,z)
   if(y<-12.2||z<-4.72&&abs(x)<6.7||max(abs(x),abs(z))<6.71)return
   if(abs(x)<2.94&&z>4.15||x>0&&z>7.3&&z<16.3&&abs(x-(z-5)*.597)<2.9)return
   const s=rand(.73,1.41)
   const m=new T.Object3D()
   m.position.set(x,y-.21,z);m.rotation.set(rand(-.134,.13),rand(0,6.28),rand(-.087,.122));m.scale.set(rand(.62,1.01)*s,s,s)
   m.updateMatrix()

   plants.push([m.matrix,new T.Color().setScalar(rand(.46,1.12))])
   o.occlude(x,z,.507,.714)
  }
  for(let s of [-1,1]){
   for(let j=0;j<10;j++){
    let x=s*rand(3.23,8.37),z=rand(7.25,22.86)
    for(let k=0;k<5;k++)sprout(x+rand(-1.16,1.11),z+rand(-1.13,1.24))
   }
   for(let j=0;j<16;j++)sprout(s*rand(6.83,11.5),rand(-7.89,6.91))
   for(let j=0;j<9;j++)sprout(s*rand(1.45,7.5),rand(21.59,23.68))
  }
  for(let leaf of [0,1]){
   const m=own(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
   m.customProgramCacheKey=()=>leaf?'bamboo-crowns':'bamboo-culms'
   m.onBeforeCompile=s=>{
    s.uniforms.breeze=uniforms.t
    s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
     transformed.x+=.076*smoothstep(.14,7.2,position.y)*sin(breeze*1.016+p.z*.292);
     `+(leaf?'transformed.z+=.022*uv.y*sin(3.66*breeze+position.y*4.812+p.x*.388);':''))
   }
   const all=own(new T.InstancedMesh(shape(leaf),m,plants.length))
   if(!leaf)for(let [m] of plants)o.solids.push(['bamboo',all.geometry,m])
   all.name=leaf?'細竹葉':'竹節與竹稈'
   all.receiveShadow=all.castShadow=true
   plants.forEach(([p,c],j)=>{all.setMatrixAt(j,p);all.setColorAt(j,c)})
   scene.add(all)
  }
  // Mossy stones and autumn brush grow clear of the stair opening.
  for(let i=0;i<524;i++){
   const x=rand(-10.6,10.6),z=rand(-9.83,23.1)
   if(abs(x)<6.2&&z<6.28&&z>-5.81||z>4&&abs(x-R.trail(z))<1.54)continue
   const y=rough(x,z)
   if(y<-9.75)continue
   if(i%6===0){
    const k=rand(.166,.538)
    stamp(i%3?'rock':'slate',x,y-.14*k,z,[k,k*.544,k],rand(-3,3),0xb9bcad)
    o.occlude(x,z,k*1.2,.52)
   }else stamp(i%7===0?'bramble':i%5===0?'fern':i%3===1?'grass':'tuft',x,y-.038,z,rand(.62,1.59),rand(-3,3),0xb5ba8b)
  }
  for(let j=-5;j<=5;j++)o.occlude(j,5.19,.95,.755)
 }
 function create(o,woods,slope){
  range(o,woods,slope)
  if(o.region.i!==5)floodplain(o,woods,slope)
  if(o.region.hill)bamboo(o)
 }
 return {court,step,courtBounds,create}
})()

