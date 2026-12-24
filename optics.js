// A linear-light pass for the detailed renderer. The atmosphere samples the
// live sun shadow along each viewing ray, so shafts are occluded by real leaves,
// tree trunks, pavilion rafters and the actor. No image-space sky mask is used.
function makeOptics(o){
 const T=THREE,{E,gl,cam,region:R,key,own,low,uniforms:u}=o
 if(low)return null
 const hardware=gl.getContext(),float=!!gl.extensions.get('EXT_color_buffer_float')
 const detailed=E.quality==='max'
 const target=own(new T.WebGLRenderTarget(32,32,{
  type:float?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true,stencilBuffer:false,
  minFilter:T.LinearFilter,magFilter:T.LinearFilter,
  depthTexture:new T.DepthTexture(32,32,T.UnsignedIntType)
 }))
 // Prefer the smaller of the GPU's supported colour and depth sample counts.
 if(!E.software){
  const max=k=>Math.max(0,...hardware.getInternalformatParameter(hardware.RENDERBUFFER,k,hardware.SAMPLES))
  target.samples=Math.min(detailed?4:2,max(float?hardware.RGBA16F:hardware.RGBA8),max(hardware.DEPTH_COMPONENT24))
 }
 const milk=own(new T.WebGLRenderTarget(32,32,{depthBuffer:false,stencilBuffer:false}))
 const quad=own(new T.PlaneGeometry(2,2))
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1),scene=new T.Scene()
 const U={beauty:{value:target.texture},eyeDepth:{value:target.depthTexture},fx:{value:milk.texture},
  sunDepth:{value:null},toSun:{value:new T.Matrix4()},worldFromEye:{value:cam.matrixWorld},rayScale:{value:new T.Vector2()},
  screen:{value:new T.Vector2()},volumePx:{value:new T.Vector2()},
  clip:{value:new T.Vector2(cam.near,cam.far)},sunColor:{value:new T.Color()},haze:{value:0},
  radiant:u.radiant,dusk:u.dusk,clock:u.lightTime}
 const vs='varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const pass=fs=>own(new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:vs,fragmentShader:`
 varying vec2 q;
 uniform sampler2D beauty,eyeDepth,sunDepth,fx;
 uniform mat4 toSun,worldFromEye;
 uniform vec2 rayScale,screen,clip,volumePx;
 uniform vec3 radiant,sunColor;
 uniform float dusk,haze;
 uniform vec4 clock;
 float distanceAt(vec2 at){
  float z=texture2D(eyeDepth,at).x;
  return (clip.x*clip.y)/max(.000001,clip.y-(clip.y-clip.x)*z);
 }
 vec3 ray(vec2 at){return vec3(rayScale*(2.*at-1.),-1.);}
 float hash(vec2 c){return fract(52.9829189*fract(dot(c,vec2(.06711056,.00583715))));}
 `+fs}))
 const lighting=pass(`
 #include <packing>
 const int AIR=${detailed?28:15}, SAMPLES=${detailed?14:9};
 void main(){
  vec3 view=ray(q);
  float depth=distanceAt(q);
  vec3 p=view*depth;
  float dither=hash(floor(gl_FragCoord.xy));
  float obscured=0.;
  vec3 norm=normalize(cross(dFdx(p),dFdy(p)));
  if(depth<29.){
   float rad=clamp(depth*.091,.076,.73);
   vec2 radius=vec2(.51*rad/depth)/rayScale;
   float phi=6.2831853*dither;
   vec2 dir=vec2(cos(phi),sin(phi));
   for(int i=0;i<SAMPLES;i++){
    float r=(float(i)+.47)/float(SAMPLES);
    vec2 lookup=q+dir*radius*(r*.83+.127);
    vec3 delta=ray(lookup)*distanceAt(lookup)-p;
    float d=length(delta);
    float a=max(0.,dot(delta,norm)/(d+.001)-.122);
    obscured+=a*(1.-smoothstep(.14,1.21,d/rad));
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   }
   obscured*=1.-smoothstep(12.,29.,depth);
  }
  float ao=1.-min(.57,obscured*(2.31/float(SAMPLES)));
  float beam=0.;
  if(haze>.001){
   float lengthM=min(depth*length(view),28.);
   vec3 start=toSun[3].xyz;
   vec3 diff=mat3(toSun)*normalize(view)*lengthM/float(AIR);
   vec3 test=start+diff*(.43+.86*dither);
   for(int j=0;j<AIR;j++){
    if(all(lessThan(abs(test-.5),vec3(.5)))){
     float z=unpackRGBAToDepth(texture2D(sunDepth,test.xy));
     beam+=step(test.z-.00013,z);
    }
    test+=diff;
   }
   beam*=lengthM/(28.*float(AIR));
  }
  vec3 hdr=texture2D(beauty,q).rgb;
  float sparkle=max(hdr.g,max(hdr.r,hdr.b));
  float scatter=clamp((sparkle-.555)*.76,.0,.88);
  gl_FragColor=vec4(ao,beam,scatter,clamp(depth/34.,.0,1.));
 }`)
 const grade=pass(`
 vec3 film(vec3 x){
   vec3 y=max(x*.932-vec3(.002),vec3(0.));
   vec3 curve=(y*(2.07*y+.205))/(y*(2.27*y+.626)+.139);
   return mix(y,curve,.63);
 }
 void main(){
   vec3 view=normalize(mat3(worldFromEye)*ray(q));
   float depth=distanceAt(q);
   vec3 rgb=texture2D(beauty,q).rgb;
   vec4 a=texture2D(fx,q);
   vec3 sum=a.rgb*2.;
   float count=2.,glow=a.b;
   vec2 dir=vec2(.84,.53);
   for(int i=0;i<8;i++){
    vec4 f=texture2D(fx,q+dir*volumePx*(1.+float(i)*.32));
    float weight=1./(1.+abs(f.a-a.a)*74.);
    sum+=f.rgb*weight;count+=weight;
    glow+=texture2D(fx,q+dir*.018*vec2(.6,1.)*(1.+float(i)*.23)).b;
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   }
   vec3 lighting=sum/count;
   float cosine=max(0.,dot(view,radiant));
   float forward=.37+1.26*pow(cosine,2.)+.74*pow(cosine,17.);
   float light=haze*forward*lighting.g;
   rgb*=mix(1.,lighting.r,1.-smoothstep(18.,32.,depth));
   rgb+=sunColor*(light+.024*glow);
   // Fade the film shoulder after dusk, preserving the light of the reading lamp.
   float luma=dot(rgb,vec3(.2126,.7152,.0722));
   vec3 lightColor=mix(vec3(luma),rgb,1.074);
   lightColor*=mix(vec3(.921,1.005,1.083),vec3(1.032,1.012,.972),smoothstep(.009,.19,luma));
   rgb=mix(film(lightColor),lightColor,dusk*.741);
   rgb+=vec3((hash(gl_FragCoord.yx)-.5)*.00121);
   gl_FragColor=vec4(max(vec3(0.),rgb),1.);
   #include <colorspace_fragment>
 }`)
 const sheet=new T.Mesh(quad,lighting);sheet.frustumCulled=false;scene.add(sheet)
 const pixels=new T.Vector2()
 return function view(){
  gl.getDrawingBufferSize(pixels)
  const w=pixels.x,h=pixels.y
  const scale=detailed?.65:.48
  if(target.width!==w||target.height!==h){
   target.setSize(w,h);milk.setSize(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)))
   U.screen.value.set(1/w,1/h);U.volumePx.value.set(1/milk.width,1/milk.height)
  }
  const previous=gl.getRenderTarget()
  try{
   gl.setRenderTarget(target);gl.render(E.scene,cam)
   U.sunDepth.value=key.shadow.map?.texture||null
   U.toSun.value.multiplyMatrices(key.shadow.matrix,cam.matrixWorld)
   U.haze.value=U.sunDepth.value?(R.forest?.192:R.hall?.081:.024)*Math.max(0,1-u.dusk.value):0
   U.sunColor.value.copy(key.color).multiply(new T.Color(0xffe0aa))
   U.rayScale.value.set(1/cam.projectionMatrix.elements[0],1/cam.projectionMatrix.elements[5])
   sheet.material=lighting
   gl.setRenderTarget(milk);gl.render(scene,camera)
   sheet.material=grade
   gl.setRenderTarget(previous);gl.render(scene,camera)
  }finally{
   gl.setRenderTarget(previous)
  }
 }
}
