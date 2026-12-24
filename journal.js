// Textual notes and settings. Folio and Atlas share this modal and return focus trail.
const Journal=(()=>{
 const $=id=>document.getElementById(id),box=()=>$('panel'),next=i=>String(i+1).padStart(2,'0')
 const icon=k=>'<svg aria-hidden="true"><use href="#i-'+k+'"/></svg>'
 const cap=i=>i===2?'全篇・回望西山':'第'+(i?'二':'一')+'章・'+chapters[i]
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const showLines=s=>s.replace(/「([^」]+)」/g,'<em>「$1」</em>')
 let back=null,was=null,page=null,dispose=null
 const active=()=>!$('backdrop').hidden
 function close(){
  dispose?.();dispose=null
  if(!active())return
  $('backdrop').hidden=true;box().innerHTML='';back=null;page=null
  if(was?.isConnected&&was.offsetParent)was.focus({preventScroll:true})
  was=null
  Game.popup(false)
 }
 function goBack(){if(back)back();else close()}
 function btn(act,title,hot=false,ic='',extra=''){
  return '<button class="'+(hot?'action':'sbtn')+'" data-do="'+act+'" '+extra+'>'+(ic?icon(ic):'')+title+'</button>'
 }
 const prev=(label='返回')=>btn('back',label,['完成','明白了'].includes(label),['完成','明白了'].includes(label)?'check':'back')
 function show(p){
  dispose?.();dispose=null
  if(!active()){was=document.activeElement;Game.popup(true)}
  $('backdrop').hidden=false;box().className=p.size||'';back=p.back||close;page=p
  box().innerHTML='<div class="cap">'+icon(p.icon||'scroll')+p.cap+'</div><h2 id="heading">'+p.title+'</h2>'+
   (p.canClose===false?'':'<button class="circle" id="close" aria-label="返回" data-do="back">'+icon('exit')+'</button>')+
   (p.tabs||'')+'<div class="pages" tabindex="-1">'+p.html+'</div>'+(p.foot?'<div class="row foot">'+p.foot+'</div>':'')
  box().querySelector('.pages').focus({preventScroll:true})
  box().onclick=e=>{
   const el=e.target.closest('button,[role=button]')
   if(!el||el.disabled)return
   let cmd=el.dataset.do
   if(cmd==='back'){Score.act('close');goBack();return}
   if(cmd==='home'){close();Game.home();return}
   if(cmd==='act'){Game.interact();return}
   Score.act()
   p.click?.(cmd,el)
  }
 }
 function cleanup(fn){dispose=fn}
 function terms(i,mode='line'){
  return stations[i].tokens.map(([x,y,k],j)=>'<button data-token="'+i+'-'+j+'" aria-label="'+x+'，查閱詞義">'+x+'</button>'+k).join('')
 }
 // A grammatical word shares the moment it connects, so every occurrence links to a scene.
 function cueFor(i,j){
  const t=stations[i].tokens,c=Staging.cues[i],ch=t.slice(0,j).reduce((n,a)=>n+a[0].length,0)
  let count=0,last=0
  for(let k=0;k<c.length;k++){
   if(i===7)return c[0]
   if(ch>=count)last=k
   count+=c[k][1].replace(/[，。；、]/g,'').length
  }
  return c[last]
 }
 function bookmark(b){
  const id=b.dataset.id,terms=Game.save.terms
  if(terms.includes(id))terms.splice(terms.indexOf(id),1);else terms.push(id)
  const on=terms.includes(id);b.innerHTML=icon(on?'check':'favorite')+(on?'已收藏':'收藏');b.setAttribute('aria-pressed',String(on));Game.persist()
 }
 const extraNotes=[
 '「僇人」與「惴慄」一因一果。因革新失敗而被貶，才有下文遊山排遣憂懼的舉動。',
 '「施施」「漫漫」均用疊詞。「上」「入」記腳步移動，帶出步移法。',
 '這裏的「窮」是走到盡頭。溪、泉、石看似引人，作者卻沒有細寫景色。',
 '「醉」「卧」前後頂真。接連的動作寫出慣常生活，沒有一刻細看山水。',
 '「覺而起，起而歸」是整齊短句。試把它和「而猶不欲歸」對讀。',
 '先用「凡」「皆」把話說滿，再用「而」轉折，為下一段的驚喜留下空間。',
 '「始指異之」的「始」解作「這才」，回應上文「未始知」。從前只說「日」，這次卻記得確切日期。',
 '「遂」把心動和行動連起來。按教育局注釋，本文所記湘江是指瀟水。',
 '試按腳步把「過、緣、斫、焚、窮、攀援」串起來。動詞寫出遊蹤，也寫出決心。',
 '先寫座下的數州土地。身體的放鬆，為精神上的解脫作準備。',
 '把「垤」對上高地，「穴」對上低地。讀者由周圍群山的渺小推知西山的高峻。',
 '「青」「白」借代山和水。近山與遠水一直連到天邊，視線由俯望改為環視。',
 '「悠悠乎」和「洋洋乎」兩個長句，從山勢推向無涯的宇宙，與前段的急促短句相映。',
 '從前「傾壺而醉」，醒了即走。此時「不知日之入」，心神已完全投入景物。',
 '前一個「至」指暮色來到，後一個表示直至。眼前愈暗，作者心裏反而愈明白。',
 '「始」既指第一次認識西山，亦指第一次領會真遊。「志」通「誌」，點明寫作緣起。'
 ]
 function background(){
  show({cap:'序章・唐　元和四年',title:'我叫柳宗元，字子厚。',icon:'start',size:'wide',html:
   '<div class="grid intro"><div class="panel-cover" role="img" aria-label="柳宗元回望永州群山"></div><div><h3>被貶永州以後</h3><p>四年前，我參與永貞革新。新政失敗，我從長安來到永州，做一個無實權的司馬。</p><p>我常常害怕。只要得閒，便與友人走入深林，直至醉倒。我以為永州的奇山，早已遊遍。</p><p class="minor">這段獨白依作者生平改寫。你將以柳宗元的眼睛，重走《永州八記》的第一段旅程。</p></div></div>'+
   '<div class="note">用 <kbd>W A S D</kbd> 行走，點一下畫面，移動滑鼠環顧。走入螢光黃圈即可展開劇情。按 <kbd>Tab</kbd> 可點選景物或原文查詞。</div>',
   foot:prev('主選單')+btn('controls','操作說明',false,'keyboard')+'<span class="right"></span>'+btn('start','走進永州',true,'next'),
   click:k=>{if(k==='controls')controls(background);if(k==='start')Game.goto(0)}
  })
 }
 function contents(ret=close){Atlas.open(ret)}
 const entries=stations.flatMap((s,i)=>s.tokens.map(([word,desc],j)=>({word,desc,i,j,id:i+'-'+j})))
 function listWords(search='',only=false){
  const q=search.trim().toLowerCase()
  let items=entries.filter(e=>(!only||Game.save.terms.includes(e.id))&&(!q||[e.word,e.desc,stations[e.i].place].some(s=>s.toLowerCase().includes(q))))
  if(!items.length)return '<p class="minor">'+(only?'還沒有相符的收藏。可從課文的詞義欄加入。':'沒有相符的字詞，試試單字、詞義或粵音。')+'</p>'
  return '<div class="minor">找到 '+items.length+' 個用例</div>'+items.map(e=>'<button data-do="station" class="list-row gloss" data-id="'+e.id+'"><small>'+next(e.i)+'</small><strong>'+e.word+'</strong><b>'+e.desc+'</b>'+icon('next')+'</button>').join('')
 }
 function study(tab=0,ret=close,state={}){Folio.open(tab,ret,state)}
 function chapterEnd(ch){Folio.open(0,()=>Game.explore(),{end:ch,i:ch?15:5})}
 function reading(i,ret=close,token){Folio.open(0,ret||close,{i,j:token})}
 function report(ret){
  const a=Game.save
  const terms=a.terms.map(k=>{let [i,j]=k.split('-').map(Number);const t=stations[i].tokens[j];return stations[i].place+'　'+t[0]+'　'+t[1]})
  const text=['《始得西山宴遊記》學習紀錄','已遊歷 '+a.done.length+' ／ 16 站','尋詞印記 '+a.seals.length+' ／ 16 枚','收藏字詞 '+a.terms.length+' 個',...terms].join('\n')
  show({cap:'本機存檔',title:'學習紀錄',back:ret,html:'<p>'+text.split('\n').slice(1,4).join('<br>')+'</p><div class="note">'+(terms.length?terms.join('<br>'):'在研讀手冊點選字詞，即可加入收藏。')+'</div>',foot:prev()+btn('export','儲存紀錄',false,'scroll')+btn('wordbook','字詞簿',true,'book'),click:k=>{
   if(k==='wordbook')study(1,()=>report(ret),{only:terms.length>0})
   if(k==='export'){
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));a.download='西山學習紀錄.txt'
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),800)
   }
  }})
 }
 function controls(ret){
  show({icon:'aim',cap:'漫遊永州',title:'操作說明',back:ret,html:'<div class="keys">'+[
   ['W A S D','向前、向左、向後、向右行走。按住 Shift 快步。'],
   ['滑鼠','點一下場景鎖定滑鼠。移動滑鼠轉身，以中央十字瞄準標註後點按查詞。若瀏覽器限制鎖定，可按住左鍵拖動或用方向鍵環顧。'],
   ['Tab','釋放游標以點按字詞或工具列。再按 Tab 或點一下場景，便能繼續環顧。'],
   ['觸控','拖動左下方搖桿行走，在其餘空白處滑動可轉動視角。'],
   ['黃圈','走進黃圈，鏡頭自動切入故事。按一次 G 即可自動繞過障礙，走到黃圈。途中可環顧四周，再按 G 或用 WASD 移動即可停止引路。'],
   ['互動','依手勢提示拖動、按住或點選物件。也可使用畫面提示的按鍵。設定內可開啟自動示範。'],
   ['尋詞','點按原文回答尋詞提示。點按景物標註也可查詞義。'],
   ['對景看字','點詞義旁的「對景看字」可細看相關動作和原句。左右方向鍵換詞，空白鍵重看，Esc 返回原地。'],
   ['H','隱藏或顯示介面。'],
   ['空白鍵','略過故事鏡頭。按左右方向鍵可逐段回看。'],
   ['V','在有兩種鏡頭的劇情中，切換柳宗元的第一人稱視角和電影鏡頭。自由行走時固定為第一人稱。'],
   ['B ／ M','打開研讀手冊或遊蹤地圖。'],
   ['Esc','釋放游標或關閉視窗。點按右上角的房子即可返回主選單。']
  ].map(([k,t])=>'<div><b>'+k+'</b><span>'+t+'</span></div>').join('')+'</div>',foot:prev('明白了')})
 }
 function settings(ret=close){
  const a=Game.save.pref
  const select=(key,list)=>'<select data-pref="'+key+'">'+list.map(([v,t])=>'<option value="'+v+'" '+(String(a[key])===v?'selected':'')+'>'+t+'</option>').join('')+'</select>'
  const tick=(key,label)=>'<label class="checkpoint"><input type="checkbox" role="switch" data-pref="'+key+'" '+(a[key]?'checked':'')+'>'+label+'</label>'
  show({cap:'畫面・聲音・操作',title:'遊戲設定',icon:'wheel',back:ret,html:
   '<div class="settings"><label>畫面品質'+select('quality',[['auto','自動'],['fast','流暢'],['normal','精細'],['max','極致']])+'</label><label>視角靈敏度'+select('sensitivity',[['0.6','舒緩'],['1','標準'],['1.6','迅速']])+'</label><label>字體大小'+select('font',[['1','標準'],['1.23','放大']])+'</label><label>音量<input type="range" min="0" max="100" step="5" value="'+a.volume+'" data-pref="volume"></label></div>'+
   '<div class="grid tight"><div>'+tick('sound','開啟聲音')+tick('recite','男聲粵語誦讀')+tick('music','山水配樂')+tick('assist','自動示範互動')+tick('steady','關閉行走晃動')+'</div><div>'+tick('labels','顯示字詞標註')+tick('translation','顯示鏡頭語譯')+tick('motion','選單動態效果')+tick('self','人物劇情預設第一人稱')+'</div></div>'+
   '<p class="minor">極致畫質會提高陰影與地形精度，並使用即時水面反射。如裝置較慢，請選流暢。設定自動儲存。</p>',
   foot:prev('完成')+btn('controls','操作說明',false,'keyboard')+btn('info','學習紀錄',false,'scroll'),click:k=>{if(k==='controls')controls(()=>settings(ret));if(k==='info')report(()=>settings(ret))}})
  box().querySelectorAll('[data-pref]').forEach(el=>{
   el.oninput=()=>{let key=el.dataset.pref;a[key]=el.type==='checkbox'?el.checked:key==='quality'?el.value:+el.value;Game.config(key);Game.persist()}
  })
 }
 return {show,active,close,goBack,background,contents,study,reading,chapterEnd,extraNotes,showLines,listWords,bookmark,escape,settings,controls,icon,terms,btn,cleanup,cap,cueFor}
})()
