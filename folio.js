// A single spread is used for optional reading and for the two chapter stops.
// Each word points to a specific occurrence, so repeated words can have distinct glosses.
const Folio=(()=>{
 'use strict'
 const $=k=>document.getElementById(k)
 const subjects=['課文','字詞','賞析','作者']
 const pages=StudyTables.spreads.map(item=>item[0])
 const notes=[
  [['僇人　與　惴慄','我因革新失敗被貶永州。「僇人」是身分，「恒惴慄」是心情。一個「恒」字，說明不安一直都在。'],
   ['無遠不到　與　起而歸','「日」見遊覽頻密，「無遠不到」見足跡之廣。我與友人所到之處都飲酒入夢，醒來就走。「起」字頂真，節奏短促，看不出留戀。'],
   ['皆我有　與　未始知','我曾以為永州凡有異態的山水都已遊遍。「而」字一轉，原來還有一座西山。下一次遊山，我能看見甚麼？']],
  [['全文大意',reviews[2][1]],['寫作目的與寄意',reviews[2][2]],['兩個「始」','「始指異之」是第一次認識西山的獨特。「遊於是乎始」是第一次懂得真正的遊賞。「心凝形釋，與萬化冥合」正是精神自由、物我兩忘的境界。']]
 ]
 function label(no,text,flag=''){return '<div class="rubric"><span>'+no+'</span><strong>'+text+'</strong><small>'+flag+'</small></div>'}
 function paragraphs(i,one){
  return chapters.map((n,k)=>one!=null&&one!==k?'':'<div class="proseBlock" data-part="'+k+'"><div class="partMark">第'+(k?'二':'一')+'段　'+n+'</div><div class="readBody">'+stations.map((s,j)=>s.ch===k?'<span role="button" tabindex="0" class="phrase'+(j===i?' readNow':'')+'" data-do="phrase" data-i="'+j+'">'+s.raw+'</span>':'').join('')+'</div></div>').join('')
 }
 function analysis(ch){
  return label(ch?'終':'卷',ch?'全文大意與主旨':'句讀與心境',ch?'始得真遊':'未識西山')+notes[ch].map(([k,t])=>'<h3>'+k+'</h3><p>'+Journal.showLines(t)+'</p>').join('')
 }
 function detail(i,j){
  const J=Journal,s=stations[i],t=s.tokens[j],id=i+'-'+j,mem=Game.save.terms.includes(id),c=J.cueFor(i,j)
  return label(String(i+1).padStart(2,'0'),s.place,'點字查詞')+
   '<div class="passage">'+s.tokens.map(([x,y,k],n)=>'<span role="button" tabindex="0" aria-label="'+x+'，查閱詞義" class="'+(j===n?'readNow':'')+'" data-do="gloss" data-n="'+n+'">'+x+'</span>'+k).join('')+'</div>'+
   '<div class="inkBox"><div class="spread row"><strong>'+t[0]+'</strong><button class="redInk" data-do="keep" data-id="'+id+'" aria-pressed="'+mem+'">'+J.icon(mem?'check':'favorite')+(mem?'已收藏':'收藏')+'</button></div><div>'+t[1]+'</div>'+
   '<div class="cueEdit">'+c[1]+'</div><div class="row"><button class="inkAction" data-do="frame">'+J.icon('aim')+' 對景看字</button><button class="inkAudio" data-do="listen" aria-label="粵語讀音 '+t[0]+'">'+J.icon('voice')+' <span id="reciteName">聽讀字詞</span></button></div></div>'+
   '<h3>語譯</h3><p>'+s.trans+'</p><h3>細讀原句</h3><p>'+J.showLines(s.note)+'</p><p>'+J.showLines(J.extraNotes[i])+'</p>'
 }
 function open(tab=0,ret=Journal.close,state={}){
  const J=Journal,ic=J.icon,done=state.end!=null,ch=state.end
  const end=done?()=>Game.explore():ret
  const src=state.i??(Game.save.started?Game.index:0)
  state.i=src;state.j=state.j??Math.max(0,stations[src].tokens.findIndex(t=>t[0]===riddles[src][1]))
  let pos=state.g||0,finished=done&&ch===1||state.thesis
  function again(){open(tab,ret,state)}
  function turn(k,args={},rev=k<tab){
   Score.act('page')
   const tmp={i:state.i,j:state.j,g:pos,ref:state.ref,...args,turn:rev?-1:1}
   open(k,ret,tmp)
  }
  let left='',right='',foot='',upper='',pageset=''
  function diamond(k,n,v){return '<button data-do="'+k+'" class="pageDot'+(v?' focused':'')+'" aria-pressed="'+v+'" data-g="'+n+'">'+pages[n]+'</button>'}
  if(done){
   left=label(ch?'貳':'壹','始得西山宴遊記','唐　柳宗元')+paragraphs(-1,ch)
   right=analysis(ch)
   foot=J.btn('returnGame','自由探索',false,'aim')+J.btn('reopen','逐字研讀',false,'book')+'<b class="spacer"></b>'+(ch?J.btn('map','重遊山水',false,'map')+J.btn('home','主選單',true,'home'):('<button class="action" data-do="continue"><span>前往法華西亭</span>'+ic('arrow')+'</button>'))
   upper='<span>第'+(ch?'二':'一')+'章　'+chapters[ch]+'</span>'
  }else{
   upper=subjects.map((s,j)=>'<button data-do="tab" aria-pressed="'+(tab===j)+'" class="'+(tab===j?'now':'')+'" data-at="'+j+'">'+s+'</button>').join('')
   if(tab===0||tab===1){
    left=tab===0?label('文','始得西山宴遊記','唐　柳宗元')+paragraphs(state.thesis?-1:src):
      label('詞','隨文查字','共 256 個用例')+'<div class="wordFilter">'+ic('search')+'<input type="search" id="search" aria-label="搜尋字詞、詞義或粵音" placeholder="字詞、詞義或粵音" value="'+J.escape(state.q||'')+'"><label><input type="checkbox" id="savedTerms" '+(state.only?'checked':'')+'> 已收藏</label></div><div id="results">'+J.listWords(state.q,state.only)+'</div>'
    right=finished?analysis(1):detail(src,state.j)
    foot=J.btn('back',state.ref?'回賞析':'合卷',false,state.ref?'back':'closeBook')+(tab===0?J.btn('thesis','全文主旨',false,'scroll'):'')+'<b class="spacer"></b>'+J.btn('prevWord','上句',false,'back')+'<span id="pageNow">'+(src+1)+' / 16</span>'+J.btn('nextWord','下句',false,'next')
   }else if(tab===2){
    left=StudyTables.page(pos,0,label)
    right=StudyTables.page(pos,1,label)
    pageset=' studyPages'
    foot='<button class="pageArrow" data-do="previous" aria-label="前一組">'+ic('back')+'</button>'+pages.map((t,n)=>diamond('spread',n,n===pos)).join('')+'<button class="pageArrow" data-do="following" aria-label="下一組">'+ic('next')+'</button>'
   }else{
    left=label('傳','柳宗元','唐　子厚')+'<div class="scholarView" role="img" aria-label="柳宗元遊永州想像圖"></div><h3>柳宗元與永州</h3><p>'+bio+'</p>'
    right=label('志','山水與身世','元和四年')+'<h3>從長安到永州</h3><p>新政失敗後，柳宗元與另外七人先後被貶為司馬，史稱「八司馬」。一個在朝廷參與變革的人，突然成了無權的地方閒員。「僇人」和「恒惴慄」就從這段經歷而來。</p><h3>為西山作記</h3><p>'+J.showLines(reviews[2][2])+'</p><h3>天人合一</h3><p>'+J.showLines(topics[2][1])+'</p>'
    foot=J.btn('back',state.ref?'回賞析':'合卷',false,state.ref?'back':'closeBook')+'<b class="spacer"></b><a class="sbtn" href="realistic/index.html#Liu_Zongyuan" target="_blank" rel="noopener" aria-label="寫實原畫，另開分頁">'+ic('view')+' 寫實原畫</a>'
   }
  }
  const flap=state.turn===0?'':('<div class="flipping'+(state.turn===-1?' reverse':state.turn===1?'':' firstOpen')+'" aria-hidden="true"><i></i><b><span>西山遊記</span></b></div>')
  const body='<div class="bookTop"><strong>'+ic('book')+(done?'卷末細讀':'研讀手冊')+'</strong><div>'+upper+'</div></div>'+
   '<div class="codex'+pageset+'"><div class="folioLeaf" id="leafL" tabindex="0">'+left+'</div><div class="folioLeaf" id="leafR" tabindex="0">'+right+'</div>'+flap+'</div>'+
   '<div class="bookFoot '+(tab===2?'pageset':'')+'">'+foot+'</div>'
  J.show({cap:done?J.cap(ch):'柳宗元',title:done?ch?'全文大意與主旨':'句讀與心境':'研讀手冊',size:'folio',html:body,back:end,
   click:(k,b)=>{
    if(k==='tab'){if(tab!==+b.dataset.at)turn(+b.dataset.at)}
    if(k==='spread'||k==='previous'||k==='following'){
     const t=k==='spread'?+b.dataset.g:(pos+(k==='previous'?pages.length-1:1))%pages.length
     if(t!==pos)turn(2,{g:t},k==='previous'||k==='spread'&&pos>t)
    }
    if(k==='reference'){
     const [i,j]=b.dataset.id.split('-').map(Number)
     const offset=[$('leafL').scrollTop,$('leafR').scrollTop,document.querySelector('.codex').scrollTop]
     const restore=()=>{
      open(2,ret,{i:state.i,j:state.j,g:pos,turn:-1})
      $('leafL').scrollTop=offset[0];$('leafR').scrollTop=offset[1]
      document.querySelector('.codex').scrollTop=offset[2]
      document.querySelector('.passageLink[data-id="'+i+'-'+j+'"]')?.focus({preventScroll:true})
     }
     open(0,restore,{i,j,turn:1,ref:true,right:true})
    }
    if(k==='thesis'){Recital.stop();state.thesis=true;showRight(analysis(1))}
    if(k==='station'||k==='phrase'||k==='gloss'){
     let [i,j]=k==='station'?b.dataset.id.split('-').map(Number):k==='phrase'?[+b.dataset.i]:[state.i,+b.dataset.n]
     if(done){open(0,again,{i});return}
     select(i,j,k!=='gloss')
    }
    if(k==='prevWord'||k==='nextWord')select((state.i+(k==='prevWord'?15:1))%16,undefined,true,true)
    if(k==='keep')J.bookmark(b)
    if(k==='frame'){
     state.scroll=$('leafL').scrollTop
     Game.inspect(state.i,state.j,j=>{state.j=j;state.turn=0;state.right=true;again()})
    }
    if(k==='listen'){
     if(!Game.save.pref.sound||!Game.save.pref.recite){$('reciteName').textContent='請在設定開啟誦讀與聲音';return}
     Score.start()
     if(Recital.cue==='word:'+state.i+'-'+state.j&&(Recital.active||!Recital.ready))Recital.stop()
     else Recital.term(state.i,state.j)
    }
    if(k==='continue')Game.goto(6)
    if(k==='returnGame')Game.explore()
    if(k==='reopen')open(0,again,{i:ch?6:0})
    if(k==='map')J.contents(again)
   }
  })
  if(done&&!ch)document.querySelector('.bookFoot [data-do=continue]').focus({preventScroll:true})
  state.turn=0
  function showRight(html){
   $('leafR').innerHTML=html;$('leafR').scrollTop=0
   if(innerWidth<=740&&innerHeight>innerWidth*.94)$('leafR').scrollIntoView({block:'start',behavior:Game.save.pref.motion?'smooth':'instant'})
  }
  function select(i,j,scroll,view=false){
   const r=stations[i]
   const first=Math.max(0,r.tokens.findIndex(t=>t[0]===riddles[i][1]))
   state.i=i;state.j=j??first;state.thesis=false;Recital.stop()
   if(j!=null)Game.collect(i,j,true)
   $('pageNow').textContent=(i+1)+' / 16'
   $('leafL').querySelectorAll('.phrase').forEach(b=>b.classList.toggle('readNow',+b.dataset.i===i))
   if(view)$('leafL').querySelector('.readNow')?.scrollIntoView({block:'nearest'})
   const old=$('leafR').scrollTop
   showRight(detail(i,state.j))
   if(!scroll)$('leafR').scrollTop=old
   Score.act('page')
  }
  if(tab===1){
   function filter(){state.only=$('savedTerms').checked;state.q=$('search').value;$('results').innerHTML=J.listWords(state.q,state.only)}
   $('search').oninput=filter;$('savedTerms').onchange=filter
  }
  if(state.scroll)$('leafL').scrollTop=state.scroll
  else if(tab===0&&!done&&src>0)$('leafL').querySelector('.readNow')?.scrollIntoView({block:'nearest'})
  if(state.right)$('leafR').scrollIntoView({block:'nearest'})
  const onKey=e=>{
   if(e.target.matches('[role=button]')&&['Space','Enter'].includes(e.code)){e.preventDefault();e.target.click()}
   if(!e.target.matches('input')&&!e.repeat){
    if(['ArrowLeft','ArrowRight'].includes(e.code)&&!done&&tab!==3){
     const k=tab===2?e.code==='ArrowLeft'?'previous':'following':e.code==='ArrowLeft'?'prevWord':'nextWord'
     e.preventDefault();$('panel').querySelector('[data-do='+k+']')?.click()
    }
    if(e.code==='KeyB'&&!done){e.preventDefault();J.goBack()}
   }
  }
  document.addEventListener('keydown',onKey)
  const audio=setInterval(()=>{
   const e=$('reciteName')
   if(e&&Game.save.pref.recite&&Game.save.pref.sound)e.textContent=Recital.unavailable?'錄音暫未能讀取':Recital.active?'停止誦讀':Recital.cue.startsWith('word:')&&!Recital.ready?'準備誦讀':'聽讀字詞'
  },160)
  J.cleanup(()=>{Recital.stop();clearInterval(audio);document.removeEventListener('keydown',onKey)})
 }
 return {open}
})()

