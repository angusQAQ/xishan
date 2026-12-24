// Narrative map. A single handscroll ties the chapter menu and the in-world
// compass together. Geography is schematic, with west at the left of the map.
const Atlas=(()=>{
 const $=k=>document.getElementById(k)
 const places=[
  [80.5,77.7,'永州山林','forest',[0,1,2]],
  [90.8,54.9,'林泉宴遊','cup',[3,4,5]],
  [72.3,34.8,'法華西亭','temple',[6]],
  [49.3,54.2,'橫渡瀟水','boat',[7]],
  [37.5,56.2,'沿染溪','water',[8]],
  [21.7,37.9,'攀援西山','ascent',[9]],
  [26.8,10.8,'西山之巔','mount',[10,11,12,13,14]],
  [61.2,79.3,'秉燭作記','scroll',[15]]
 ]
 const where=i=>places.findIndex(r=>r[4].includes(i))
 const symbol=k=>Journal.icon(k)
 const next=i=>String(i+1).padStart(2,'0')
 const texture=()=>window.localGameAsset?.('assets/study/journey.jpg')||'assets/study/journey.jpg'
 let backdrop
 function small(c,i,p,angle){
  if(!backdrop){backdrop=new Image();backdrop.src=texture()}
  if(!backdrop.naturalWidth)return
  const [x,y]=places[where(i)]
  c.save();c.rotate(angle);c.globalAlpha=.76
  const w=1860,h=1047
  c.drawImage(backdrop,-Math.max(186,Math.min(w-186,w*x/100))-p.x*3,-Math.max(183,Math.min(h-186,h*y/100))-p.z*3,w,h)
  c.restore()
 }
 function open(ret){
  const J=Journal,save=Game.save
  let current=Game.state==='walking'?Game.index:save.started&&!save.ending?save.resume:0
  const groups=places.map(([x,y,name,icon,steps],j)=>'<button class="routeNode'+(steps.every(i=>save.done.includes(i))?' visited':'')+'" data-do="node" data-n="'+j+'" style="left:'+x+'%;top:'+y+'%" aria-label="'+name+'"><i>'+symbol(icon)+'</i><span>'+name+'</span><b>'+J.icon('check')+'</b></button>').join('')
  const route='<svg class="routes" viewBox="0 0 1672 941" preserveAspectRatio="none"><defs><path id="routeI" d="M1346 731Q1465 703 1547 643Q1539 592 1518 517"/><path id="routeII" d="M1209 327Q1142 306 1102 353T976 408Q926 430 824 510Q735 556 627 529L487 550Q371 573 327 548Q386 505 282 472T317 416L363 357Q281 319 258 288L303 261Q377 230 337 185Q372 117 448 101"/></defs><g class="ruled"><use href="#routeI"/><use href="#routeII"/></g><g class="pilgrim"><use href="#routeI" class="lineI"/><use href="#routeII" class="lineII"/></g></svg>'
  const base='<div class="mapBoard"><div class="mapPaper">'+route+groups+
   '<span class="landName first">永州群山</span><span class="landName river">瀟　水</span><span class="landName west">西　山</span><span class="landName dye">染　溪</span>'+
   '<span class="mapNorth">北'+J.icon('diamond')+'</span></div>'+
   '<aside class="travelBox"><div class="journeyPosition"><span id="mapCap"></span><i></i><span id="mapCount"></span></div>'+
   '<div class="travelSelectors"><button data-do="prev" aria-label="上一站">'+J.icon('back')+'</button><b id="mapPlace"></b><button data-do="nextStop" aria-label="下一站">'+J.icon('next')+'</button></div>'+
   '<p id="mapText"></p><div id="localSteps"></div>'+
   '<button data-do="level" id="travel" class="action">從此出發 '+J.icon('arrow')+'</button></aside>'+
   '<div class="mapTop"><small>柳宗元　／　始得西山宴遊記</small><div id="mapLabel">永州遊蹤</div></div>'+
   '<div class="mapChapters"><button data-do="first">第一章　未識西山</button><button data-do="second">第二章　始得真遊</button></div>'+
   '<div class="mapGuide">遊蹤示意　·　已歷 '+save.done.length+' / 16</div></div>'
  function select(i){
   current=(i+stations.length)%stations.length
   const j=where(current),r=stations[current],group=places[j]
   document.querySelectorAll('.routeNode').forEach((el,k)=>{
    el.classList.toggle('chosen',k===j);el.setAttribute('aria-pressed',String(k===j))
   })
   document.querySelectorAll('.mapChapters button').forEach((b,n)=>b.setAttribute('aria-pressed',String(r.ch===n)))
   $('mapCap').textContent='第'+(r.ch?'二':'一')+'章　'+chapters[r.ch]
   $('mapCount').innerHTML=next(current)+'  /  16'+(save.done.includes(current)?' '+J.icon('check'):'')
   $('mapPlace').textContent=r.place
   $('mapText').textContent=r.raw
   $('localSteps').innerHTML=group[4].length>1?group[4].map(k=>'<button data-do="part" aria-pressed="'+(current===k)+'" data-id="'+k+'" class="'+(current===k?'active':'')+'" title="'+stations[k].place+'" aria-label="'+stations[k].place+'">'+next(k)+'</button>').join(''):''
   $('travel').dataset.at=current
   $('panel').dataset.chapter=r.ch
   $('travel').innerHTML=(current===Game.index&&Game.state==='walking'?'回到原地':save.done.includes(current)?'重遊此處':'從此出發')+J.icon('arrow')
  }
  const travel=()=>{if(Game.state==='walking'&&current===Game.index)J.close();else Game.goto(current)}
  J.show({cap:'山水遊記',title:'遊蹤地圖',icon:'map',size:'atlas',back:ret,html:base,
   click:(cmd,el)=>{
    if(cmd==='nextStop')select(current+1)
    if(cmd==='prev')select(current-1)
    if(cmd==='first')select(0)
    if(cmd==='second')select(6)
    if(cmd==='node'){
     const group=places[+el.dataset.n][4]
     select(group.includes(current)?group[(group.indexOf(current)+1)%group.length]:group[0])
    }
    if(cmd==='part')select(+el.dataset.id)
    if(cmd==='level')travel()
   }})
  select(current)
  const keys=e=>{
   if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();select(current+(e.code==='ArrowLeft'?-1:1))}
   if(e.code==='Enter'&&document.activeElement.matches('.pages')){e.preventDefault();travel()}
   if(e.code==='KeyM'&&!e.repeat){e.preventDefault();J.goBack()}
  }
  document.addEventListener('keydown',keys)
  J.cleanup(()=>{document.removeEventListener('keydown',keys);delete $('panel').dataset.chapter})
 }
 return {open,small,places,where}
})()
