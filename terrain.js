// Physical space is in metres. Markers use the very same surface function as the feet.
const Landscape=(()=>{
const T=THREE,{PI,sin,cos,max,min,abs,hypot,pow,exp,floor,sqrt}=Math
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=x=>x*x*(3-2*x),smooth=(a,b,x)=>ease(clamp((x-a)/(b-a)))
const fract=x=>x-floor(x)
function cell(x,z){
 let h=Math.imul(x,374761393)+Math.imul(z,668265263)|0
 h=Math.imul(h^(h>>>13),1274126177)
 return ((h^(h>>>16))>>>0)/4294967295
}
function noise(x,z){
 const ix=floor(x),iz=floor(z),u=ease(x-ix),v=ease(z-iz)
 return mix(mix(cell(ix,iz),cell(ix+1,iz),u),mix(cell(ix,iz+1),cell(ix+1,iz+1),u),v)
}
// The old circuit climbs the ridge on the left, then descends to the spring.
// On the summit the trail rounds the outcrop clockwise until it reaches the mat.
const targets=[
 [-.37,6.12],[-13.34,2.38],[-.19,-3.13],[-3.6,-9.11],[-1.81,-10.52],[-4.05,-4.06],
 [0,-2.89],[.04,-1.58],[-.3,-1.62],[-3.17,1.96],[-4.97,-6.58],[4.74,-6.61],[7.58,2.58],[-1.9,-2.23],[3.26,-1.85],[0,.25]
]
const names=['永州山林','山外遠眺','法華西亭','湘江渡舟','染溪谷口','西山絕頂','燈下書齋']
const zones=[0,0,0,0,0,1,2,3,4,5,5,5,5,5,5,6]
function stage(i){
 const zone=zones[i],forest=zone===0||zone===4,hall=zone===2||zone===6,boat=zone===3,peak=zone===1||zone===5
 const hill=zone===2,mountain=zone>=1&&zone<=3
 const start=zones[i-1]===zone?targets[i-1]:[[-.77,15.93],[4.33,8.66],[.38,19.64],[.36,2.61],[-.15,10.24],[2.54,13.61],[.5,3.62]][zone]
 const [x,z]=targets[i],radius=boat?.77:hall?.91:1.21
 const [width,front,back]=[[15.39,-15.24,16.78],[8.9,-7.91,9.62],[5.66,-4.17,20.39],[.99,-3.54,3.33],[8.55,-10.8,11.48],[9.35,-8.98,14.6],[4,-4,4.08]][zone]
 const fords=forest?(zone===0?[12.38,-7.38]:[7.72,-6.38]):[]
 const crossing=(x,z,r=0)=>fords.some(at=>abs(z-at)<1.18+r&&abs(x-curve(at))<3.64+r)
 const origin=zone===0?[-.77,15.93]:zone===4?[-.15,10.24]:start
 const center=forest?[-2.1,-10.68]:[0,-3.26]
 let obstacles=[]
 function bound(x,z){
  x=clamp(x,-width,width);z=clamp(z,front,back)
  if(hill)return West.courtBounds(x,z)
  if(peak){
   let k=hypot(x,z*.98)
   if(z<0&&k>width){x*=width/k;z*=width/k}
   if(z>4){let a=width-(z-4)*.48;x=clamp(x,-a,a)}
  }
  if(boat){
   const edge=(.97-.14*max(0,-z-1.65))
   x=clamp(x,-edge,edge)
  }
  return [x,z]
 }
 function curve(z){return(zone===4?3.46:3.96)+sin(.426*z-.1)*1.24+cos(.77*z)*.31}
 function riverWidth(z){return 1.27+sin(.86*z)*.137+.34*noise(z*.45,3.1)}
 function trail(z){return hill?1.52*sin(.246*(z-6.5)):forest?(zone===4?sin(z*.53)*.55:-.92-cos(.63*z-.15)*1.06):sin(z*.63+.62)*1.04}
 // The ascent, ridge and return are cut into the hillside before any trees
 // or boulders are planted. The same curves paint the exposed, worn earth.
 function circuit(x,z){
  if(zone!==0||x>1.72||x< -15.5)return 20
  const up=abs(z-6.17-.30*x-.316*sin(x*1.12))
  const down=abs(z+3.23-1.40*sin(.255*x)+.025*x)
  const rim=abs(x+13.33+.33*sin(z*.55))+max(0,abs(z)-2.65)
  return min(up,down,rim)+max(0,x+.24,-x-13.4)
 }
 // The far bank has its own footpath, joining the two shallows. On the
 // opposite ridge a short fork reaches the stand of trees above the creek.
 const eastern=z=>zone===0?11.27+1.43*sin(.337*z+.623):7.43+.308*sin(.767*z-.27)
 const western=z=>zone===0?-13.19-.66*sin(.38*z+.63):-6.22+.61*sin(.49*z)
 function fork(x,z){
  if(!forest)return 20
  if(x>3.81){
   const dx=x-eastern(z)
   const line=abs(dx)+max(0,abs(z)-(zone===0?12.21:7.21))
   const link=min(abs(z-fords[0]),abs(z-fords[1]))+max(0,dx,5.12-x)
   return min(line,link)
  }
  if(x<-2.01){
   const dx=x-western(z)
   const line=abs(dx)+max(0,abs(z)-(zone===0?11.3:7.1))
   const link=zone===0?abs(z+11.4)+max(0,-dx,x+8.93):abs(z-8.29)+max(0,-dx,x+2.94)
   return min(line,link)
  }
  return 20
 }
 function landY(x,z){
  if(hill)return West.step(x,z)
  if(boat||hall)return 0
  let w=noise(.27*x,.32*z)-.5,med=noise(1.22*x,1.13*z)-.5,fine=noise(5.7*x,6.76*z)-.5
  const d=abs(x-trail(z)),rough=.048*med+.033*fine+.028*sin(z*1.54+x*.41),flat=hypot((x-center[0])*.82,z-center[1])
  if(peak){
   let u=min(1,abs(x)*.118),k=hypot(x,z*.98)
   const cliff=pow(max(0,z<0?k-9.5:abs(x)+.39*max(0,z-5)-9.82),1.45)
   let edge=-1.42*cliff
   let rise=zone===1?-.044*z:-.268*max(0,z-.75)-.071*max(0,z-7)
   let slope=.64*exp(-((x+6.9)**2+(z-2.26)**2)/13)
   const elev=rise+rough+w*(.205+.68*u)+.08*med+slope+edge+.15*max(0,d-1)*smooth(5,11,z)
   return zone===5?mix(.023,elev,smooth(1.62,2.74,flat)):elev
  }
  let bank=abs(x-curve(z))-riverWidth(z)
  let path=.2*sin(z*.44-.6)+.172*cos(z*.66+1)-.052+.036*noise(x*1.16,z*.73)
  let hillside=smooth(1.5,5,d)*(.26+w*.97+med*.2)+.22*max(0,x-6)
  hillside-=smooth(1.5,5,d)*(w*.79+med*.18)*(1-smooth(.61,1.9,fork(x,z)))
  if(zone===0){
   const road=1-smooth(.69,2.06,circuit(x,z))
   hillside=mix(hillside,.263*smooth(1.5,5,d),road*.86)
   const face=smooth(3.24,14.8,-x)
   hillside+=face*(4.36+.364*sin(.435*z-.32)+.25*w)+.084*max(0,-x-12.2)
   hillside+=.45*exp(-((x+8)**2+(z+8.61)**2)*.042)
  }else hillside+=.234*max(0,-x-6)
  if(zone===4)hillside+=.225*max(0,-z-2.42)*smooth(.02,3,bank)
  const perimeter=zone===0?smooth(15.74,21.84,max(abs(x),abs(z))):smooth(11.8,19.4,max(abs(x)*1.19,abs(z)))
  let soil=path+hillside+w*.175+rough+perimeter*(1.48+3.81*noise(.26*x,.269*z))
  const creek=-.97+.09*med+.074*fine+.23*smooth(-.94,-.09,bank)
  const y=mix(creek,max(-.442,soil),smooth(-.27,1.09,bank+med*.19))
  const rise=1.69*smooth(4.76,9.04,-z)*(1-smooth(.12,1.72,x))
  return zone===0?mix(.033,y,smooth(1.73,2.86,flat))+rise:y
 }
 const platforms=targets.map(([x,z],j)=>[x,z,zones[j]===zone?landY(x,z):null])
 // A short line of rounded, weathered rock outcrops forms a natural
 // crossing. This changes the rendered land itself, including its normals.
 function ford(x,z,y){
  for(const at of fords){
   const u=abs(z-at)
   if(u>1.69)continue
   const bx=x-curve(at),a=abs(bx)
   if(a>4.62)continue
   const d=abs(z-at+.092*sin(bx*2.1))
   const islands=.031*sin(8.9*bx+.47*sin(7.1*z))+.009*sin(x*7.3+z*12)
   const ledge=-.473+islands+.067*a+.094*max(0,a-1.01)
   const l=smooth(1.32,3.88,a)
   const shore=mix(ledge,max(ledge,min(y,ledge+.275*(a-1.32))),l)
   const bank=mix(y,shore,(1-smooth(3.11,4.37,a))*(1-smooth(.546,1.41,d)))
   return mix(bank,max(y,ledge),(1-smooth(.566,.957,d))*(1-smooth(1.52,2.33,a)))
  }
  return y
 }
 function height(x,z){
  let y=landY(x,z)
  if(!hall&&!boat&&hypot(x-center[0],z-center[1])>1.55)for(let [a,b,h] of platforms){
   if(h===null)continue
   const d=(a-x)**2+(b-z)**2
   if(d<5.76)y=mix(h,y,.25+.75*smooth(.15,5.76,d))
  }
  return forest?ford(x,z,y):y
 }
 const pos={x:start[0],z:start[1],yaw:Math.atan2(start[0]-x,start[1]-z),pitch:0}
 const dist=hypot(pos.x-x,pos.z-z)
 pos.pitch=clamp(Math.atan2(height(x,z)-height(pos.x,pos.z)-1.02,dist),-.36,.24)
 return {i,zone,name:names[zone],forest,hall,hill,mountain,boat,peak,center,radius,targets,zones,goal:{x,y:height(x,z),z},pos,front,back,width,bound,curve,riverWidth,trail,height,surface:height,obstacles,fords,crossing,origin,circuit,fork,eastern,western}
}
function data(tex){
 let c=document.createElement('canvas');c.width=256;c.height=256
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(tex.image,0,0,256,256)
 const a=ctx.getImageData(0,0,256,256).data
 return (x,z)=>a[((floor(x*256)&255)+((floor(z*256)&255)<<8))*4]/255
}
// Height-field ambient occlusion. Compact shadows beneath stone, root and plant
// instances complement the large moving shadows cast by the sun.
function bounce(o){
 const n=512,u=n/48,buf=new Uint8Array(n*n)
 buf.fill(255)
 o.occlude=(x,z,r,intensity,ratio=1)=>{
  const a=n*.5+u*x,b=n*.5+u*z,t=max(1,r*u),v=t*ratio
  for(let j=max(0,floor(b-v));j<min(n,b+v);j++)for(let i=max(0,floor(a-t));i<min(n,a+t);i++){
   const w=1-((j-b)/v)**2-((i-a)/t)**2
   if(w>0)buf[i+n*j]=max(48,Math.round(buf[i+n*j]*(1-intensity*w*w)))
  }
 }
 const map=o.own(new T.DataTexture(buf,n,n,T.RedFormat))
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 o.contactMap=map
}
// A chapter revisits the same height field. Keep one triangle mesh and its
// exact sampling function alive across shot changes, releasing it on travel.
function reliefMesh(R,low,keys,scale,tex){
 const {peak,forest,curve,riverWidth,trail,height}=R
 const W=peak?37:forest?48:40,H=peak?42:48
 const size=low?126:336
 const g=new T.PlaneGeometry(W,H,size,Math.round(H*size/W)).rotateX(-PI/2),P=g.attributes.position,uv=g.attributes.uv,colors=[]
 const depths=keys.map(k=>data(tex[k+'H']))
 const [cx,cz]=R.center
 for(let i=0;i<P.count;i++){
  const x=P.getX(i),z=P.getZ(i),y=R.hill?West.court(x,z):height(x,z),n=noise(x*.62,z*.52),p=noise(2.75*x,2.6*z)
  const d=abs(x-trail(z)),k=hypot(x,z)
  let w1,w2,w3
  if(forest){
   let bank=abs(x-curve(z))-riverWidth(z)
   w1=max(1-smooth(.55,1.7,d+.53*p-.32*n),.85*(1-smooth(.19,.968,R.fork(x,z)+.41*p-.32*n)))
   if(R.zone===0&&x<.1){
    const camp=abs(x+1.923+.264*(z+6.8)*(-1))+.97*max(0,abs(z+7)-3.8)
    w1=max(w1,1-smooth(.415,1.36,min(R.circuit(x,z),camp)+.423*p-.38*n))
   }
   w2=1-smooth(.08,.95,bank+.4*(p-.5))
   w3=1-smooth(-.56,.28,bank+.36*(n-.5))
   for(const at of R.fords)w3=max(w3,(1-smooth(.39,.93,abs(z-at)+.19*n))*(1-smooth(1.6,3.54,abs(x-curve(at)))))
  }else{
   w1=smooth(.26,.88,n-.12+p*.21+smooth(7.5,13,k)*.31)
   w2=smooth(1.37,2.1,1.64*noise(.242*x,.231*z)+.6*p)*.76
   w3=(1-smooth(.36,1.66,d+p*.69))*smooth(-1,7,z)*.72
  }
  let dh=depths[0](x*scale[0],z*scale[0])
  for(let j=1;j<4;j++)dh=mix(dh,depths[j](x*scale[j],z*scale[j]),[w1,w2,w3][j-1])
  const mask=smooth(1.55,2.86,hypot((x-cx)*.82,z-cz))
  const v=y+mask*(dh-.48)*(R.hill?.068*smooth(6.95,8.43,max(abs(x),abs(z))):peak?.143:.082)
  P.setY(i,v)
  uv.setXY(i,x,z);colors.push(w1,w2,w3)
 }
 g.setAttribute('blend',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 // Sample the exact triangle under a foot, including the displaced scan.
 // The shared diagonal of each PlaneGeometry cell is (0,1) to (1,0).
 const rows=g.parameters.heightSegments,stride=size+1
 const surface=(x,z)=>{
  const a=clamp((x/W+.5)*size,0,size-.00001)
  const b=clamp((z/H+.5)*rows,0,rows-.00001)
  const u=a-floor(a),v=b-floor(b),idx=floor(a)+stride*floor(b)
  const ne=P.getY(idx+1),sw=P.getY(idx+stride)
  return u+v<=1?P.getY(idx)*(1-u-v)+ne*u+sw*v:
   P.getY(idx+stride+1)*(u+v-1)+ne*(1-v)+sw*(1-u)
 }
 return {zone:R.zone,low,g,surface}
}
function land(o){
 const {tex,region:R,E,low}=o,{forest}=R
 const keys=forest?['earth','path','mud','pebbles']:['cliff','crag','earth','path']
 const scale=forest?[.303,.469,.44,.592]:[.255,.38,.26,.43]
 if(E.relief?.zone!==R.zone||E.relief.low!==low){
  E.relief?.g.dispose()
  E.relief=reliefMesh(R,low,keys,scale,tex)
 }
 const {g,surface}=E.relief
 R.surface=E.ground=surface
 let mat=new T.MeshStandardMaterial({map:tex[keys[0]],normalMap:tex[keys[0]+'N'],roughness:.91,side:T.DoubleSide})
 mat.customProgramCacheKey=()=>String(forest)+'x'+Number(low)
 // All four surfaces are shaded using their own scan, normal, and packed AO/roughness.
 mat.onBeforeCompile=sh=>{
  sh.uniforms.contactField={value:o.contactMap}
  let v=['uniform sampler2D contactField;'],map=['vec2 coord = vMapUv;'],normal=[],meters=scale.map(v=>v.toFixed(4))
  sh.vertexShader='attribute vec3 blend; varying vec3 bWeights; varying vec3 loc;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbWeights=blend;loc=position;')
  for(let j=0;j<4;j++){
   for(let su of ['', 'N','A']){
    if(!j&&su!=='A')continue
    const u='layer'+su+j
    sh.uniforms[u]={value:tex[keys[j]+su]};v.push('uniform sampler2D '+u+';')
   }
   map.push('vec2 p'+j+'= coord*'+meters[j]+';')
   const al='texture2D('+(j?'layer'+j:'map')+',p'+j+').rgb'
   const nm='texture2D('+(j?'layerN'+j:'normalMap')+',p'+j+').xyz'
   const arm='texture2D(layerA'+j+',p'+j+').rg'
   if(j===0){map.push('vec3 soil='+al+'; vec2 ocR='+arm+';');normal.push('vec3 mapN='+nm+';')}
   else{
    const factor='bWeights.'+'xyz'[j-1]
    map.push('soil=mix(soil,'+al+','+factor+');ocR=mix(ocR,'+arm+','+factor+');')
    normal.push('mapN=mix(mapN,'+nm+','+factor+');')
   }
  }
  let common='varying vec3 bWeights; varying vec3 loc;\n'+v.join('\n')+'\n'
  map.push('float wet='+(forest?'1.-smoothstep(-.74,-.44,loc.y)':'0.')+';')
  map.push(`
   float contact=texture2D(contactField,loc.xz/48.+.5).r;
   float steep=1.-abs(normalize(cross(dFdx(loc),dFdy(loc))).y);
   vec2 steepUV=vec2(loc.z,loc.y)*.448;
   vec3 bank=texture2D(layer2,steepUV).rgb;
   soil=mix(soil,bank,smoothstep(.13,.69,steep)*.78);
   vec3 cavity=mix(vec3(.071,.111,.132),vec3(1.,.976,.939),contact);
   vec3 small=texture2D(map,loc.xz*1.197).rgb;
   float grit=clamp((dot(small,vec3(.3,.55,.15))-.11)*1.21,-.16,.23);
   float closeup=1.-smoothstep(1.3,6.,length(vViewPosition));
   soil*=1.+grit*closeup;
   diffuseColor.rgb*=soil*(.54+.46*ocR.r)*cavity*mix(vec3(.875,.935,1.),vec3(.38,.46,.504),wet);`)
  normal.push('mapN=mapN*2.-1.;mapN.xy*=vec2(1.17,1.17);normal=normalize(tbn*mapN);')
  sh.fragmentShader=common+sh.fragmentShader.replace('#include <map_fragment>',map.join('\n')).replace('#include <normal_fragment_maps>',normal.join('\n')).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(.26+.73*ocR.g,.52,.99),.21,wet);')
 }
 const terrain=new T.Mesh(g,o.own(mat));terrain.receiveShadow=true;o.scene.add(terrain)
}
// Periodic spectrum. Orthogonal gravity waves have different wavelengths and speeds.
// Packing their slope into a repeatable normal field avoids evaluating waves per pixel.
function swell(){
 const n=256,buf=new Uint8Array(n*n*4)
 const dx=new Float32Array(n*n),dz=dx.slice()
 for(let j=0;j<56;j++){
  const angle=(cell(j,8)-.5)*2.91,fr=3+Math.round(53*cell(11,j)**2.3)
  const fx=Math.round(fr*sin(angle)),fz=Math.round(fr*cos(angle))
  const phases=Array.from({length:n},(_,i)=>sin((i/n+cell(j,54))*2*PI)*(.27+.74*cell(j,2))*.85/sqrt(fr))
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let d=phases[(x*fx+y*fz)&255],m=x+n*y
   dx[m]+=d*sin(angle);dz[m]+=d*cos(angle)
  }
 }
 for(let i=0;i<n*n;i++){
  buf[i*4]=clamp(127+dx[i]*74,0,255);buf[i*4+1]=clamp(127+dz[i]*74,0,255)
  buf[i*4+2]=cell(i,23)*255;buf[i*4+3]=255
 }
 let t=new T.DataTexture(buf,n,n);t.wrapS=t.wrapT=T.RepeatWrapping
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true
 return t
}
function water(o){
 const {region:R,mesh,tex,gl,cam,scene,own,low,uniforms,skyfn,shadow}=o
 const {boat,curve,riverWidth}=R,level=boat?-.355:-.64
 let g
 if(boat){
  g=new T.PlaneGeometry(154,148,88,86);g.rotateX(-PI/2)
 }else{
  g=new T.PlaneGeometry(1,47,16,224);g.rotateX(-PI/2)
  const a=g.attributes.position
  for(let j=0;j<a.count;j++){
   let z=a.getZ(j);a.setX(j,curve(z)+a.getX(j)*2*(riverWidth(z)+.73))
  }
 }
 let usingMirror=!low,mirror=usingMirror?own(new T.WebGLRenderTarget(boat?736:544,boat?398:308,{type:T.UnsignedByteType,depthBuffer:true})):null
 const mirrorCam=new T.PerspectiveCamera(),projection=new T.Matrix4(),ripples=new T.Vector4(0,0,-20,0)
 const u={...uniforms,waves:{value:tex.slope??=swell()},foot:{value:ripples},spring:{value:new T.Vector3()},reflected:{value:mirror?.texture??null},mirrorProj:{value:projection},mirrorStrength:{value:0}}
 const m=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:u,
  vertexShader:`uniform float t;varying vec3 point;void main(){
    vec3 p=position;
    p.y+=${boat?'.029':'.007'}*(sin(1.17*p.x + 1.69*p.z + t*.86)+ .31*sin(3.83*p.z-2.67*p.x-1.14*t));
    point=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
  }`,
  fragmentShader:skyfn+`
   varying vec3 point;
   uniform vec4 foot;uniform vec3 spring;
   uniform sampler2D waves,reflected;uniform mat4 mirrorProj;uniform float mirrorStrength;
   void main(){
    vec3 v=normalize(point-cameraPosition);
    vec2 q=point.xz;
    vec2 flow=vec2(.018,${boat?'-.034':'-.101'})*t;
    vec2 h=(texture2D(waves,.174*q+flow*.4).xy-.5)*.24;
    h+=(texture2D(waves,q*.491-flow.yx*.52).rg-.5)*.124;
    h+=(texture2D(waves,q*1.087+flow*.98+h*.35).rg-.5)*.088;
    vec2 d=q-foot.xy;float r=length(d),age=t-foot.z;
    float stepwave=sin(44.*r-14.*age)*exp(-pow(abs(r-age*.97)*5.2,2.))*max(0.,1.-age*.6)*foot.w;
    h+=stepwave*.22*d/(.012+r);
    vec2 splash=q-spring.xy;
    float radius=length(splash);
    float scatter=spring.z*(1.-smoothstep(.08,.67,radius));
    h+=scatter*.235*splash/(.017+radius)*sin(radius*62.-15.*t);
    vec3 n=normalize(vec3(h.x,1.,h.y));
    vec3 w=reflect(v,n);
    float fresnel=pow(clamp(1.+dot(v,n),0.,1.),4.1);
    vec3 ref=env(w);
    ${usingMirror?`vec4 mir=mirrorProj*vec4(point,1.);
     vec2 uv=mir.xy/max(.001,mir.w)*.5+.5;
     uv+=h*.31;
     float edge=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
     ref=mix(ref,texture2D(reflected,uv).rgb,mirrorStrength*smoothstep(.0,.075,edge));`:''}
    vec3 tint=${boat?'vec3(.029,.099,.102)':'vec3(.017,.103,.097)'};
    vec3 c=mix(tint,ref,.24+fresnel*.68);
    c+=vec3(.57,.74,.765)*scatter*scatter*clamp(abs(h.y)*3.1,.0,1.);
    float sparkle=pow(clamp(dot(w,radiant),0.,1.),475.)*(1.-dusk);
    c+=vec3(1.,.76,.48)*(sparkle*4.+.035*max(0.,n.z*6.));
    float dist=distance(point,cameraPosition);
    float alpha=${boat?'.93':'.36'}+fresnel*.55+min(.5,sparkle);
    alpha+=scatter*.43;
    ${boat?`alpha*=1.-smoothstep(64.,73.,dist);
    float wake=exp(-pow(abs(abs(q.x)-1.37-.14*max(0.,q.y-1.))*5.,2.))*smoothstep(-6.,-2.,q.y)*(1.-smoothstep(2.,11.,q.y));
    c+=vec3(.26,.42,.45)*wake*smoothstep(.01,.081,abs(h.y));`:''}
    gl_FragColor=vec4(c,clamp(alpha,0.,1.));
    #include <colorspace_fragment>
   }`
 })
 let plane=mesh(g,m,0,level,0);plane.castShadow=plane.receiveShadow=false;plane.renderOrder=2
 // Test the curved stream itself, rather than the bounding sphere that spans
 // the entire valley. Do not render a second forest when looking away.
 const frustum=new T.Frustum(),screen=new T.Matrix4(),tiles=[]
 const P=g.attributes.position,columns=g.parameters.widthSegments+1,rows=g.parameters.heightSegments
 const count=boat?rows:8
 for(let n=0;n<rows;n+=count){
  const tile=new T.Box3(),q=new T.Vector3()
  for(let k=n;k<=min(n+count,rows);k++){
   tile.expandByPoint(q.fromBufferAttribute(P,k*columns))
   tile.expandByPoint(q.fromBufferAttribute(P,k*columns+columns-1))
  }
  tile.min.y=level-.047;tile.max.y=level+.047;tiles.push(tile)
 }
 o.E.water={plane,level,ripples,u}
 o.before.push(function(t,p,film){
  frustum.setFromProjectionMatrix(screen.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  u.mirrorStrength.value=0
  plane.visible=tiles.some(box=>frustum.intersectsBox(box))
  if(!plane.visible)return
  if(!boat&&!film&&R.height(p.x,p.z)<level&&t-ripples.z>.32&&hypot(ripples.x-p.x,ripples.y-p.z)>.28)ripples.set(p.x,p.z,t,1)
  if(!mirror||cam.position.y<level+.012)return
  // Reflect the real camera and clip at the waterline in the reflected projection.
  const look=cam.getWorldDirection(new T.Vector3()),up=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion)
  look.y*=-1;up.y*=-1
  mirrorCam.position.copy(cam.position);mirrorCam.position.y=2*level-cam.position.y
  mirrorCam.up.copy(up);mirrorCam.lookAt(look.add(mirrorCam.position))
  mirrorCam.updateMatrixWorld(true);mirrorCam.projectionMatrix.copy(cam.projectionMatrix)
  let clip=new T.Plane(new T.Vector3(0,1,0),-level).applyMatrix4(mirrorCam.matrixWorldInverse)
  let v=new T.Vector4(...clip.normal.toArray(),clip.constant),a=mirrorCam.projectionMatrix.elements
  const b=new T.Vector4((Math.sign(v.x)+a[8])/a[0],(Math.sign(v.y)+a[9])/a[5],-1,(1+a[10])/a[14])
  const angle=v.dot(b)
  if(angle<.0001)return
  v.multiplyScalar(2/angle);a[2]=v.x;a[6]=v.y;a[10]=v.z+1-.003;a[14]=v.w
  projection.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse)
  const prev=gl.getRenderTarget()
  plane.visible=false
  try{
   gl.setRenderTarget(mirror);gl.render(scene,mirrorCam);u.mirrorStrength.value=.86
  }finally{
   gl.setRenderTarget(prev);plane.visible=true
  }
 })
}
// 248-unit illustrated aerial relief of the Xiaoshui basin. Scale is compressed
// and the elevations exaggerated. Source elevations and channel: source/hunan.py.
// Sub-pixel crowns are a repeatable microrelief, lit by the moving sun.
function woodland(){
 const n=512,count=n*n,arr=new Float32Array(count),color=new Float32Array(count)
 let seed=90608
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const idx=(x,y)=>(x&511)+((y&511)<<9)
 for(let i=0;i<7110;i++){
  let x=random()*n,y=random()*n,r=1.69+random()**.72*4.706,h=r*(.83+.52*random()),warm=random()
  let rad=Math.ceil(r)
  for(let k=-rad;k<=rad;k++)for(let j=-rad;j<=rad;j++){
   let dx=floor(x)+j-x,dy=floor(y)+k-y
   let q=(dx*dx+dy*dy)/(r*r)
   if(q>1)continue
   let p=idx(floor(x)+j,floor(y)+k),z=h*(.23+.77*sqrt(1-q))+.841*random()
   if(z>arr[p]){arr[p]=z;color[p]=warm}
  }
 }
 const buf=new Uint8Array(count*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let j=idx(x,y),dx=arr[idx(x-1,y)]-arr[idx(x+1,y)],dy=arr[idx(x,y-1)]-arr[idx(x,y+1)]
  let w=1/sqrt(dx*dx+dy*dy+5.67)
  buf[j*4]=127+126*dx*w;buf[j*4+1]=127+126*dy*w;buf[j*4+2]=clamp(arr[j]*26,0,255);buf[j*4+3]=255*color[j]
 }
 const field=new T.DataTexture(buf,n,n,T.RGBAFormat)
 field.magFilter=T.LinearFilter;field.minFilter=T.LinearMipmapLinearFilter
 field.wrapS=field.wrapT=T.RepeatWrapping;field.generateMipmaps=true;field.needsUpdate=true
 return field
}
function valleyGeometry(low,tex){
 const size=low?186:454,D=248,center=-13,base=-42,values=tex.lingling.image.data
 const relief=new T.PlaneGeometry(D,D,size,size).rotateX(-PI/2)
 const a=relief.attributes.position,uv=relief.attributes.uv
 function survey(x,z,n=0){
  let u=clamp((x/D+.5)*1023,0,1022.99),v=clamp(((z-center)/D+.5)*1023,0,1022.99)
  let l=Math.floor(u),d=Math.floor(v),offset=4*(d*1024+l)+n
  return mix(mix(values[offset],values[offset+4],u-l),mix(values[offset+4096],values[offset+4100],u-l),v-d)/255
 }
 const elevation=(x,z)=>base+16.5*survey(x,z)
 function channel(z){
  let x0=4,level=4
  for(let x=-33;x<37;x+=.21){
   let v=survey(x,z,1)+abs(x-3)*.0025
   if(v<level){level=v;x0=x}
  }
  return x0
 }
 for(let j=0;j<a.count;j++){
  const x=a.getX(j),z=a.getZ(j)+center
  a.setXYZ(j,x,elevation(x,z),z);uv.setXY(j,(x/D+.5)*1023/1024+.5/1024,((z-center)/D+.5)*1023/1024+.5/1024)
 }
 relief.computeVertexNormals()
 return {low,relief,elevation,channel,survey}
}
function valley(o){
 const {low,region:R,E,scene,tex,uniforms}=o
 if(E.valley?.low!==low){
  E.valley?.relief.dispose()
  E.valley=valleyGeometry(low,tex)
 }
 const {relief,elevation,channel,survey}=E.valley
 let m=new T.ShaderMaterial({transparent:true,depthWrite:true,uniforms:{...uniforms,terrain:{value:tex.lingling},ridge:{value:tex.alpine},leaves:{value:tex.fernField??=woodland()},swells:{value:tex.slope??=swell()}},
 vertexShader:`varying vec3 pos,N;
 varying vec2 coord;
 void main(){
  pos=position;N=normal;coord=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 uniform sampler2D terrain,ridge,leaves,swells;
 uniform vec3 radiant,mistTint;
 uniform vec4 lightTime;
 uniform float t,dusk;
 varying vec3 pos,N;varying vec2 coord;
 const vec2 unit=vec2(.0009765625,0.);
 float high(vec2 k){return texture2D(terrain,k).r*16.5;}
 void main(){
  vec4 data=texture2D(terrain,coord);
  float above=data.x*16.5;
  float bank=data.g;
  // Precomputed channels preserve the river path at all distances and prevent
  // cracks and z-fighting between separate strips of terrain and water.
  float wet=1.-smoothstep(.401,.549,bank);
  vec2 p=pos.xz;
  vec3 eye=normalize(cameraPosition-pos);
  vec3 terrainN=normalize(vec3(high(coord-unit.xy)-high(coord+unit.xy),.48,high(coord-unit.yx)-high(coord+unit.yx)));
  vec3 axis=normalize(terrainN*.81+N*.19);
  float slope=1.-axis.y;
  vec2 q=p*.059;
  vec3 c=texture2D(ridge,q).rgb;
  vec4 field=texture2D(leaves,q*1.02+c.rg*.007);
  vec3 weights=pow(abs(axis),vec3(3.));
  weights/=max(dot(weights,vec3(1.)),.0001);
  field=field*weights.y+texture2D(leaves,pos.zy*.066)*weights.x+texture2D(leaves,pos.xy*.061)*weights.z;
  vec4 small=texture2D(leaves,vec2(q.x*.678-q.y*.527,q.x*.527+q.y*.678)).rgba;
  field=field*.807+small*.193;
  vec2 leafN=field.xy-.5;
  vec3 n=normalize(axis+vec3(leafN.x,.04,leafN.y)*1.44);
  float fill=field.z;
  float forest=clamp(data.a*.88+smoothstep(1.74,5.72,above)*.39,.0,1.);
  // Long shadows project across neighbouring ridges as the sun goes down.
  vec3 light=normalize(vec3(radiant.x,max(.082,radiant.y),radiant.z));
  float shadow=0.;
  for(int j=1;j<=7;j++){
   float reach=.64*float(j*j);
   vec2 sampleAt=coord+light.xz*reach/248.;
   shadow=max(shadow,smoothstep(.06,.68+reach*.014,high(sampleAt)-above-light.y*reach));
  }
  float sun=max(0.,dot(n,light))*(1.-.928*shadow);
  
  float tint=lightTime.y;
  float copper=smoothstep(.588,.933,field.w+c.r*.44)*(.41+.59*forest);
  vec3 flora=mix(vec3(.099,.125,.052),vec3(.024,.068,.043),forest);
  flora=mix(flora,vec3(.257,.119,.026),copper);
  flora*=.63+.61*fill+1.41*c.r;
  vec3 rocks=vec3(.092,.091,.077)*(vec3(.674)+c*3.77);
  vec3 rock=mix(flora,rocks,smoothstep(.39,.77,slope)*.74);
  vec3 ambient=vec3(.382,.52,.71);
  vec3 direct=mix(vec3(1.67,1.49,1.24),vec3(2.02,1.11,.567),tint);
  vec3 lit=rock*(ambient+direct*sun)*data.b*(.513+.73*fill);
  vec2 sw=texture2D(swells,q*2.8+vec2(t*.013,-t*.009)).xy-.5;
  vec3 wN=normalize(vec3(.145*sw.x,1.,.172*sw.y));
  float sunRay=max(0.,dot(reflect(-eye,wN),light));
  float glint=pow(sunRay,97.)*(1.-shadow);
  vec3 water=mix(vec3(.046,.128,.134),vec3(.517,.595,.582),1.-eye.y*.761);
  water=mix(water,water*vec3(.396,.561,.612),shadow*.64+bank*.26);
  water+=sw.x*.048+glint*vec3(1.35,1.,.629);
  water=mix(water,vec3(.873,.631,.411),max(.0,pow(sunRay,10.))*tint);
  float surf=texture2D(ridge,q*.57).g;
  water+=vec3(.059,.062,.061)*smoothstep(.27,.56,bank)*surf;
  water=mix(water,water*vec3(.409,.498,.359),.52*smoothstep(.21,.55,bank));
  water*=1.1+.372*surf;
  vec3 ground=mix(lit,water,wet);
  float d=distance(pos,cameraPosition);
  float farAway=length(pos.xz);
  float fog=clamp(.045+.138*smoothstep(32.,128.,d)+.34*smoothstep(65.,144.,farAway),.0,.76);
  float mist=(1.-smoothstep(2.,12.,above))*(.063+.068*smoothstep(.1,.45,c.r))*(1.-wet*.64);
  vec3 air=mix(vec3(.124,.194,.252),mistTint,.251+tint*.42);
  ground=mix(ground,air,fog+mist);
  ground=mix(ground,vec3(.003,.007,.016)+ground*vec3(.037,.063,.102),dusk);
  ground=mix(ground,mistTint*.64,smoothstep(4.36,6.77,lightTime.w)*.78);
  float edge=1.-smoothstep(88.,114.,length(pos.xz-vec2(0.,-13.)));
  gl_FragColor=vec4(ground,edge);
  #include <colorspace_fragment>
 }`})
 const v=new T.Mesh(relief,o.own(m));v.layers.enable(2);v.renderOrder=-5;scene.add(v)
 R.elevation=elevation;R.channel=channel;R.survey=survey
}
// Clusters fill the cracks between the photographed grasses. Each blade has
// a root, a curve and a tip. All three follow the local terrain and the wind.
function undergrowth(o){
 const {region:R,own,scene,uniforms,low}=o,{forest,height,trail,curve,riverWidth,center:[cx,cz]}=R
 let seed=R.zone*2887+187888
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const rand=(a,b)=>a+(b-a)*r()
 const points=[],cs=[],faces=[],flex=[],normal=[]
 const near=(x,z)=>hypot(x-cx,z-cz)
 const canopy=forest?[0x766627,0x798443,0x686a28,0xbaa35d,0x81783c,0x878335,0xd0ad5a]:[0x8c7938,0x896e3d,0xad893d,0x6c6833,0x9f8a58]
 const swatches=canopy.map(k=>new T.Color(k))
 const count=(low?1034:2547)*(forest?1:.54)
 for(let i=0;i<count;i++){
  let x,z
  if(forest&&i%3===0){
   z=rand(-16,17);x=curve(z)+(i%2?1:-1)*(riverWidth(z)+rand(.28,1.6))
  }else if(i%3===1){
   z=rand(-13,16);x=trail(z)+(i%2?1:-1)*rand(.77,3.31)
  }else{
   x=rand(-13,13);z=rand(-17,18)
  }
  const y=height(x,z),bank=abs(x-curve(z))-riverWidth(z),d=abs(x-trail(z))
  if(forest?y<-.536:y< -2.4||hypot(x,z)>11.15)continue
  const field=noise(x*.57,z*.582)
  if(near(x,z)<1.52||d<.72||field<.128||R.targets.some(([a,b],n)=>R.zones[n]===R.zone&&hypot(x-a,z-b)<1.24))continue
  let size=(forest?.94:.61)*(.26+field)*rand(.153,.453)*smooth(.592,1.57,d)*(forest&&bank<1.46?1.312:1)
  if(size<.054)continue
  let blades=(low?6:7)+floor(r()*(low?5:12)),radius=.08+size*.56
  let tint=swatches[Math.floor(r()*swatches.length)].clone().multiplyScalar(.644+.639*r())
  if(near(x,z)<2.24)size*=.55
  o.occlude(x,z,radius*1.69,.43);o.thickets.push([x,z,radius,radius,0])
  for(let j=0;j<blades;j++){
   let a=r()*PI*2,b=sqrt(r()),s=sin(a),c=cos(a),x0=x+s*b*radius,z0=z+c*b*radius
   let y0=height(x0,z0)-.032
   const length=size*(.57+.62*r())*(1.1-.24*b)
   const breadth=.0049+size*rand(.013,.034),n=points.length/3
   const angle=a+.72*r(),gx=cos(angle),gz=-sin(angle)
   const lean=.146+b*.56
   let shade=.49+.7*r()
   let tipX=x0+s*lean*length,tipZ=z0+c*lean*length
   let k=.271+r()*.65
   for(let l=0;l<5;l++){
    let m=l===4?1:l<2?0:.557
    let w=l===4?0:l%2?1:-1
    let d=m*(.19+.81*m),f=w*breadth*(1-.56*m)
    points.push(mix(x0,tipX,d)+gx*f,y0+length*m*(1-.346*m*b),mix(z0,tipZ,d)+gz*f)
    let co=shade*(.19+.833*m)
    cs.push(tint.r*co*(1+m*.22),tint.g*co,tint.b*co)
    normal.push(-s*.48,1.-m*.41,-c*.48);flex.push(m*m*k)
   }
   faces.push(n,n+1,n+2,n+2,n+1,n+3,n+2,n+3,n+4)
  }
 }
 const geometry=own(new T.BufferGeometry())
 for(let [k,a,f] of [['position',points,3],['color',cs,3],['normal',normal,3],['flex',flex,1]])geometry.setAttribute(k,new T.Float32BufferAttribute(a,f))
 geometry.setIndex(faces)
 const m=own(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 m.onBeforeCompile=s=>{
  s.uniforms.wind=uniforms.t
  s.uniforms.walker=o.E.feet;s.uniforms.partner=o.E.partnerFeet
  s.vertexShader='uniform vec3 walker,partner; attribute float flex; uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float w=wind*1.89+.76*position.x+1.26*position.z;
    transformed.x+=flex*(.027*sin(w)+.009*sin(w*3.2+.61));
    transformed.z+=flex*.017*sin(w*1.147+1.44);
    vec3 nearFoot=distance(position.xz,partner.xz)<distance(position.xz,walker.xz)?partner:walker;
    vec2 rel=position.xz-nearFoot.xz;
    float press=flex*(1.-smoothstep(.08,.57,length(rel)))*clamp((position.y-nearFoot.y+.05)*7.,0.,1.);
    transformed.xz+=.37*press*rel/max(length(rel),.03);
    transformed.y-=press*max(0.,position.y-nearFoot.y)*.79;`)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*.33;\n#include <opaque_fragment>')
 }
 const obj=new T.Mesh(geometry,m);scene.add(obj);obj.receiveShadow=true
}

function scatter(o){
 const {region:R,low,stamp,rnd,rand,mesh,tex}=o
 const {zone,forest,peak,curve,riverWidth,trail,height,center}=R
 const keep=(x,z,r)=>R.targets.some(([tx,tz],j)=>R.zones[j]===zone&&hypot(x-tx,z-tz)<r+1.38)||hypot(x-center[0],z-center[1])<r+2.24
 const onBank=(x,z)=>abs(x-curve(z))-riverWidth(z)
 const trees=[]
 function tree(x,z,h,angle,k){
  if(R.circuit(x,z)<1.01+.41*h)return
  if(forest&&(onBank(x,z)<.29||R.crossing(x,z,.32*h)))return
  if(zone===0&&(hypot(x+13.34,z-2.38)<2.186||x<-8&&abs(x+13.574)<1.546&&z> -3.6&&z<6.386||hypot(x+.77,z-15.93)<1.41))return
  if(R.fork(x,z)<.81+.31*h){trees.push(null);return}
  let y=height(x,z)
  o.occlude(x,z,1.21*h,.441);o.occlude(x,z,.57*h,.69)
  const groups=k%2?['bolet','twigs','whorl']:['knurl','limb','bower']
  let w=h*(k%3===2?.82:1)
  const color=[0xe8c673,0xf28c3c,0xe3b85b,0xc6cd72,0xadcf85,0xdda044][k%6]
  for(let n=0;n<3;n++)stamp(groups[n],x,y-.14,z,[w,h,w],angle,n===2?color:0xccc5b2)
  stamp('roots',x-.08,y-.022,z,[.72*h,1.32*h,.81*h],angle+.12,0x92846a)
  if(h>1.41&&k%2){
   stamp('roots',x+.07,y-.061,z,[.72*h,1.7*h,.76*h],angle+1.64,0xa0957c)
  }
  trees.push([x,y,z,h])
 }
 if(forest){
  let coords=zone===0?[[-2.89,10.53,2.03,.8],[2.18,6.91,1.99,-.38],[-4.36,2.81,2.16,3.24],[-4.31,-2,2.07,-.28],[6.22,-4.25,2.44,-2.51],[-5.4,-10,1.97,-.88],[1.26,-9.4,2.21,-.5],[6.54,7.81,2.12,-2.7],[-7.6,9.02,1.91,2.9],[-9.1,1.26,2.81,1.29],[-8.74,-9.8,1.76,1.73],[8.78,2.38,2.72,.61]]:[[-2.33,4.24,2.5,.52],[1.51,2.34,1.96,2.18],[-3.71,-3.69,2.71,1.4],[-5.43,7.1,2.58,-1.59],[6.33,1.5,2.42,-.5],[1.16,-7.34,2.41,.79],[7.7,-4.88,2.78,2.45],[-6.62,-7.72,1.82,-1.11]]
  if(zone===0)coords.push([-16.34,2.08,2.85,1.70],[-11.43,5.57,1.76,.17],[-10.47,-4.69,2.57,2.04],[-13.2,-7.13,2.66,-2.4],[-16.52,-3.36,1.47,-1.5],[-15.92,7.11,2.2,1.4],[.37,-14.81,2.44,.16],[-4.76,-15.91,2.44,1.39])
  for(let j=0;j<coords.length;j++)tree(...coords[j],j)
  for(let j=0;j<17;j++){
   const x=j%3===1?rand(-13,14):(j%2?1:-1)*rand(10.6,15.21),z=j%3===1?(j%2?16:-16)+rand(-1.25,1.91):rand(-14,16)
   tree(x,z,rand(1.72,2.91),rnd()*6.28,j)
  }
  // Large branches overhang the clearings, with red and yellow leaves on the same tree.
  for(let j=0;j<trees.length;j++){
   if(!trees[j]){for(let k=0;k<6;k++)rnd();continue}
   const [x,y,z,h]=trees[j]
   for(let n=0;n<3;n++){
    const dir=(x<0?1:-1),w=dir*(1.64+n*.31)
    let b=mesh(new T.PlaneGeometry(4.32,3.31,6,4),o.wings??=new T.MeshLambertMaterial({map:tex.autumn,side:T.DoubleSide,alphaTest:.43,color:0xffdeaa,emissive:0x241003}),x+w*.74,y+2.21*h+n*.66,z+(n-1)*.81)
    b.rotation.set(-.28-n*.39,(dir<0?PI:0)+rand(-.72,.68)+n*.47,rand(-.29,.25))
   }
  }
  let p=zone===0?[-5.4,-2.57,.23]:[-3.65,-.96,1.51]
  const [lx,lz,ya]=p,ux=cos(ya),uz=-sin(ya)
  const left=height(lx-ux*1.52,lz-uz*1.52),right=height(lx+ux*1.52,lz+uz*1.52)
  const pitch=Math.atan2(right-left,3.04)
  stamp('log',lx,(left+right)*.5+.127,lz,1,ya,0xa49a78,0,pitch)
  R.trunk=[lx,lz,ya,pitch]
  for(let k=-3;k<=3;k++)o.occlude(lx+k*.52*ux,lz+k*.52*uz,.697,.64,.87)
 }else{
  tree(-4.13,4.68,2.11,1.13,1)
  tree(5.06,7.56,1.72,-1.4,3)
  tree(-8.12,-2.08,1.07,1.38,0)
 }
 function rock(x,z,h,k,forced){
  if(!forced&&(keep(x,z,h*1.27)||abs(x-trail(z))<1.42+h*.8||peak&&hypot(x,z)>10.6&&z<0))return
  const id=h<.65?(k%2?'smallrock':'bedrock'):['slate','rock','boulder'][k%3]
  let y=height(x,z)
  const pad=.649*h
  let lower=min(y,height(x+pad,z),height(x-pad,z),height(x,z+pad),height(x,z-pad))
  o.occlude(x,z,1.46*h,.76)
  const dropped=y-.54*(y-lower)-(.392+rand(.028,.17))*h,sy=rand(.66,1.02)*h,angle=rand(-PI,PI),ax=rand(-.18,.16),az=rand(-.24,.22)
  if(forced&&x===2.28&&z===-4.86||R.crossing(x,z,h*1.05)||R.circuit(x,z)<1.12+1.18*h||R.fork(x,z)<.79+1.06*h)return
  stamp(id,x,dropped,z,[h,sy,h],angle,k%2?0xbab1a4:0xaea38f,ax,az)

 }
 if(forest){
  if(zone===0){
   rock(2.28,-4.86,1.76,1,true);rock(3.76,-3.09,.92,2,true);rock(-4.24,7.16,1.34,2,true)
  }
  for(let j=0;j<86;j++){
   let z=rand(-18,18),x=curve(z)+rand(-1.59,1.58)
   rock(x,z,rand(.17,.57),j,true)
  }
 }
 for(let j=0;j<(forest?97:56);j++){
  let x=rand(-13,13),z=rand(-15,16)
  rock(x,z,.14+1.39*pow(rnd(),1.6),j)
 }
 for(let j=0;j<(low?144:396);j++){
  let z=rand(-15,15),x=trail(z)+rand(-3.1,3.1)
  if(hypot(x-center[0],z-center[1])<1.65)continue
  const width=rand(.014,.072)
  stamp('bedrock',x,height(x,z)-.017,z,[width,rand(.015,.042),rand(.022,.076)],rnd()*6,0xdcc7aa)
  o.occlude(x,z,width*2.29,.78)
 }
 // Small clumps preserve the shapes of the scanned sedge and ferns.
 let amount=forest?(low?524:1290):(low?278:720)
 for(let j=0;j<amount;j++){
  const z=rand(forest?-17:-11,16),x=rand(forest?-13:-10,forest?12:10)
  const d=abs(x-trail(z)),bank=onBank(x,z),y=height(x,z)
  if(d<.98||R.circuit(x,z)<.78||keep(x,z,-.32)||forest&&bank<.02||!forest&&y< -2.6)continue
  let first=forest&&j%6===0,grass=first?'fern':j%4===0?'grass':'tuft'
  const s=rand(.65,1.82)*(forest?1:.86)
  let color=[0xf6e2a4,0xefbd68,0xbccc8c,0xe6d997,0xe4a952][j%5]
  stamp(grass,x,y-.03*s,z,s,rnd()*6.28,color);o.occlude(x,z,s*.265,.53)
 }
}
// The outer thicket follows the creek rather than the edge of the mesh.
// Leave the marked route, pavilion approach and the seated actors unobstructed.
// Layered mass of stems and individual angled leaflets. The mesh is reused
// for all thickets and deliberately excludes the first-person trail.
function brushwood(o){
 const {region:R,low,own,scene,tex,uniforms,occlude}=o
 if(!R.forest)return
 const {trail,height,curve,riverWidth,center:[cx,cz]}=R
 let seed=39947+R.zone*3291
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const rnd=(a,b)=>a+r()*(b-a)
 const matrix=new T.Object3D()
 const spots=[],variants=[0xc5d397,0xcab05a,0x8fa95c,0xe4b357,0xccdb99,0x91995b,0x989d48]
 const add=(x,z,h,large=false)=>{
  let y=height(x,z)
  if(y<-.559||abs(x-curve(z))<riverWidth(z)+.069||R.crossing(x,z,h*.48)||R.circuit(x,z)<1.04+h*.55)return
  let d=abs(x-trail(z)),s=R.zone===4
  if(hypot(x-R.origin[0],z-R.origin[1])<1.35+h*.83||large&&z<R.back+1.36&&z>R.front-1.36&&abs(x)<R.width+.85)return
  if(!large&&(d<1.23+h*.34||hypot(x-cx,z-cz)<1.84+h*.48||R.targets.some(([a,b],j)=>R.zones[j]===R.zone&&hypot(a-x,b-z)<1.36+h*.51)))return
  if(!large&&s&&z<1.89&&z> -6.06&&x>-1.84&&x<2.4)return
  const a=noise(x*.34,z*.338),tone=variants[Math.floor(r()*variants.length)]
  if(R.fork(x,z)<.74+h*.48)return
  spots.push([x,y,z,h,large,new T.Color(tone).multiplyScalar((large?.82:1.25)*(.66+.61*a))])
  occlude(x,z,.824*h,.57)
 }
 for(let i=0;i<124;i++){
  const x=rnd(-16.6,16.6),z=rnd(-21,21)
  if(i%2)add(x,(i%4===1?1:-1)*rnd(15.38,21.18),rnd(1.43,3.226),true)
  else add((i%4?1:-1)*rnd(12.3,16.98),z,rnd(1.23,3.37),true)
 }
 for(let i=0;i<159;i++){
  let z=rnd(-16,17),x=rnd(-12.86,14.3)
  if(i%3===0)x=curve(z)+(i%2?1:-1)*(riverWidth(z)+rnd(.46,1.63))
  let f=i%3===0?rnd(.23,.75):rnd(.49,1.69)
  if(abs(x-trail(z))<2.58)f*=.42
  add(x,z,f)
 }
 // Two slightly bowed branchlets per sheet, with the stem end pointing inward.
 const geometry=own(new T.BufferGeometry()),pos=[],cols=[],uv=[],indices=[],norm=[]
 const foliage=low?47:94
 for(let i=0;i<foliage;i++){
  let a=i*2.39996+r()*.42,c=cos(a),s=sin(a),b=sqrt(r())
  let dx=c*b*.419,dz=s*b*.419,y=.295+(.58-.23*b)*r()-.092*b
  let shade=.284+.87*y,az=a+.73*r()-.35,ac=cos(az),as=sin(az)
  let length=rnd(.26,.54)*(low?1.27:1),width=length*.61
  let from=pos.length/3,angle=rnd(-.2,.91)
  let u0=.514,v0=.009,dw=.289,dh=.602
  for(let row=0;row<=2;row++)for(let k=0;k<2;k++){
   let h=(row*.5-.5)*length,l=(k-.5)*width
   let lev=cos(angle)*h,free=(1-(row-1)**2)
   pos.push(dx+ac*lev-as*l, y+sin(angle)*h+free*.049, dz+as*lev+ac*l)
   norm.push(.62*c,.63+.15*r(),.62*s)
   cols.push(shade,shade,shade)
   uv.push(u0+k*dw,v0+row*.5*dh)
   if(!k&&row<2){
    let j=from+row*2;indices.push(j,j+1,j+2,j+1,j+3,j+2)
   }
  }
 }
 for(let [k,a,n]of [['position',pos,3],['normal',norm,3],['color',cols,3],['uv',uv,2]])geometry.setAttribute(k,new T.Float32BufferAttribute(a,n))
 geometry.setIndex(indices)
 const branch=own(new T.MeshLambertMaterial({map:tex.leaves,vertexColors:true,side:T.DoubleSide,alphaTest:.29}))
 branch.onBeforeCompile=s=>{
  s.uniforms.wind=uniforms.t
  s.uniforms.walker=o.E.feet;s.uniforms.partner=o.E.partnerFeet
  s.vertexShader='uniform vec3 walker,partner; uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 world=(instanceMatrix*vec4(position,1.)).xyz;
    float w=wind*1.324+.72*world.x+world.z*1.53;
    transformed.x+=position.y*position.y*.024*sin(w);
    transformed.y+=.008*sin(w*1.46+world.y*1.51);
    vec2 shift=world.xz-(distance(world.xz,partner.xz)<distance(world.xz,walker.xz)?partner.xz:walker.xz);
    float push=(1.-smoothstep(.13,.55,length(shift)))*smoothstep(.0,.21,position.y);
    transformed+=inverse(mat3(instanceMatrix))*vec3(shift.x,-.16,shift.y)*push*1.59;`)
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    diffuseColor.rgb*=vec3(1.884,1.13,.83); `).replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*.255;\n#include <opaque_fragment>')
 }
 const field=own(new T.InstancedMesh(geometry,branch,spots.length))
 field.receiveShadow=true;field.castShadow=!low
 spots.forEach(([x,y,z,h,b,tone],j)=>{
  matrix.position.set(x,y-.093*h,z);matrix.rotation.set(rnd(-.12,.12),r()*PI*2,rnd(-.121,.121));matrix.scale.set(h*1.17,h*(b?1.47:.94),h*1.074)
  matrix.updateMatrix();field.setMatrixAt(j,matrix.matrix);field.setColorAt(j,tone)
  if(h>.54)o.thickets.push([x,z,.434*h,.396*h,3])
  else o.thickets.push([x,z,.412*h,.412*h,0])
 })
 scene.add(field)
}

function woodlandEdge(o){
 const {region:R,low,stamp,occlude}=o
 let seed=32937123+R.zone*77287
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),rand=(a,b)=>a+rnd()*(b-a)
 const {forest,trail,height,curve,riverWidth,center:[cx,cz],zone}=R
 const clear=(x,z,r)=>hypot(x-cx,z-cz)<(1.63+r)||R.targets.some(([u,v],i)=>R.zones[i]===zone&&hypot(u-x,v-z)<1.47+r)
 const plants=(x,z,h,i)=>{
  const y=height(x,z)
  if(y<-.515||clear(x,z,h*.48)||R.crossing(x,z,h*.77)||R.circuit(x,z)<1.11+h*.76||hypot(x-R.origin[0],z-R.origin[1])<1.09+h)return
  const warm=(noise(.45*x,.42*z)+rnd()*.3)
  const tint=warm<.53?0xabb77b:warm>.81?0xf7ad55:0xdbd87a
  const angle=rand(-PI,PI)
  if(R.fork(x,z)<.871+h*.77)return
  stamp(i%2?'bramble':'brush',x,y-.058*h,z,[h*1.02,h,h*1.097],angle,tint)
  occlude(x,z,1.12*h,.56)
 }
 if(forest){
  for(let i=0;i<122;i++){
   let x=rand(-16.1,16.1),z=rand(-18.1,18.1)
   if(i%2)z=(i%4===3?-1:1)*rand(12.62,19.67)
   else x=(i%4===2?-1:1)*rand(9.56,16.8)
   plants(x,z,rand(.88,1.91),i)
  }
  for(let i=0;i<104;i++){
   let z=rand(-14,15),x=rand(-11.5,11.5)
   const d=abs(x-trail(z))
   if(d<2.53||x>-3&&x<2.83&&z<14||abs(x-curve(z))<riverWidth(z)+.83)continue
   plants(x,z,rand(.36,1.01),i)
  }
 }
 const n=(forest?1:.42)*(low?279:546)
 for(let i=0;i<n;i++){
  let z=rand(-15.43,16.8),x=rand(-11.7,11.8)
  if(i%3===0)x=trail(z)+(i%2?1:-1)*rand(1.22,4.7)
  if(forest&&i%3===1)x=curve(z)+(i%2?1:-1)*(riverWidth(z)+rand(.39,1.18))
  const y=height(x,z)
  if(clear(x,z,.026)||R.circuit(x,z)<.76||y<(forest?-.549:-2.81)||abs(x-trail(z))<.94||(!forest&&hypot(x,z)>10))continue
  const k=rand(.628,1.38)*(forest?1:.74)
  for(let j=0;j<(low?2:4);j++){
   let herb=j%2===1,r=rand(.69,1.23)*k*(herb?3.62:1)
   let a=x+(j?rand(-.38,.38):0),b=z+(j?rand(-.33,.33):0)
   stamp(herb?'herb':'hedge',a,height(a,b)-.024,b,[r*1.34,r,r*1.34],rand(-PI,PI),[0xffd883,0xd8e399,0xe3b255,0xaeb67e][i%4])
  }
  occlude(x,z,.42*k,.52)
 }
}
function marker(o){
 const {region:R,mesh,scene,own,uniforms}=o,{goal:g,surface:height,radius:r}=R
 const group=new T.Group();group.name='劇情觸發範圍'
 scene.add(group)
 // A ground-contoured aura and a translucent column with a bright bottom lip.
 const points=[],uv=[],index=[],N=112
 const rows=[[.002,.031],[.69,.043],[.91,.051],[.958,.058],[1,.063],[1.16,.047],[1.26,.041],[1,.047],[1,.098],[1,.56],[1,.86]]
 for(let j=0;j<rows.length;j++){
  let [w,y]=rows[j]
  for(let n=0;n<=N;n++){
   const a=n/N*2*PI,x=g.x+r*w*sin(a),z=g.z+r*w*cos(a)
   points.push(x,height(x,z)+y,z);uv.push(w,j<=6?0:y)
   let k=(j*(N+1))+n
   if(j&&n&&j!==7)index.push(k-N-2,k-N-1,k,k-N-2,k,k-1)
  }
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(points,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(index)
 const ring=mesh(geom,new T.ShaderMaterial({
  uniforms:{t:uniforms.t},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float t;void main(){
   float w=abs(p.x-.958),a=p.y;
   float pulse=.77+.16*sin(3.18*t);
   float line=1.-smoothstep(.028,.048,w);
   float k=(a>.0)?pulse*pow(1.-smoothstep(.01,.82,a),3.)*.71:line*.92+(.22*(1.-smoothstep(.51,1.14,p.x))+.44*exp(-12.*w))*pulse;
   gl_FragColor=vec4(vec3(1.,.956,.018)+vec3(0.,.044,.15)*line,clamp(k,0.,1.));
   #include <colorspace_fragment>
  }`
 }))
 ring.castShadow=ring.receiveShadow=false;ring.renderOrder=6;group.add(ring)
 return group
}
function build(o){
 const r=o.region
 if(!r.hall&&!r.boat){
  bounce(o)
  scatter(o)
  undergrowth(o)
  woodlandEdge(o)
  brushwood(o)
  land(o)
  if(r.peak)valley(o)
 }
 if(r.hill){bounce(o);land(o)}
 if(r.mountain)West.create(o,woodland,swell)
 if(r.boat||r.forest)water(o)
 if(r.zone===0)River.headwater(o)
 if(r.i===4){
  r.downhill={x:-.67,z:12.23,y:r.surface(-.67,12.23)}
  r.exit=marker({...o,region:{...r,goal:r.downhill}})
  r.exit.visible=false
 }
 return marker(o)
}
return {build,targets,zones,names,stage,noise,smooth}
})()
