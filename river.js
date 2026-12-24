// Bedrock uses full-scale metres and a seamless photogrammetric material.
// Object UV charts in a decimated mesh can otherwise stretch across a seam.
const River=(()=>{
 const T=THREE,v=(...a)=>new T.Vector3(...a),{sin,cos,abs,min,max,PI}=Math
 function rockMaterial(tex){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.84})
  mat.customProgramCacheKey=()=> 'weathered-stone'
  mat.onBeforeCompile=shader=>{
   const a=shader.uniforms
   a.cliffTex={value:tex.cliff}
   a.cliffDetail={value:tex.cliffN}
   a.cliffPores={value:tex.cliffA}
   const shared='varying vec3 here,sideN;\n'
   shader.vertexShader=shared+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec4 rockPoint=vec4(position,1.);
    #ifdef USE_INSTANCING
     rockPoint=instanceMatrix*rockPoint;
    #endif
    here=(modelMatrix*rockPoint).xyz;
    sideN=inverseTransformDirection(transformedNormal,viewMatrix);`)
   shader.fragmentShader=shared+'uniform sampler2D cliffTex,cliffDetail,cliffPores;\n'+shader.fragmentShader
    .replace('#include <map_fragment>',`
     vec3 axis=normalize(sideN);
     vec3 b=pow(abs(axis),vec3(4.));
     b/=max(.0001,b.x+b.y+b.z);
     vec3 p=here*.621;
     vec2 x=p.zy+vec2(.019,.275),y=p.xz,z=p.xy+vec2(.473,.131);
     vec3 bed=texture2D(cliffTex,x).rgb*b.x+texture2D(cliffTex,y).rgb*b.y+texture2D(cliffTex,z).rgb*b.z;
     vec2 pores=texture2D(cliffPores,here.xy*.812+here.z*vec2(.424,.014)).rg;
     float deposits=texture2D(cliffTex,p.xz*.375).r;
     float water=1.-smoothstep(-.68,-.49,here.y+.09*(pores.y-.5));
     float trace=clamp((.133-here.y)/.81,.0,1.);
     float rivulet=-4.554+.216*trace+.031*sin(8.*trace)+.016*sin(16.*trace);
     float soaked=(1.-smoothstep(.118,.318,abs(here.z-rivulet)+.041*(pores.y-.48)))
         *(1.-smoothstep(.104,.158,here.y))*(1.-smoothstep(.182,.5,abs(here.x-3.+1.36*trace)));
     water=max(soaked*.84,water);
     float lichen=smoothstep(.09,.67,axis.y+.43*deposits);
     float luminance=dot(bed,vec3(.227,.694,.079));
     bed=mix(luminance*vec3(1.15,1.105,1.026),bed*vec3(1.,1.13,1.02),.38+.62*lichen);
     float occlusion=clamp(.86+deposits*.54,.62,1.15)*(.46+.54*pores.x);
     diffuseColor.rgb*=bed*occlusion*mix(vec3(1.24,1.338,1.35),vec3(.341,.399,.397),water);
    `)
    .replace('#include <normal_fragment_maps>',`
     vec2 nX=texture2D(cliffDetail,x).rg*2.-1.;
     vec2 nY=texture2D(cliffDetail,y).rg*2.-1.;
     vec2 nZ=texture2D(cliffDetail,z).rg*2.-1.;
     vec3 grain=vec3(.0,nX.y,nX.x)*b.x+vec3(nY.x,.0,nY.y)*b.y+vec3(nZ.x,nZ.y,.0)*b.z;
     vec3 radial=axis+.845*(grain-axis*dot(axis,grain));
     normal=normalize(mat3(viewMatrix)*radial)*faceDirection;
    `).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(.385+pores.y*.55,.46,.936),.196,water);')
  }
  return mat
 }
 // Each cross-section of the rivulet follows the scanned rock face. It
 // separates into a few strands across the uneven ledges, ending at the pool.
 function grade(stone){
  const cast=new T.Raycaster(v(),v(1,0,0)),columns=8,rows=47
  const geo=new T.PlaneGeometry(1,1,columns,rows),p=geo.attributes.position
  let spring,fall,pool
  function lip(y,z){
   cast.ray.origin.set(1.18,y,z)
   const hit=cast.intersectObject(stone,false)[0]
   return hit?hit.point.x:null
  }
  const ys=.133
  for(let row=0;row<=rows;row++){
   let s=row/rows,y=ys-(ys+.677)*s,z=-4.554+.216*s+.031*sin(8*s)+.016*sin(16*s)
   const center=lip(y,z)??(3.02-1.36*s)
   const width=.058+.144*Math.pow(s,.68)+.038*sin(4.9*s)+.016*sin(16*s)
   for(let col=0;col<=columns;col++){
    const off=col/columns*2-1,c=z+width*off
    const x=lip(y,c)??center
    const depth=.036-.017*off*off+.008*sin(17*s+off*4)
    const q=v(x-depth,y,c)
    if(col===4){
     if(row===1)spring=q
     if(row===18)fall=q
     if(row===rows-2)pool=q
    }
    p.setXYZ(row*(columns+1)+col,q.x,q.y,q.z)
   }
  }
  geo.computeVertexNormals()
  return {geo,spring,fall,pool}
 }
 function headwater(o){
  const {E,scene,region:R,stamp,own,uniforms,tex,mesh}=o
  // This slab is the same scan on all hardware. The animated water requires
  // a stable contact surface even as neighbouring rocks change detail level.
  const stone=new T.Mesh(E.geos.rock,E.meshes.rock)
  stone.rotation.set(3.042602276,-.590025157,-3.07790457,'XYZ')
  stone.position.set(2.28,-1.885405302,-4.86)
  stone.scale.set(1.76,1.20568221,1.76)
  stone.name='怪石';stone.castShadow=stone.receiveShadow=true;scene.add(stone)
  stone.updateMatrixWorld()
  const {geo,spring,fall,pool}=E.springData??=grade(stone)
  R.spring={spring,fall,pool}
  o.solids.push(['rock',stone.geometry,stone.matrixWorld])
  // A short overhang shades the source.
  stamp('bedrock',spring.x+.19,spring.y+.067,spring.z-.102,[.553,.334,.389],1.73,0x898573,-.31,-.116)
  stamp('smallrock',spring.x+.118,spring.y-.054,spring.z+.174,[.358,.338,.317],.27,0xb4ad96,.151,-.23)
  for(let j=0;j<8;j++){
   const s=j*1.279
   stamp('fern',spring.x+.19+.082*cos(s),spring.y+.089,spring.z-.307+.137*sin(s),.112+.042*cos(s),s,0xe5d478,.53,.33)
  }
  const stream=new T.ShaderMaterial({
   uniforms:{t:uniforms.t,waves:{value:tex.slope},sun:uniforms.radiant},
   side:T.DoubleSide,transparent:true,depthWrite:false,
   vertexShader:`
    varying vec2 st;varying vec3 pt;uniform float t;
    void main(){
     st=uv;pt=position;
     pt.z+=.0036*sin(uv.y*37.+t*7.+uv.x*3.)+.0022*sin(uv.y*25.+t*11.);
     pt.x+=.0039*sin(uv.y*34.+t*13.8+uv.x*5.);
     gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
    }`,
   fragmentShader:`
    varying vec2 st;varying vec3 pt;
    uniform float t;uniform sampler2D waves;uniform vec3 sun;
    void main(){
     float fall=1.-st.y;
     float flow=.53*t-sqrt(fall+.16);
     vec2 a=texture2D(waves,vec2(.394*st.x,1.63*flow)).xy-.5;
     vec2 b=texture2D(waves,vec2(1.26*st.x,3.3*flow)+vec2(-.043*t,.27)+.124*a).xy-.5;
     float grit=texture2D(waves,vec2(.13*st.x,.217*flow)+a*.078).z-.5;
     vec2 off=a+b*.84;
     float at=st.x+.122*off.x+.023*grit;
     float edges=smoothstep(.013,.162,min(at,1.-at));
     float path=sin(76.*at+3.81*off.x+6.36*sin(st.y*13.11-2.71*t))*.15+.47;
     float volume=clamp(path+off.x*.81+off.y*.64+grit*.45,.09,1.);
     float glint=smoothstep(.194,.53,off.y*.78+off.x*.83+.28*grit);
     vec3 water=mix(vec3(.036,.072,.064),vec3(.312,.422,.424),volume);
     water+=vec3(.89,.911,.878)*(glint+.31*fall*fall*volume);
     gl_FragColor=vec4(water,edges*smoothstep(.0,.044,fall)*(.162+.432*volume+glint*.48));
     #include <colorspace_fragment>
    }`
  })
  const flow=new T.Mesh(geo,own(stream));scene.add(flow);flow.name='幽泉';flow.renderOrder=3
  const droplets=new T.BufferGeometry(),points=[],speed=[]
  let r=29883
  const rnd=()=>((r=Math.imul(r,16807)>>>0)/4294967296)
  for(let j=0;j<148;j++){
   let a=rnd()*2*PI
   points.push(pool.x-.035+rnd()*.093,pool.y+.011,pool.z+.105*cos(j))
   speed.push(-.238-rnd()*.47, .41+1.03*rnd(),sin(a)*rnd()*.74,rnd())
  }
  droplets.setAttribute('position',new T.Float32BufferAttribute(points,3))
  droplets.setAttribute('ballistic',new T.Float32BufferAttribute(speed,4))
  const drops=own(new T.ShaderMaterial({
   uniforms:{t:uniforms.t},transparent:true,depthWrite:false,
   vertexShader:`attribute vec4 ballistic;uniform float t;varying float strength;
    void main(){
     float phase=fract(t*3.47+ballistic.w);float age=phase*ballistic.y/4.905;
     vec3 point=position+ballistic.xyz*age;point.y-=4.905*age*age;
     vec4 view=viewMatrix*vec4(point,1.);
     gl_Position=projectionMatrix*view;
     strength=sin(phase*3.14159)*.56;gl_PointSize=clamp(3.21/max(.032,-view.z),.71,5.);
    }`,
   fragmentShader:`varying float strength;void main(){
    float q=1.-smoothstep(.09,.523,length(gl_PointCoord-.5));
    gl_FragColor=vec4(.787,.901,.961,strength*q);
    #include <colorspace_fragment>
   }`
  }))
  const spray=new T.Points(own(droplets),drops);spray.renderOrder=4;scene.add(spray)
  E.water.u.spring.value.set(pool.x,pool.z,1)
 }
 return {rockMaterial,headwater}
})()
