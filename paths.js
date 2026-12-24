// Continuous movement on the actual meshes in game coordinates (metres).
// Column samples intersect the body between the maximum step and the crown.
// Thus a low root can lift a shoe, while the tree above it stops a shoulder.
const Footpaths=(()=>{
 'use strict'
 const {sqrt,abs,min,max,ceil,floor,round,hypot}=Math
 const density=16,step=1/density,sole=.194,crown=1.86,skin=.046,body=.292
 const labels=['地面','樹幹與樹枝','岩石','灌叢','流水','陡坡','建築','竹稈','倒木','樹根','行囊','人物','未斫榛莽','邊界','酒具']
 const meshType={bolet:1,knurl:1,limb:1,twigs:1,roots:9,slate:2,rock:2,bedrock:2,smallrock:2,boulder:2,brush:3,bramble:3,log:8,bamboo:7}
 function make(R,E){
  const x0=-ceil(R.width+.75),z0=floor(R.front-.75)
  const w=-2*x0*density+1,h=(ceil(R.back+.75)-z0)*density+1,n=w*h
  // Traverse one physical landform for several consecutive narrative beats.
  // Hold only its static columns. The walker, soft grass, companion, staged
  // objects and their approach lanes are resolved afresh at each stop.
  const previous=E.landform
  const reuse=previous?.zone===R.zone&&previous.low===E.low
  const grid=reuse?previous:{zone:R.zone,low:E.low,ground:new Float32Array(n),top:new Float32Array(n),mask:new Uint8Array(n),gap:new Float32Array(n),meta:{}}
  const {ground,top,mask,gap,meta}=grid,coverage=new Uint8Array(n)
  const surfaces=R.surface
  const xAt=u=>x0+u*step,zAt=v=>z0+v*step
  const key=(x,z)=>round((z-z0)*density)*w+round((x-x0)*density)
  const number=(i,tag)=>{if(!mask[i]||mask[i]===4||mask[i]===5)mask[i]=tag}
  const inside=(u,v)=>u>=0&&v>=0&&u<w&&v<h
  const traceStart=performance.now()
  // The outer bounds describe the centre of the walker. At the pavilion
  // they are the union of the terrace, the stair opening and the approach.
  function border(x,z){
   const a=abs(x)
   let d=min(R.width-a,z-R.front,R.back-z)
   if(R.peak){
    if(z<0)d=min(d,R.width-sqrt(x*x+z*z*.9604))
    else if(z>4)d=min(d,(R.width-a-.48*(z-4))*.9015)
   }
   if(R.hill)d=min(d,max(1.394-a,min(4.164-a,4.235-z),z-6.965))
   if(R.boat)d=min(d,.97-.14*max(0,-z-1.65)-a)
   return d
  }
  if(!reuse)for(let v=0;v<h;v++){
   const z=zAt(v)
   for(let u=0,k=v*w;u<w;u++,k++)ground[k]=surfaces(xAt(u),z)
  }
  if(!reuse)top.set(ground)
  if(!reuse&&!R.boat&&(!R.hall||R.hill)){
   const reach=4,width=reach*w
   for(let v=reach;v<h-reach;v++){
    const z=zAt(v),creek=R.forest?R.curve(z):0
    for(let u=reach,k=v*w+u;u<w-reach;u++,k++){
     const x=xAt(u),y=ground[k]
     if(R.forest&&y<-.628&&abs(x-creek)<3){mask[k]=4;continue}
     if(R.hill&&z<=7.3)continue
     const a=ground[k+reach]-ground[k-reach],b=ground[k+width]-ground[k-width]
     // Limit a sustained slope of about 45 degrees. Reject abrupt edges
     // separately so a tiny ripple on the scan cannot become a fence.
     if(a*a+b*b>.253||abs(ground[k+1]-ground[k-1])>.221||abs(ground[k+w]-ground[k-w])>.221)mask[k]=5
    }
   }
  }
  function mark(i,y,tag){
   const h=y-ground[i]
   if(h<.002||h>crown)return
   if(tag===3){if(h>.161)number(i,tag);return}
   if(h>sole||(tag===7||tag===1||tag===8)&&h>.071){number(i,tag);return}
   if(y>top[i])top[i]=y
  }
  // Rasterise the actual transformed triangles. A thin vertical wall has
  // zero projected area, so vertex and edge samples also enter the field.
  let coords=new Float32Array(0)
  function raster(name,geo,matrix){
   if(reuse)return
   const tag=meshType[name]
   if(!tag||!geo)return
   const a=geo.attributes.position.array,indices=geo.index?.array,q=matrix?.elements
   if(q){
    const r=geo.boundingSphere
    if(r){
     const scale=matrix.getMaxScaleOnAxis(),rad=(r.center.length()+r.radius)*scale+.55
     if(q[12]-rad>R.width||q[12]+rad< -R.width||q[14]-rad>R.back||q[14]+rad<R.front)return
    }
   }
   meta[name]=(meta[name]||0)+1
   if(coords.length<a.length)coords=new Float32Array(a.length)
   const c=coords
   let minx=w,maxx=0,minz=h,maxz=0
   for(let j=0;j<a.length;j+=3){
    const x=a[j],y=a[j+1],z=a[j+2]
    const X=(q?q[0]*x+q[4]*y+q[8]*z+q[12]:x)-x0
    const Z=(q?q[2]*x+q[6]*y+q[10]*z+q[14]:z)-z0
    const Y=q?q[1]*x+q[5]*y+q[9]*z+q[13]:y
    const u=c[j]=density*X,v=c[j+2]=density*Z;c[j+1]=Y
    const b=round(u),d=round(v)
    if(inside(b,d))mark(b+w*d,Y,tag)
    minx=min(minx,b);maxx=max(maxx,b);minz=min(minz,d);maxz=max(maxz,d)
   }
   if(minx>=w||maxx<0||minz>=h||maxz<0)return
   const edge=(i,j)=>{
    const dx=c[j]-c[i],dz=c[j+2]-c[i+2],len=max(abs(dx),abs(dz)),dy=c[j+1]-c[i+1]
    if(len<1.25)return
    for(let s=1/ceil(len);s<.9999;s+=1/ceil(len)){
     const b=round(c[i]+s*dx),d=round(c[i+2]+s*dz)
     if(inside(b,d))mark(b+w*d,c[i+1]+s*dy,tag)
    }
   }
   const length=indices?.length||a.length/3
   for(let j=0;j<length;j+=3){
    const i=(indices?indices[j]:j)*3,k=(indices?indices[j+1]:j+1)*3,l=(indices?indices[j+2]:j+2)*3
    const ax=c[i],az=c[i+2],bx=c[k],bz=c[k+2],cx=c[l],cz=c[l+2]
    const x1=max(0,ceil(min(ax,bx,cx))),x2=min(w-1,floor(max(ax,bx,cx)))
    const z1=max(0,ceil(min(az,bz,cz))),z2=min(h-1,floor(max(az,bz,cz)))
    if(tag!==3&&(x2-x1>=2||z2-z1>=2)){
     edge(i,k);edge(i,l);edge(k,l)
    }
    if(x2<x1||z2<z1)continue
    const ux=bx-ax,uz=bz-az,vx=cx-ax,vz=cz-az,det=ux*vz-uz*vx
    if(abs(det)<.000001)continue
    const iy=c[i+1],uy=c[k+1]-iy,vy=c[l+1]-iy
    for(let iz=z1;iz<=z2;iz++)for(let ix=x1;ix<=x2;ix++){
     const a=((ix-ax)*vz-(iz-az)*vx)/det
     if(a<-.0001||a>1.0001)continue
     const b=((iz-az)*ux-(ix-ax)*uz)/det
     if(b<-.0001||a+b>1.0001)continue
     mark(iz*w+ix,iy+a*uy+b*vy,tag)
    }
   }
  }
  function patch(x,z,rx,rz,tag,rect=false){
   if(reuse&&tag)return
   if(abs(x)>R.width+rx+.65||z<z0-rz||z>R.back+rz+.65)return
   const ax=(x-x0)*density,bz=(z-z0)*density,s=max(.65,rx*density),t=max(.65,rz*density)
   for(let v=max(0,ceil(bz-t));v<=min(h-1,bz+t);v++)for(let u=max(0,ceil(ax-s));u<=min(w-1,ax+s);u++){
    if(rect||((u-ax)/s)**2+((v-bz)/t)**2<=1){
     const i=v*w+u
     if(!tag)coverage[i]=1
     else number(i,tag)
    }
   }
  }
  function batch(id,g,mtx){
   const m=mtx.elements,x=m[12],z=m[14],size=sqrt(m[4]**2+m[5]**2+m[6]**2)
   if(['tuft','grass','fern','herb','hedge'].includes(id)){
    const width=({grass:.073,tuft:.089,fern:.295,herb:.043,hedge:.134})[id]*size
    patch(x,z,width,width,0);return
   }
   if(id==='brush'||id==='bramble'){
    if(size<.41){patch(x,z,.69*size,.69*size,0);return}
    patch(x,z,.295*size,.29*size,3)
   }
   if(reuse||!meshType[id])return
   if(id==='bedrock'&&size<.057){
    const i=key(x,z)
    if(i>=0&&i<n&&m[13]+size>top[i])top[i]=min(ground[i]+.055,m[13]+size)
    return
   }
   raster(id,g,mtx)
  }


  // Exact squared Euclidean distance transform. The first scan finds the
  // closest solid in each column. The second builds the lower envelope of
  // parabolas across each row. This pads every shape by the same body radius.
  function seal(){
   const d=new Float32Array(n),sites=new Int32Array(w),cut=new Float64Array(w+1)
   for(let u=0;u<w;u++){
    let k=u,t=10000
    for(let v=0;v<h;v++,k+=w){t=mask[k]?0:t+1;d[k]=t*t}
    k-=w;t=10000
    for(let v=0;v<h;v++,k-=w){t=mask[k]?0:t+1;d[k]=min(d[k],t*t)}
   }
   for(let j=0;j<n;j+=w){
    let k=0;sites[0]=0;cut[0]=-Infinity;cut[1]=Infinity
    for(let u=1;u<w;u++){
     let a=sites[k],s=(d[j+u]-d[j+a]+u*u-a*a)/(2*(u-a))
     while(s<=cut[k]){a=sites[--k];s=(d[j+u]-d[j+a]+u*u-a*a)/(2*(u-a))}
     sites[++k]=u;cut[k]=s;cut[k+1]=Infinity
    }
    k=0
    for(let u=0;u<w;u++){
     while(cut[k+1]<u)k++
     const r=sites[k]
     gap[j+u]=sqrt(d[j+r]+(u-r)*(u-r))*step-body-skin
    }
   }
  }
  function interp(array,x,z){
   const fx=(x-x0)*density,fz=(z-z0)*density,u=floor(fx),v=floor(fz)
   const k=v*w+u,a=fx-u,b=fz-v
   return (array[k]*(1-a)+array[k+1]*a)*(1-b)+(array[k+w]*(1-a)+array[k+w+1]*a)*b
  }
  function clearance(x,z,actors=true){
   let d=border(x,z)
   if(d<0)return d
   d=min(d,interp(gap,x,z))
   for(const o of R.obstacles){
    if(o[2]===0)continue
    const a=x-o[0],b=z-o[1]
    d=min(d,sqrt(a*a+b*b)-o[2])
   }
   if(actors&&R.fellow){
    const a=x-R.fellow.x,b=z-R.fellow.z
    d=min(d,sqrt(a*a+b*b)-R.fellow.radius)
   }
   return d
  }
  function support(x,z){
   const a=surfaces(x,z)
   if(x<x0+.12||x>=-x0-.12||z<z0+.12||z>=zAt(h-2))return a
   return a+max(0,interp(top,x,z)-interp(ground,x,z))
  }
  function surfaceKind(x,z){
   if(R.boat||R.hall&&(!R.hill||z<4.71))return 'boards'
   const i=key(x,z)
   if(R.forest&&abs(x-R.curve(z))<R.riverWidth(z)+.63&&ground[i]<-.14)return 'ford'
   if(R.hill&&z<=7.28||top[i]-ground[i]>.048)return 'rock'
   if(coverage[i])return 'grass'
   return R.peak?'rock':'earth'
  }
  // Run only after sustained contact. The nearest physical feature determines
  // the walking cue, including a moving person or a temporary brush barrier.
  function contact(x,z){
   let distance=border(x,z),id=13
   for(const [a,b,r,kind] of R.obstacles){
    const d=hypot(x-a,z-b)-r
    if(r>0&&d<distance){id=kind;distance=d}
   }
   if(R.fellow){
    const d=hypot(x-R.fellow.x,z-R.fellow.z)-R.fellow.radius
    if(d<distance){id=11;distance=d}
   }
   const cx=round((x-x0)*density),cz=round((z-z0)*density)
   for(let j=cz-7;j<=cz+7;j++)for(let i=cx-7;i<=cx+7;i++){
    const k=i+j*w
    if(!mask[k])continue
    const d=hypot(xAt(i)-x,zAt(j)-z)-body-skin
    if(d<distance){id=mask[k];distance=d}
   }
   return id
  }
  // The player cannot arrive through a wall on the far side of a circle.
  function inRing(x,z){
   const g=R.goal,dx=g.x-x,dz=g.z-z
   if(dx*dx+dz*dz>R.radius**2)return false
   for(let i=1;i<=22;i++){
    if(mask[key(x+dx*i/22,z+dz*i/22)])return false
   }
   return true
  }
  function clear(x,z,a,b,actors=true,buffer=0){
   const dx=a-x,dz=b-z,length=sqrt(dx*dx+dz*dz)
   if(length<1e-6)return clearance(a,b,actors)>=buffer
   // Sphere-trace the clearance field, with smaller steps at tight corners.
   let u=0
   while(u<1){
    const r=clearance(x+dx*u,z+dz*u,actors)-buffer
    if(r<0)return false
    u+=min(.31,max(.023,.655*r))/length
   }
   return clearance(a,b,actors)>=buffer
  }
  function nearest(x,z,actors=true,margin=.047){
   if(clearance(x,z,actors)>=margin)return [x,z]
   const x1=round((x-x0)*density),z1=round((z-z0)*density)
   let best=Infinity,X,Z
   for(let r=0;r<max(w,h)&&r*step<=best+.089;r++){
    for(let v=z1-r;v<=z1+r;v++){
     const inc=r>0&&abs(z1-v)<r?r*2:1
     for(let u=x1-r;u<=x1+r;u+=inc){
      if(!inside(u,v))continue
      let a=xAt(u),b=zAt(v),dst=hypot(x-a,z-b)
      if(dst<best&&clearance(a,b,actors)>=margin){X=a;Z=b;best=dst}
     }
    }
   }
   return [X,Z]
  }
  function place(pos,actors=true){
   if(clearance(pos.x,pos.z,actors)>=0)return
   ;[pos.x,pos.z]=nearest(pos.x,pos.z,actors)
  }
  // A swept vertical capsule. Project only the inward component away from a
  // contacted normal, preserving the desired tangent at trunks and corners.
  function move(pos,dx,dz,actors=true){
   const subdivisions=ceil(sqrt(dx*dx+dz*dz)/.032)
   const vx=dx/subdivisions,vz=dz/subdivisions
   let x=pos.x,z=pos.z
   for(let j=0;j<subdivisions;j++){
    const a=x+vx,b=z+vz,d=clearance(a,b,actors)
    if(d>=.0002){x=a;z=b;continue}
    const e=.027,nx=clearance(a+e,b,actors)-clearance(a-e,b,actors),nz=clearance(a,b+e,actors)-clearance(a,b-e,actors)
    const len=sqrt(nx*nx+nz*nz)
    if(len<1e-8)break
    const ux=nx/len,uz=nz/len
    const forward=vx*ux+vz*uz
    const adjust=min(-d+.0009,max(0,-forward)+.0009)
    let X=a+adjust*ux,Z=b+adjust*uz
    if(clearance(X,Z,actors)>=0){x=X;z=Z;continue}
    // Stop at the last valid point if a second face blocks the tangent.
    let lo=0,hi=1
    for(let j=0;j<6;j++){
     const t=(lo+hi)*.5
     if(clearance(x+(X-x)*t,z+(Z-z)*t,actors)>=0)lo=t
     else hi=t
    }
    x+=(X-x)*lo;z+=(Z-z)*lo
    if(lo<.01)break
   }
   pos.x=x;pos.z=z
  }


  // The manual compass, the walking guide and the companion all use this
  // search. A direct segment must also pass the same clearance test.
  function plan(x,z,tx,tz,radius=0,actors=true){
   if(clear(x,z,tx,tz,actors,.026))return [[tx,tz]]
   const goal=[tx,tz]
   const offsets=[[-1,0],[0,-1],[1,0],[0,1],[-1,-1],[1,-1],[1,1],[-1,1]]
   const arrived=(a,b)=>radius>0&&hypot(tx-a,tz-b)<=radius&&inRing(a,b)
   function find(grid){
    const spacing=step*grid,N=ceil(w/grid),M=ceil(h/grid),all=N*M
    const cost=new Float32Array(all).fill(Infinity),score=new Float32Array(all),from=new Int32Array(all),slot=new Int32Array(all)
    const heap=new Int32Array(all+1)
    let end=0
    function put(i,f){
     score[i]=f
     let k=slot[i]||++end
     while(k>1&&score[heap[k>>1]]>score[i]){
      heap[k]=heap[k>>1];slot[heap[k]]=k;k>>=1
     }
     heap[k]=i;slot[i]=k
    }
    function pop(){
     let first=heap[1],last=heap[end--],k=1
     slot[first]=-1
     while(2*k<=end){
      let j=k*2
      if(j<end&&score[heap[j+1]]<score[heap[j]])j++
      if(score[last]<=score[heap[j]])break
      slot[heap[j]]=k;heap[k]=heap[j];k=j
     }
     if(end){heap[k]=last;slot[last]=k}
     return first
    }
    const xx=u=>x0+u*spacing,zz=v=>z0+v*spacing
    const left=round((x-x0)/spacing),head=round((z-z0)/spacing)
    for(let v=head-2;v<=head+2;v++)for(let u=left-2;u<=left+2;u++){
     const a=xx(u),b=zz(v)
     if(!clear(x,z,a,b,actors))continue
     const i=u+v*N
     cost[i]=hypot(x-a,z-b);from[i]=-1
     put(i,cost[i]+hypot(tx-a,tz-b))
    }
    let last=-1,tail=false
    while(end){
     const i=pop(),u=i%N,v=floor(i/N),a=xx(u),b=zz(v)
     const dt=hypot(tx-a,tz-b)
     if(dt<spacing*1.75&&clear(a,b,tx,tz,actors)){last=i;tail=true;break}
     if(arrived(a,b)){last=i;break}
     for(let k=0;k<8;k++){
      const dx=offsets[k][0],dz=offsets[k][1],j=i+dx+dz*N
      if(slot[j]===-1)continue
      const X=xx(u+dx),Z=zz(v+dz),dist=spacing*(k<4?1:Math.SQRT2)
      let next=cost[i]+dist
      if(next>=cost[j])continue
      const room=clearance(X,Z,actors)
      if(room<.002)continue
      // Leave a little room for turns and prefer a gentler line uphill.
      next+=dist*max(0,.303-room)*1.79+.29*abs(ground[key(a,b)]-ground[key(X,Z)])
      if(next>=cost[j]||!clear(a,b,X,Z,actors))continue
      cost[j]=next;from[j]=i
      put(j,next+hypot(tx-X,tz-Z))
     }
    }
    if(last<0)return null
    const chain=tail?[goal]:[]
    for(let i=last;i>=0;i=from[i])chain.push([xx(i%N),zz(floor(i/N))])
    const points=[],c=chain.reverse()
    for(let k=0,a=x,b=z;k<c.length;){
     let j=c.length-1
     const margin=min(.049,.63*clearance(a,b,actors))
     while(j>k&& !clear(a,b,c[j][0],c[j][1],actors,margin))j--
     ;[a,b]=c[j];points.push(c[j]);k=j+1
    }
    return points
   }
   return find(3)||find(1)
  }
  function track(x,z,tx,tz){
   const [a,b]=nearest(x,z,false),[c,d]=nearest(tx,tz,false)
   const chain=[[a,b],...plan(a,b,c,d,0,false)]
   const ns=[0]
   for(let j=1;j<chain.length;j++)ns.push(ns[j-1]+hypot(chain[j][0]-chain[j-1][0],chain[j][1]-chain[j-1][1]))
   const length=ns.at(-1)
   function at(walked){
    let i=1
    while(i<ns.length-1&&ns[i]<walked)i++
    const q=ns[i]===ns[i-1]?0:(min(length,max(0,walked))-ns[i-1])/(ns[i]-ns[i-1])
    return [chain[i-1][0]*(1-q)+chain[i][0]*q,chain[i-1][1]*(1-q)+chain[i][1]*q]
   }
   return {at,length,chain,angle(u){
    const [a,b]=at(u-.47),[c,d]=at(u+.42)
    return Math.atan2(a-c,b-d)
   }}
  }
  // A translucent layer on the handscroll shows each large obstacle, the
  // actual river banks and the crossing points at the scale of the walk.
  function mapLayer(){
   const image=document.createElement('canvas')
   image.width=w;image.height=h
   const ctx=image.getContext('2d'),data=ctx.createImageData(w,h),buf=data.data
   const palette=[0,0x102e22,0x132722,0x21432a,0x66c7cc,0x3b2114,0x42251c,0x142f21,0x251f0e,0x1a2b19]
   for(let i=0;i<n;i++){
    const type=mask[i]
    if(!type&&gap[i]>-.065)continue
    let col=palette[type]||0x17291f
    buf[4*i]=col>>16;buf[4*i+1]=col>>8&255;buf[4*i+2]=col&255;buf[4*i+3]=!type?78:type===4?148:192
   }
   ctx.putImageData(data,0,0);return image
  }
  function finish(){
   if(R.hall){
    for(let a of [-4.66,-1.95,1.95,4.66])for(let s of [-1,1]){
     patch(a,s*4.66,.355,.355,6);patch(s*4.66,a,.355,.355,6)
    }
    if(R.hill)for(let s of [-1,1])patch(s*1.756,6.95,.132,.132,6,true)
    if(R.i===15)patch(0,-1.55,1.008,.498,6,true)
   }
   if(R.boat){
    for(const s of [-1,1])patch(s*1.023,1.995,.197,.828,6,true)
    patch(.83,.67,.146,.146,6)
   }
   if(!reuse){
    seal();grid.map=mapLayer();E.landform=grid
   }
   field.map=grid.map;field.ms=performance.now()-traceStart
   R.foot=support
  }
  const field={w,h,x0,z0,step,mask,ground,top,coverage,meta,gap,key,border,batch,raster,patch,finish,clearance,support,place,move,clear,inRing,nearest,plan,track,contact,surfaceKind,
   type(x,z){return labels[mask[key(x,z)]]},grassy(x,z){return coverage[key(x,z)]>0}}
  return field
 }
 return {make,labels,body,skin}
})()

