/**
 * Original structures for the Xishan journey. Coordinates in metres, y up.
 * Exposed timber, open sides and a central sight line interpret the text.
 * Construction and colour are illustrative. See assets/historic/CREDITS.txt.
 */
(function(){
'use strict'
const library={}
let preparing
window.prepareHistoric=T=>preparing??=Promise.all(['deck','deck_n','reed','reed_n','spar','spar_n'].map(async key=>{
 const m=await new T.TextureLoader().loadAsync('assets/historic/'+key+'.jpg')
 if(!key.endsWith('_n'))m.colorSpace=T.SRGBColorSpace
 m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4
 library[key]=m
})).catch(e=>{preparing=null;throw e})
window.createHistoric=function(T,kind){
  const boat=kind==='boat',root=new T.Group(),{PI,sin,cos,abs,pow,min,max,sqrt}=Math,TAU=PI*2,V=T.Vector3
  root.name=boat?'瀟水渡舟':'法華寺西亭'
  let seed=202110,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const maps=library,textures=new T.TextureLoader()
  function tex(key){
    if(!maps[key]){
      const m=textures.load('assets/historic/'+key+'.jpg')
      if(!key.endsWith('_n'))m.colorSpace=T.SRGBColorSpace
      m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4
      maps[key]=m
    }
    return maps[key]
  }
  const mat=(name,rough=.73,b=.35,props={})=>{
    let m=new T.MeshStandardMaterial({vertexColors:true,roughness:rough,side:T.DoubleSide,...props})
    if(name){m.map=tex(name);m.normalMap=tex(name+'_n');m.normalScale.setScalar(b)}
    return m
  }
  const spar=mat('spar',.8,.48),deck=mat('deck',boat?.69:.49,.54),reed=mat('reed',.95,.38)
  const patina=mat(null,.4,0,{metalness:.36}),tile=mat(null,.78)
  function lampShade(){
    let c=document.createElement('canvas');c.width=512;c.height=256
    let p=c.getContext('2d'),g=p.createLinearGradient(0,0,0,256)
    for(let [f,col] of [[0,'#64290b'],[.12,'#be4a10'],[.25,'#ff9131'],[.43,'#ffda82'],[.52,'#ffe9ab'],[.78,'#f79532'],[1,'#6f300a']])g.addColorStop(f,col)
    p.fillStyle=g;p.fillRect(0,0,512,256)
    for(let y of [31,37,218,224]){
      p.fillStyle='#782901b5';p.fillRect(0,y,512,2)}
    let d=p.getImageData(0,0,512,256)
    for(let k=0;k<d.data.length;k+=4){
      let x=(k/4)%512,y=(k/2048)|0
      let v=.93+rand()*.13+.057*cos(x*TAU*14/512+PI)+.045*cos(y*TAU/4)
      for(let j=0;j<3;j++)d.data[k+j]*=v
    }
    p.putImageData(d,0,0)
    let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
    return mat(null,.91,0,{map:t,emissiveMap:t,emissive:0xffe6c6,emissiveIntensity:1.11})
  }
  const lamp=lampShade()
  // Frieze drawn as a continuous honeysuckle-and-rosette repeat.
  function damask(){
    let c=document.createElement('canvas');c.width=1024;c.height=256
    let p=c.getContext('2d')
    p.fillStyle='#243e3e';p.fillRect(0,0,1024,256)
    const gold='#dcb67b', jade='#6c9b8b',almond='#f2dfae',oxide='#a34e35'
    function band(y,h,color){p.fillStyle=color;p.fillRect(0,y,1024,h)}
    for(let y of [0,224]){band(y,32,oxide);band(y+4,24,gold);band(y+6,20,'#394e49')
      for(let j=0;j<32;j++){
        let x=32*j;p.strokeStyle=gold;p.lineWidth=2;p.beginPath()
        p.moveTo(x,y+21);p.lineTo(x+8,y+9);p.lineTo(x+16,y+21);p.lineTo(x+24,y+9);p.lineTo(x+32,y+21);p.stroke()
      }}
    function petal(x,y,r,w,a,co){
      p.save();p.translate(x,y);p.rotate(a);p.fillStyle=co;p.beginPath();p.moveTo(0,0)
      p.bezierCurveTo(-w,-r*.28,-w*.63,-r*.9,0,-r)
      p.bezierCurveTo(w*.69,-r*.87,w,-r*.34,0,0);p.fill();p.restore()
    }
    function lotus(x,y,r){
      for(let j=0;j<12;j++){
        let a=j*PI/6
        petal(x,y,r,r*.3,a,gold);petal(x,y,r*.92,r*.23,a,j%2?oxide:jade)
        petal(x,y,r*.63,r*.19,a,almond);petal(x,y,r*.52,r*.17,a,oxide)}
      for(let [s,col] of [[.32,gold],[.27,'#5b3730'],[.21,almond],[.11,oxide]]){
        p.beginPath();p.fillStyle=col;p.arc(x,y,r*s,0,TAU);p.fill()}}
    for(let x=0;x<1024;x+=512){
      for(let d of [1,-1]){
        p.save();p.translate(x+256,128);p.scale(d,1)
        for(let e of [1,-1]){
          p.save();p.scale(1,e);p.strokeStyle=gold;p.lineWidth=4;p.beginPath()
          p.moveTo(70,0);p.bezierCurveTo(162,0,154,-101,219,-74);p.bezierCurveTo(259,-45,185,-15,197,-54);p.stroke()
          for(let j=0;j<5;j++){
            petal(85+j*16,-4-j*12,42-j*3,16,.25-.14*j,j%2?oxide:jade)
            petal(93+j*16,-4-j*10,32-j,11,1.8,j%2?jade:gold)}
          p.restore()}
        p.restore()}
      lotus(x+256,128,95);lotus(x,128,41);lotus(x+512,128,41)
    }
    let d=p.getImageData(0,0,c.width,c.height)
    for(let k=0;k<d.data.length;k+=4){let shade=.83+rand()*.24;for(let j=0;j<3;j++)d.data[k+j]*=shade}
    p.putImageData(d,0,0);let t=new T.CanvasTexture(c)
    t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=4
    return mat(null,.8,0,{map:t})
  }
  const brocade=!boat&&damask()
  // Bake all primitives into indexed batches by material. Grain follows the long axis.
  const bins=new Map(),baseBox=new T.BoxGeometry(),up=new V(0,1,0)
  let turn=0
  function pool(m){
    if(!bins.has(m))bins.set(m,{position:[],normal:[],color:[],uv:[],index:[]})
    return bins.get(m)
  }
  const shade=(c,j)=>new T.Color(c).multiplyScalar(j)
  function add(g,m,c,x,y,z,w=1,h=1,d=1,q=null,uScale=1,vScale=1,uOffset=0,vOffset=0){
    const b=pool(m),off=b.position.length/3,a=g.attributes,col=new T.Color(c),cs=cos(turn),sn=sin(turn)
    const v=new V(),n=new V()
    for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i);v.x*=w;v.y*=h;v.z*=d
      n.fromBufferAttribute(a.normal,i);n.x/=w;n.y/=h;n.z/=d;n.normalize()
      if(q){v.applyQuaternion(q);n.applyQuaternion(q)}
      let X=v.x+x,Z=v.z+z
      b.position.push(X*cs+Z*sn,v.y+y,Z*cs-X*sn)
      b.normal.push(n.x*cs+n.z*sn,n.y,n.z*cs-n.x*sn)
      let ao=1,u=a.uv.getX(i),f=a.uv.getY(i)
      if(m===deck){
        if(boat){
          u=Z/2.48;f=X/2.48
          let clearance=1.56-.86*pow(abs(Z)/5,2.88)-abs(X)
          ao=1-.72*Math.exp(-max(0,clearance-.12)*6)
          if(Z>.7)ao*=1-max(0,min(.64,(abs(X)-.54)*1.7))
          ao*=1-.56*Math.exp(-abs(abs(Z)-4.28)*6)
        }else{
          u=X/3.23;f=Z/3.23
          let X1=abs(abs(X)-4.66),Z1=abs(abs(Z)-4.66)
          let clearance=min(Math.hypot(X1,Z1),Math.hypot(X1,abs(Z)-1.95),Math.hypot(Z1,abs(X)-1.95))
          ao=1-.77*Math.exp(-max(0,clearance-.305)*6)
          ao*=1-.18*Math.exp(-min(X1,Z1)*4)
        }
      }
      b.color.push(col.r*ao,col.g*ao,col.b*ao)
      if(m===spar&&g===baseBox&&w>h&&w>=d)[u,f]=[f,u]
      b.uv.push(u*uScale+uOffset,f*vScale+vOffset)
    }
    if(g.index){for(let i of g.index.array)b.index.push(off+i)}
    else for(let i=0;i<a.position.count;i++)b.index.push(off+i)
  }
  function box(x,y,z,w,h,d,c,m=spar){
    let u=m===spar?min(1.2,max(min(w,h),min(h,d),.12)):w/3.2,v=m===spar?max(w,h,d)/2.32:d/3.2
    add(baseBox,m,c,x,y,z,w,h,d,null,u,v,rand()*.42,rand()*.6)
  }
  function bar(a,b,w,d,c,m=spar,sides=0,r1=1){
    let v=new V(...b).sub(new V(...a)),len=v.length()
    let q=new T.Quaternion().setFromUnitVectors(up,v.normalize())
    let g=sides?new T.CylinderGeometry(r1,1,1,sides):baseBox
    add(g,m,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,len,d,q,sides?w*TAU:w,len/1.75,rand(),rand())
  }
  function round(x,y,z,r,h,c,m=spar,s=16,taper=1){
    bar([x,y-h/2,z],[x,y+h/2,z],r,r,c,m,s,taper)}
  function skin(m,c,a,b,p,repeat=1){
    let g=new T.PlaneGeometry(1,1,a,b),pos=g.attributes.position
    for(let j=0;j<=b;j++)for(let i=0;i<=a;i++)pos.setXYZ(j*(a+1)+i,...p(i/a,j/b))
    g.computeVertexNormals()
    add(g,m,c,0,0,0,1,1,1,null,repeat,1)
  }
  function rope(path,r,c,m=tile,count=28,sides=6){
    let curve=new T.CatmullRomCurve3(path.map(point=>new V(...point)))
    add(new T.TubeGeometry(curve,count,r,sides,false),m,c,0,0,0)
  }
  function disc(x,y,z,r,c){
    bar([x,y,z],[x,y,z+.012],r,r,c,patina,10,.74)}
  function ring(x,y,z,r,t,c,m=patina){
    add(new T.TorusGeometry(r,t,6,24),m,c,x,y,z)}
  const bronze=0xa77f4b,brass=0xe1b872,iron=0x302b23,taupe=0x73695e
  function lantern(x,y,z,s){
    let Y=k=>y+s*k
    round(x,Y(-.15),z,.009*s,.30*s,iron,tile,6)
    round(x,Y(-.335),z,.14*s,.07*s,iron,tile,10,1.32)
    round(x,Y(-.39),z,.166*s,.04*s,bronze,patina,10)
    let contour=[[.105,.39],[.166,.43],[.191,.51],[.195,.71],[.161,.79],[.111,.82]]
    add(new T.LatheGeometry(contour.map(([r,h])=>new T.Vector2(r,-h)),14),lamp,0xffba5d,x,y,z,s,s,s)
    for(let j=0;j<14;j++){
      let a=j*TAU/14
      rope(contour.map(([r,h])=>[x+sin(a)*r*s,Y(-h),z+cos(a)*r*s]),.004*s,0x633618,tile,6,4)}
    round(x,Y(-.84),z,.132*s,.064*s,iron,tile,10,1.1)
    round(x,Y(-.88),z,.102*s,.02*s,brass,patina,10)
    round(x,Y(-.96),z,.024*s,.16*s,0x992d15,tile,8,.68)
    round(x,Y(-1.072),z,.044*s,.16*s,0x922312,tile,8,.47)
    round(x,Y(-1.003),z,.032*s,.028*s,brass,patina,8)
  }
  function pavilion(){
    let verm=0xf36e48,ox=0xb64028,umber=0x813c28,green=0x439387
    // Ashlar plinth, lacquer posts above turned stone drums.
    box(0,-.51,0,10.2,.57,10.2,0x56534b,tile)
    box(0,-.211,0,10.35,.17,10.35,0x968973,tile)
    box(0,-.095,0,10.19,.08,10.19,umber)
    box(0,-.031,0,10.12,.055,10.12,0x725339)
    skin(deck,0xf5d8bc,68,68,(u,v)=>[(u-.5)*10.12,0,(v-.5)*10.12])
    let pts=[-4.66,-1.95,1.95,4.66]
    for(let n=0;n<4;n++){
      turn=n*PI/2
      for(let x of pts.slice(0,-1)){
        for(let [y,r,h,t,c] of [[.06,.37,.12,1,0x827b69],[.153,.31,.07,.91,0x9e9784],[.204,.287,.046,.9,0x797662],[.233,.272,.03,1,0xa39b89]]){
          round(x,y,4.66,r,h,c,tile,24,t)}
        round(x,1.86,4.66,.225,3.25,verm,spar,24,.88)
        for(let [y,h,r,c] of [[.315,.14,.23,0x492823],[.392,.024,.233,bronze],[3.125,.017,.207,brass],[3.177,.07,.209,0x37635a],[3.23,.02,.211,brass],[3.306,.113,.224,0x6e3026]]){
          round(x,y,4.66,r,h,c,patina,24)}
        // Stacked bracket arms and blocks supporting the projecting rafters.
        box(x,3.456,4.66,.48,.23,.48,umber)
        box(x,3.565,4.66,.57,.09,.56,green)
        for(let j=0;j<3;j++){
          let Y=3.68+.257*j,W=.48+j*.29,Z=4.66+j*.068
          box(x,Y,Z,2*W,.146,.245,j===1?green:verm)
          box(x,Y+.09,Z,.236,.148,.75+j*.66,j===2?ox:green)
          box(x,Y+.069,Z,2*W+.04,.024,.254,bronze,patina)
          for(let d of [-1,1]){
            box(x+W*d,Y+.112,Z,.21,.114,.237,umber)
            box(x+W*d,Y+.157,Z,.234,.053,.249,verm)
            box(x,Y+.18,Z+d*(.285+j*.33),.24,.14,.218,verm)
            bar([x+d*(W-.27),Y-.14,Z],[x+d*(W-.056),Y+.004,Z],.18,.167,umber)
            disc(x+d*W,Y+.117,Z+.119,.021,brass)}
        }
      }
      // Framed cloud rails with stepped panels and bronze bosses.
      for(let j=0;j<3;j++){
        if(n===0&&j===1)continue
        let l=pts[j],r=pts[j+1],len=r-l,nm=j===1?6:4
        for(let [y,h,d,c] of [[.175,.079,.144,umber],[.268,.112,.085,verm],[.602,.084,.07,ox],[.78,.09,.091,umber],[.84,.045,.149,verm]]){
          box((l+r)/2,y,4.655,len,h,d,c)}
        for(let k=1;k<nm;k++){
          let x=l+len*k/nm,z=4.655
          box(x,.533,z,.088,.721,.103,verm)
          box(x,.912,z,.12,.072,.12,ox)
          box(x,.952,z,.14,.027,.14,bronze,patina)
          round(x,1.002,z,.065,.08,ox,spar,8,.65)
          disc(x,.542,z+.054,.024,bronze)
        }
        for(let k=0;k<nm;k++){
          let x=l+len*(k+.5)/nm,z=4.66
          for(let a of [-1,1])for(let b of [-1,1])
            bar([x,.44+b*.132,z],[x+a*.19,.44,z],.033,.04,ox)
          ring(x,.443,z,.095,.012,bronze)
        }
      }
      // Recesses, eave blades, brocade beams and lamp pairs.
      box(0,3.485,4.66,9.49,.269,.237,umber)
      for(let s of [-1,1]){
        skin(brocade,0xffffff,1,1,(u,v)=>[(u-.5)*9.38,3.603-v*.235,4.66+s*.12],10)
        for(let y of [3.36,3.61])box(0,y,4.66+s*.12,9.37,.026,.018,bronze,patina)
        lantern(s*2.48,3.33,4.5,.93)
      }
      box(0,4.38,4.66,10.4,.21,.3,ox)
      box(0,4.55,4.96,10.8,.16,.29,umber)
      for(let k=-23;k<=23;k++){
        let x=k*.216
        bar([x,4.49,4.23],[x*1.17,4.18+.29*pow(abs(x)/5,5),6.01],.101,.107,verm)
      }
      // Four waved tile planes, half round roll courses, upturned corner hips.
      const roof=(u,v)=>[(u*2-1)*6.18*v,7.53-3.03*pow(v,.71)+.39*pow(abs(u*2-1),5)*pow(v,3),6.18*v]
      skin(tile,0x393c3a,23,15,roof,.5)
      for(let k=0;k<=50;k++){
        let p=[]
        for(let j=0;j<=9;j++)p.push(roof(k/50,j/9))
        rope(p,.055,k%2?0x515556:0x596267,tile,11,6)
        let [x,y,z]=p[9];bar([x,y,z],[x,y,z+.07],.072,.072,0x48504d,tile,9)
      }
      let ridge=[0,.13,.36,.65,.89,1].map(v=>roof(1,v))
      ridge.push([6.52,5.1,6.52],[6.65,5.36,6.65]);rope(ridge,.129,0x4d5350,tile,18,8)
      bar([-6.14,4.428,6.088],[6.14,4.428,6.088],.17,.15,ox)
    }
    turn=0
    // Coffered ceiling and painted cross beams.
    box(0,4.59,0,9.5,.12,9.5,0x81442b)
    for(let j=0;j<2;j++){
      turn=j*PI/2
      for(let i=-5;i<=5;i++)box(0,4.45,.84*i,9.43,.14,.091,0x913c22)
      for(let s of [-1,1]){
        box(0,4.125,1.95*s,9.53,.427,.181,umber)
        for(let t of [-1,1])skin(brocade,0xe1c693,1,1,(u,v)=>[(u-.5)*9.38,4.299-v*.321,1.95*s+t*.092],8)
        box(0,3.93,1.95*s,9.55,.046,.204,bronze,patina)
      }
    }
    turn=0
    round(0,7.58,0,.24,.33,0x4d5752,tile,12,.49)
    round(0,7.815,0,.13,.2,bronze,patina,12,.24)
  }
  function ferry(){
    const koa=0xd9bba5,wax=0xc29c7c,burnt=0x995b38,hemp=0x968266,reedHue=0xc8b286
    function width(z){return 1.56-.86*pow(abs(z)/5,2.88)}
    function rise(z){return .21+.36*pow(abs(z)/5,3.7)}
    // Hand-fitted planks following the curved gunwale. The waterline is at -.35.
    skin(deck,0xe4c6ae,18,64,(u,v)=>[(2*u-1)*(width(v*10-5)-.049),0,10*v-5])
    skin(spar,0x563623,2,32,(u,v)=>[(2*u-1)*width(v*10-5)*.61,-.84,10*v-5],1)
    for(let s of [-1,1]){
      for(let j=0;j<7;j++){
        function point(z,k){return [s*width(z)*(.61+.39*sqrt(k)),rise(z)*k-.84*(1-k),z]}
        skin(spar,shade(j%2?koa:wax,.62+rand()*.22),36,1,(u,v)=>point(u*10-5,(j+v)/7))
        let arr=[]
        for(let i=-10;i<=10;i++)arr.push(point(i*.5,(j+1)/7))
        rope(arr,.012,0x43281a,tile,26,4)
      }
      let z=s*5
      skin(spar,wax,1,8,(u,v)=>[(2*u-1)*width(z)*(.61+.39*sqrt(v)),rise(z)*v-.84*(1-v),z])
      // Thick inwale, cross braces and weathered planks across the bow.
      let rail=[]
      for(let i=0;i<22;i++){
        let z0=i*10/22-5,z1=(i+1)*10/22-5
        bar([s*width(z0),rise(z0),z0],[s*width(z1),rise(z1),z1],.133,.119,wax)
        bar([s*(width(z0)-.073),.012,z0],[s*(width(z1)-.073),.012,z1],.058,.08,0x663e25)
        rail.push([s*(width(z0)-.063),.112+rise(z0)*.21,z0])
        if(i%2===0){
          box(s*(width(z0)-.092),rise(z0)*.46,z0,.107,rise(z0)+.08,.128,koa)
          round(s*width(z0),rise(z0)+.066,z0,.018,.018,iron,patina,8)
        }
      }
      rope(rail,.017,iron,tile,30,5)
      for(let j=0;j<3;j++){
        let z=s*(4.44+j*.223),h=.275+.046*j
        box(0,h,z,width(z)*2-.056,.067,.222,shade(koa,.94+.12*rand()))
        for(let side of [-1,1])round(side*(width(z)-.206),h+.037,z,.013,.007,iron,patina,7)
      }
      box(0,.17,s*4.33,width(4.33)*2-.12,.26,.036,wax)
      box(0,.51,s*4.993,width(5)*2+.11,.14,.12,wax)
      for(let d of [-1,1]){
        let x=.564*d
        box(x,.619,s*4.798,.105,.553,.121,0x734d38)
        box(x,.859,s*4.798,.133,.057,.145,0x61412d)
        for(let j=0;j<4;j++)add(new T.TorusGeometry(.075,.012,5,12),tile,hemp,x,.516+.023*j,s*4.798,1,1,1,new T.Quaternion().setFromAxisAngle(new V(1,0,0),PI/2))
      }
      // Old tarred and reed fenders on hemp ties.
      for(let z of [-2.18,.03,2.11]){
        let x=(width(z)+.132)*s
        bar([x,-.29,z],[x,.112,z],.106,.107,reedHue,reed,10,.83)
        for(let j=0;j<3;j++)round(x,-.194+j*.107,z,.111,.028,iron,tile,12)
        rope([[x,.02,z],[x-.055*s,.294,z],[x-.224*s,.281,z],[x-.259*s,.053,z]],.014,hemp,tile,8)
      }
    }
    box(0,.066,-4.248,1.67,.112,.087,0x473322)
    // Arched split-bamboo hood lashed to pairs of transverse ribs.
    function arch(a,z,r=1.435){return [cos(a)*r,.864+sin(a)*r*.938,z]}
    skin(reed,reedHue,38,3,(u,v)=>arch(PI*u,.62+3.28*v),2)
    for(let s of [-1,1]){
      skin(reed,reedHue,4,1,(u,v)=>[s*1.433,.865-.57*v,.62+3.28*u],1.45)
      for(let z of [.652,1.456,2.26,3.064,3.868]){
        let x=1.351*s
        bar([s*(width(z)-.135),.011,z],[x,.902,z],.045,.045,wax,spar,10)
        for(let j=0;j<4;j++)round(x,.791+j*.025,z,.06,.023,hemp,tile,9)
      }
      for(let h of [.315,.865])bar([1.42*s,h,.576],[1.42*s,h,3.937],.045,.045,koa,spar,10)
      for(let j=0;j<2;j++)box(s*1.023,.405,1.58+j*.83,.394,.056,.817,koa)
      for(let z of [1.26,1.95,2.665])box(s*1.023,.196,z,.335,.371,.078,wax)
    }
    for(let z of [.621,1.456,2.26,3.064,3.906]){
      let path=[]
      for(let j=0;j<=24;j++)path.push(arch(j*PI/24,z,1.403))
      rope(path,.049,0x51301d,tile,24,8)
      for(let k of [1,3,5,7,9,11]){
        let a=k*PI/12,p=arch(a,z,1.412)
        let q=new T.Quaternion().setFromAxisAngle(new V(0,0,1),a)
        for(let j=0;j<3;j++){
          let w=(j-1)*.02
          let rim=new T.TorusGeometry(.057,.009,5,10);rim.rotateY(PI/2)
          add(rim,tile,hemp,p[0]-sin(a)*w,p[1]+cos(a)*w,z,1,1,1,q)
        }
      }
    }
    for(let j=0;j<=12;j++){
      let a=j*PI/12
      bar(arch(a,.578,1.36),arch(a,3.914,1.36),.031,.031,koa,spar,8)
    }
    lantern(.83,1.89,.671,.72)
    // Mooring rope coiled on deck, free end over a bow post.
    let cable=[]
    for(let j=0;j<=130;j++){
      let a=TAU*j/17,r=.075+.00158*j
      cable.push([-.557+cos(a)*r,.012+.002*sin(a*3),-3.69+sin(a)*r*1.31])
    }
    rope(cable,.013,hemp,tile,168,6)
    rope([cable[cable.length-1],[-.32,.04,-4.05],[-.375,.318,-4.4],[-.564,.544,-4.77],[-.61,.624,-4.85],[-.743,.521,-5.092],[-.76,-.23,-5.087]],.014,hemp)
    rope([[-.527,.634,-4.752],[-.126,.543,-4.757],[.294,.576,-4.749],[.566,.644,-4.792]],.012,hemp)
    // Sculling oar along the starboard side, bound to the oarlock.
    for(let s of [-1,1]){
      box(1.316+s*.117,.358,-1.262,.047,.399,.085,0x94684a)
      let p=[1.193+s*.116,.056,-1.26],q=[1.31+s*.116,.386,-1.26]
      bar(p,q,.045,.047,wax)
    }
    bar([1.003,.182,1.103],[1.462,.452,-2.501],.035,.035,koa,spar,12,1.22)
    bar([1.488,.454,-2.471],[1.604,.551,-3.876],.182,.052,wax)
    for(let i=0;i<7;i++)bar([1.307+i*.005,.361+i*.002,-1.22-i*.029],[1.311+i*.005,.363+i*.002,-1.244-i*.029],.053,.053,hemp,tile,9)
    // Hand-woven basket, under the awning and outside the walking line.
    add(new T.LatheGeometry([[.102,0],[.133,.038],[.176,.23],[.177,.237],[.162,.244],[.151,.212],[.116,.032],[.044,.018]].map(p=>new T.Vector2(...p)),24),reed,0xb99968,-1,.435,1.68)
    rope([[-1.16,.655,1.68],[-1.1,.872,1.68],[-1,.919,1.68],[-.9,.872,1.68],[-.84,.655,1.68]],.011,0x594429)
  }
  if(boat)ferry();else pavilion()
  for(const [m,b] of bins){
    let g=new T.BufferGeometry()
    for(let key of ['position','normal','color','uv'])
      g.setAttribute(key,new T.Float32BufferAttribute(b[key],key==='uv'?2:3))
    g.setIndex(b.index)
    let mesh=new T.Mesh(g,m)
    mesh.receiveShadow=true;mesh.castShadow=m!==lamp&&m!==deck
    root.add(mesh)
  }
  return root
}
})()
