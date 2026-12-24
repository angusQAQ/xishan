// Poly Haven / Qwantani, same 360° lens and location at eight solar elevations.
// Keep physical sun, shadow direction, highlights, mist and reflected radiance in step.
// Times are a plausible progression through the narrative, not recorded clock times.
const Daylight=(()=>{
 const T=THREE,names=['mid_morning','noon','afternoon','late_afternoon','sunset','dusk_1','dusk_2','night'].map(s=>'sky_'+s)
 const {PI,atan2,sin,cos,min,max}=Math
 const hours=[[0,.18],[.18,.39],[.39,.61],[.61,1.52],[1.52,1.91],[1.91,2.26],[0,.18],[.18,.52],[.52,1.11],[1.11,1.62],[1.62,1.92],[1.92,2.27],[2.27,2.94],[2.94,4.17],[4.17,6.94],[6.94,7]]
 const pose=[[2.36,.698],[1.54,.869],[.937,.701],[.62,.352],[.424,.045],[.314,-.058],[.29,-.103],[.244,-.197]]
 const fog=['#a4b7ba','#bac9c9','#bac8c0','#cebc9f','#c89880','#656b7c','#3b4359','#101929'].map(c=>new T.Color(c))
 const lights=['#fff5e8','#fff8ed','#ffedcd','#ffd4a0','#ff9961','#918bb0','#7285b4','#6694dc'].map(c=>new T.Color(c))
 const top=['#daefff','#e0f1ff','#e7f0ff','#f8e6cb','#efbcac','#a7bedd','#8ea2cf','#7398df'].map(c=>new T.Color(c))
 const powers=[3.05,3.29,3.23,2.94,1.38,.41,.21,.137]
 const fill=[1.54,1.59,1.78,1.67,1.32,1.27,.82,.33]
 const fraction=(a,b,f)=>a*(1-f)+b*f
 const sources=[.698,.869,.701,.352,.083,.012,.0,.0]
 function range(i){let [a,b]=hours[i];return names.slice(Math.floor(a),Math.min(names.length,Math.ceil(b)+1))}
 // Sampled horizon in a 1024 × 512 coordinate system. A slope-continuous
 // interpolant avoids the false "sky" notches caused by sunlit cliff faces.
 function contour(ridge){
  const line=ridge?
  [[0,160],[25,158],[45,157],[63,155],[85,161],[110,156],[133,153],[146,157],[171,156],[196,157],[224,163],[231,163],[247,156],[260,159],[270,157],[278,161],[287,159],[303,167],[325,164],[341,163],[359,167],[377,161],[387,162],[418,158],[438,155],[462,158],[482,156],[506,154],[533,159],[554,158],[578,157],[600,160],[623,159],[645,158],[671,159],[700,160],[726,162],[749,165],[770,167],[792,175],[819,179],[848,179],[873,173],[894,168],[919,166],[945,164],[960,161],[990,163],[1024,166]]:
  [[0,45],[20,49],[41,54],[54,49],[67,55],[85,49],[92,51],[100,61],[125,68],[138,74],[156,71],[174,67],[185,72],[207,90],[219,87],[228,91],[245,100],[257,97],[281,89],[287,86],[296,82],[302,71],[308,55],[314,49],[319,48],[328,55],[341,70],[345,84],[352,108],[365,120],[388,116],[407,109],[421,108],[437,103],[449,106],[466,111],[493,122],[504,120],[529,132],[549,132],[560,135],[571,130],[578,131],[589,126],[605,131],[619,134],[637,131],[653,139],[665,137],[682,142],[698,135],[712,141],[725,138],[748,144],[762,144],[772,139],[782,137],[795,133],[815,139],[826,137],[846,143],[870,132],[899,119],[914,123],[921,120],[930,123],[949,111],[954,111],[971,102],[985,109],[998,110],[1006,112],[1024,103]]
  const w=4096,arr=new Uint8Array(w*2),sample=n=>line[Math.max(0,Math.min(line.length-1,n))]
  for(let x=0,j=0;x<w;x++){
   let t=(x+.5)*1024/w
   while(sample(j+1)[0]<t)j++
   let [a,b,c,d]=[j-1,j,j+1,j+2].map(sample),dx=c[0]-b[0],s=(t-b[0])/dx
   let slope0=(c[1]-a[1])/(c[0]-a[0]),slope1=(d[1]-b[1])/(d[0]-b[0])
   let h=b[1]+(c[1]-b[1])*s*s*(3-2*s)+dx*s*(1-s)*(slope0*(1-s)-slope1*s)
   h+=(ridge?.134:.53)*(.275*sin(t*1.847)+.42*cos(t*.827)+.32*cos(t*.297)+.39*sin(t*.201+.72*sin(t*.532)))
   let q=(1-(h+(ridge?.5:1.37))/512)*255
   arr[x*2]=Math.floor(q);arr[x*2+1]=Math.round((q-Math.floor(q))*255)
  }
  const tex=new T.DataTexture(arr,w,1,T.RGFormat)
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex
 }
 function setup(o){
  const {E,scene,key,hemi,i,tex,peak,forest,boat,uniforms:u}=o
  const waters=boat
  if(!tex.outline)tex.outline=contour(false)
  if(!tex.ridges)tex.ridges=contour(true)
  Object.assign(u,{
   skyA:{value:null},skyB:{value:null},edgeTex:{value:peak?tex.ridges:tex.outline},
   radiant:{value:new T.Vector3()},pathSun:{value:new T.Vector4()},lightTime:{value:new T.Vector4()},mistTint:{value:new T.Color()}
  })
  const mix=(items,a,b,f)=>fraction(items[a],items[b],f)
  const S=Landscape.smooth
  const [h0,h1]=hours[i]
  let lastA=-1,lastShadow=-1
  const skyfn=`
  uniform sampler2D vista,edgeTex,skyA,skyB;
  uniform float dusk,offset,t;
  uniform vec4 lightTime,pathSun;
  uniform vec3 radiant,mistTint;
  const float pi=3.14159265359;
  vec3 atlas(sampler2D field,vec2 uv){
    // Analytic derivatives make the wrap in longitude invisible at the back seam.
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
    return textureGrad(field,uv,dx,dy).rgb;
  }
  vec3 env(vec3 ray){
    vec3 v=normalize(ray);
    float el=asin(clamp(v.y,-1.,1.));
    float az=atan(v.x+1e-7,-v.z+1e-7);
    float facing=cos(az-pathSun.x);
    float ra=(az-pathSun.x)*.1591549431+.6001;
    float nearSun=pow(max(0.,facing),4.)*(1.-smoothstep(.4,1.56,abs(el)));
    float srcA=el+(pathSun.z-pathSun.y)*nearSun;
    float srcB=el+(pathSun.w-pathSun.y)*nearSun;
    vec3 ca=atlas(skyA,vec2(ra,clamp(.5+srcA/pi,.515,.9998)));
    vec3 cb=atlas(skyB,vec2(ra,clamp(.5+srcB/pi,.515,.9998)));
    vec3 firmament=mix(ca,cb,lightTime.x);
    // At the zenith all meridians meet. Collapse the last few texels to a
    // single radiance, independent of anisotropic mip selection at the pole.
    if(el>1.492){
      vec2 cap=vec2(.6,.9993);
      vec3 polar=mix(textureLod(skyA,cap,2.7).rgb,textureLod(skyB,cap,2.7).rgb,lightTime.x);
      firmament=mix(firmament,polar,smoothstep(1.492,1.562,el));
    }
    float deep=lightTime.z;
    firmament*=mix(vec3(.82,.94,1.035),vec3(1.14,.887,.758),lightTime.y)*(1.-.82*deep);
    firmament=mix(firmament,vec3(.004,.011,.025)+firmament*vec3(.135,.173,.256),deep*.893);
    float alignment=max(0.,dot(v,radiant));
    float halo=pow(alignment,122.)*.148+pow(alignment,1230.)*.31;
    firmament+=vec3(1.,.76,.425)*halo*(1.-smoothstep(4.02,4.53,lightTime.w));
    // A single horizon wraps around the observer. Only the distant mountains
    // come from the landscape plate. The sky is always sampled from the dome.
    float a=az+offset;
    // Offset two panoramic strips so they overlap instead of stretching near
    // ±pi. Derivatives are taken *before* the modular reduction in longitude.
    float phase=a/pi+.5+.151*(1.-cos(a))-.017*sin(3.*a);
    float fr=fract(phase);
    float px=.5+.826*(fr-.5);
    float px2=px+.826*(fr<.5?1.:-1.);
    float h=${waters?'.564+el*.696':peak?'.638+el*.704':forest?'.515+el*.562':'.503+el*.695'};
    float seam=.5-.5*smoothstep(0.,.096,min(fr,1.-fr));
    vec2 grad=vec2(phase*.826,h);
    vec2 dx=dFdx(grad),dy=dFdy(grad);
    dx.x-=floor(.5+dx.x/.826)*.826;
    dy.x-=floor(.5+dy.x/.826)*.826;
    float limit=dot(texture2D(edgeTex,vec2(px,.5)).rg,vec2(1.,1./255.));
    float edgeB=dot(texture2D(edgeTex,vec2(px2,.5)).rg,vec2(1.,1./255.));
    ${forest?`limit=.765+.068*sin(a*3.);edgeB=limit;`:''}
    float wid=${forest?'.116':peak?'.0025':'.002'};
    // Align both ridge silhouettes before transitioning. Blending the two
    // sky masks separately creates a translucent double mountain when turning.
    float horizon=mix(limit,edgeB,seam);
    float f=clamp((h-.498)/max(.01,horizon-.498),0.,1.);
    vec2 st=vec2(px,clamp(h+(limit-horizon)*f,.01,.995));
    vec3 land=textureGrad(vista,st,dx,dy).rgb;
    if(seam>.00001)land=mix(land,textureGrad(vista,vec2(px2,clamp(h+(edgeB-horizon)*f,.01,.995)),dx,dy).rgb,seam);
    float alpha=1.-smoothstep(horizon-wid,horizon+wid,h);
    float d=dot(land,vec3(.16,.68,.16));
    vec3 day=mix(land,d*vec3(.84,1.007,1.15),${forest?'.104':'.31'});
    ${peak?`
    // Light shafts and warm reflections on the relief only in late sunlight.
    float beam=smoothstep(.012,.23,land.r-land.b);
    float exposure=beam*(1.-smoothstep(3.29,3.91,lightTime.w)*max(0.,facing));
    day=mix(day,vec3(.749,.922,1.017)*(.71*d+.028),exposure*.78);
    float haze=smoothstep(.511,.751,h)*.373;
    day=mix(day,mistTint,haze);
    `:''}
    vec3 lit=mix(day*vec3(.85,1.,1.06),day*vec3(1.14,.967,.866),lightTime.y);
    lit=mix(lit,vec3(.003,.009,.018)+vec3(.043,.082,.139)*pow(max(0.,d),.86),dusk);
    ${peak?`
    float evening=smoothstep(4.0,5.46,lightTime.w);
    float crest=smoothstep(.41,.69,h);
    vec3 veil=mistTint*(.25+.49*crest)+vec3(.005,.009,.015)*crest;
    lit=mix(lit,veil,evening*(.74+.245*deep));
    lit*=1.-.43*deep;
    `:''}
    lit=mix(lit,mistTint,.048+seam*.174);
    ${waters?'if(h<.496)lit=mix(lit,vec3(.025,.083,.072),1.-smoothstep(.29,.507,h));':''}
    lit=mix(lit,vec3(.016,.041,.035),1.-smoothstep(-.04,.13,h));
    float hazeBand=(1.-smoothstep(-.052,.477,el))*clamp(1.3-abs(el)*2.,.0,1.);
    firmament=mix(firmament,mistTint,hazeBand*.354*(1.-.825*halo)*(1.-.7*dusk));
    return mix(firmament,lit,alpha);
  }`

  function update(t,f){
   const a=i===13?S(.06,.995,f):S(.0,1,f)
   let h=fraction(h0,h1,a)
   if(i!==13&&i!==14)h+=min(.018,.00013*t)*(1.-a)
   h= Math.min(h,7)
   let from=Math.min(6,Math.floor(h)),to=from+1,k=h-from
   const theta=mix(pose.map(q=>q[0]),from,to,k)
   const elevation=mix(pose.map(q=>q[1]),from,to,k)
   if(from!==lastA){
    u.skyA.value=tex[names[from]];u.skyB.value=tex[names[to]];lastA=from
   }
   const night=S(4.04,6.71,h),dusk=S(3.68,6.76,h)
   u.lightTime.value.set(k,S(1.66,3.72,h)*(1-S(4.7,6.5,h)),night,h)
   u.pathSun.value.set(theta,elevation,sources[from],sources[to])
   u.radiant.value.set(sin(theta)*cos(elevation),sin(elevation),-cos(theta)*cos(elevation))
   u.dusk.value=dusk
   key.color.copy(lights[from]).lerp(lights[to],k)
   key.position.copy(u.radiant.value);key.position.y=max(.23,key.position.y)
   key.position.normalize().multiplyScalar(21)
   hemi.color.copy(top[from]).lerp(top[to],k)
   key.intensity=mix(powers,from,to,k)*(forest?1.18:1)
   hemi.intensity=mix(fill,from,to,k)*(forest?1.11:1)
   let fogColor=scene.fog.color.copy(fog[from]).lerp(fog[to],k)
   if(forest)fogColor.lerp(new T.Color(0x9a9876),.41)
   scene.fog.density=forest?.032:i===14?.008+S(.13,1,f)*.108:i===15?.035:.0073
   u.mistTint.value.copy(fogColor)
   if(Math.abs(h-lastShadow)>.027){o.E.gl.shadowMap.needsUpdate=true;lastShadow=h}
   E.lighting={stage:h,elevation,theta,time:['上午','日中','午後','斜陽','日落','薄暮','入夜','夜深'][Math.round(h)]}
  }
  update(0,0)
  return {skyfn,update}
 }
 return {names,setup,range}
})()
