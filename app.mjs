import {bodyFields, categories, occasions, weather, itemFields, editorials, html as h, two, words, uid, clone,
  dayKey, newLibrary, emptyLook, visibleItems, itemById, filterItems, inLook, addPiece, removePiece, deletePiece,
  arrange, transform, saveDraft, removeLook, toggleDay, ranked, match, advice, swapPiece} from './library.mjs?v=2'
import {startStore, makeBackup, readBackup, prepareRestore} from './storage.mjs?v=2'
import {loadImage,importPhoto,cutout,download,poster} from './media.mjs?v=2'
import {icon,btn,ib,primary,strip,select,field,textArea,formEnd,empty,row,formHead,formBody,filePicker,bodyPlaceholder} from './ui.mjs?v=2'

const $ = (sel,parent=document)=>parent.querySelector(sel)
const $$ = (sel,parent=document)=>[...parent.querySelectorAll(sel)]
const main=$('#main'), header=$('#header'), bottom=$('#bottom'), panel=$('#panel'), toastEl=$('#toast')
const routes={closet:'衣柜',studio:'搭配',looks:'造型',journal:'灵感'}
const activeRoute=()=>Object.hasOwn(routes,location.hash.slice(1))?location.hash.slice(1):'closet'
const ui={page:activeRoute(),filter:'全部',search:'',searching:false,studioFilter:'全部',studioQuery:'',
  group:'今日',refID:'',homeRef:'',selected:'',month:new Date(),date:'',looksGroup:'全部',feedback:'',area:routes[activeRoute()]}
const filters=['全部','我的','收藏','外套','上装','下装','鞋履','包袋','配饰','连身']
let lib=newLibrary(), images={}, store, toastTimer, undo=[], redo=[], notice='', session=null, saveCount=0
let mediaDraft='', original='', editing='', generatedURL='', panelAction=null, focusBefore=null
const draft=()=>lib.draft
const media=i=>i?.sample||i?.recipe?i.photo:images[i?.photo]||''
const garment=id=>itemById(lib,id)
const shown=(item,alt='',attrs='')=>media(item)?`<img src="${media(item)}" alt="${h(alt)}" draggable="false" ${attrs}>`:
  `<span class="no-photo">${icon('hanger',36)}<span>${h(item.name||item.title)}</span><small>${h(item.color||item.category)}</small></span>`
const hidden='disabled aria-disabled="true"'
function toast(message,action='',label='',id='',ms=2950) {
  clearTimeout(toastTimer)
  const place=panel.open?panel:document.body
  if(toastEl.parentNode!==place) place.append(toastEl)
  toastEl.innerHTML=`<span>${h(message)}</span>${action?btn(action,h(label)+icon('arrow',15),'',id):''}`
  toastEl.hidden=false
  toastTimer=setTimeout(clearToast,ms)
}
function clearToast() {
  clearTimeout(toastTimer)
  toastEl.hidden=true
  if(toastEl.parentNode!==document.body) document.body.append(toastEl)
}
function showWarning(message) {
  notice=message
  const banner=$('#warning')
  banner.hidden=!message
  banner.innerHTML=message?h(message)+' '+btn('data','管理数据','text-link')+' '+btn('refresh','重新载入','text-link'):''
}
async function persist() {
  if(!store) return false
  saveCount++
  try {
    await store.commit(lib,images)
    if(notice) showWarning('')
    return true
  } catch(err) {
    showWarning(err.conflict ? err.message : '本次更改未能保存。请先导出备份，并检查浏览器存储空间。')
    return false
  } finally {saveCount--}
}
function openPanel(title,body,kicker='',cls='') {
  clearToast()
  if(!panel.open) focusBefore=document.activeElement
  if(generatedURL && cls!=='poster-sheet') {URL.revokeObjectURL(generatedURL);generatedURL=''}
  panel.className=cls
  panel.innerHTML=formHead(title,kicker)+`<div class="panel-content">${body}</div>`
  document.body.classList.add('locked')
  if(!panel.open) panel.showModal()
  panel.scrollTop=0
  $('[data-act="dismiss"]',panel)?.focus({preventScroll:true})
}
function closePanel() {
  clearToast()
  if(panel.open) panel.close()
  panel.innerHTML=''
  if(generatedURL) URL.revokeObjectURL(generatedURL)
  generatedURL=mediaDraft=original=editing=''
  panelAction=null
  document.body.classList.remove('locked')
  if(focusBefore?.isConnected) focusBefore.focus({preventScroll:true})
  focusBefore=null
}
function confirmBox(title,message,label,fn,danger=false) {
  panelAction=fn
  openPanel(title,`<p class="prose">${h(message)}</p><div class="confirm-actions">
    ${btn('dismiss','取消','outline')}${btn('confirmed',h(label),'primary '+(danger?'danger':''))}</div>`)
}
function errorText(message) {
  const el=$('.form-error',panel)
  if(el) {el.hidden=!message; el.textContent=message; if(message) el.scrollIntoView({block:'nearest'})}
  else toast(message)
}
function navLinks() {
  return Object.entries(routes).map(([key,title])=>{
    const current=ui.page===key
    const number=key==='studio'&&draft().layers.length?`<sup>${draft().layers.length}</sup>`:''
    return btn('goto',`<span class="nav-symbol">${icon(key,20,current&&key==='closet')}</span><span>${title}</span>${number}`,current?'active':'',key,`aria-label="${title}" ${current?'aria-current="page"':''}`)
  }).join('')
}
function renderHeader() {
  const nav=navLinks()
  document.body.dataset.page=ui.page
  document.title=ui.page==='closet'?'ARCHIVE 衣柜':routes[ui.page]+' · ARCHIVE 衣柜'
  header.innerHTML=`<div class="wrap header-inner">${btn('goto','<i class="word">Archive</i>','brand','closet','aria-label="Archive 衣柜首页"')}
    <nav aria-label="主导航">${nav}</nav>
    <div class="tools">${btn('feedback',icon('speak',20)+'<span>反馈</span>','feedback-link','','aria-label="试用反馈" title="试用反馈"')}
    ${ib('account','我的档案与备份','user','', 'account',22)}
    ${btn('new-item',icon('plus',18)+'<span>添加单品</span>','add-header','','aria-label="添加单品"')}</div></div>`
  bottom.innerHTML=nav
}
function navigate(page,changeURL=true) {
  if(panel.open) closePanel()
  clearToast()
  ui.page=Object.hasOwn(routes,page)?page:'closet'
  ui.selected=''
  if(changeURL && activeRoute()!==ui.page) history.pushState({},'',ui.page==='closet'?location.pathname+location.search:'#'+ui.page)
  render()
  window.scrollTo(0,0)
  main.focus({preventScroll:true})
}
function render() {
  const oldScroll=new Map($$('.strip,#tray,.mini-grid',main).map((el,i)=>[i,[el.scrollLeft,el.scrollTop]]))
  renderHeader()
  main.innerHTML=({closet:wardrobe,studio:studio,looks:lookbook,journal:journal})[ui.page]()
  $$('.strip,#tray,.mini-grid',main).forEach((el,i)=>{
    const [x,y]=oldScroll.get(i)||[0,0]
    el.scrollLeft=x;el.scrollTop=y
    revealFilter(el)
  })
}
function revealFilter(strip) {
  const active=$('.active',strip)
  if(!active || !strip.matches('.strip')) return
  const bounds=strip.getBoundingClientRect(), r=active.getBoundingClientRect()
  if(r.left<bounds.left || r.right>bounds.right) strip.scrollLeft+=r.left-bounds.left-20
}
function sectionHead(title,kicker,extra='',cls='') {
  return `<div class="section-head ${cls}"><div class="heading"><h1>${h(title)}</h1>
    <span class="micro">${h(kicker)}</span></div><div class="head-buttons">${extra}</div></div>`
}
function dayList() {
  const list=ranked(lib)
  return list.length?list:ranked(lib,new Date(),'已隐藏')
}
function homeEdit() {
  const list=dayList()
  const i=Math.max(0,list.findIndex(r=>r.id===ui.homeRef))
  const ref=list[i],id=ref.id
  if(!ranked(lib).length) return `<aside class="home-edit all-muted">${empty('已看完全部灵感','可以从已隐藏的造型中恢复喜欢的搭配。',primary('show-hidden','管理灵感'),'journal')}</aside>`
  return `<aside class="home-edit">
    <div class="edit-bar"><span class="micro">DAILY EDIT</span><span class="fine">${dayKey().replaceAll('-','.')}</span>
      <div class="pager">${ib('home-prev','上一套灵感','left','', '',16)}<span>${two(i+1)} / ${two(list.length)}</span>${ib('home-next','下一套灵感','right','','',16)}</div></div>
    ${btn('open-ref',shown(ref,ref.title,'fetchpriority="high"')+`<span class="zoom">${icon('external',17)}</span>`,'edit-photo',id,`aria-label="查看灵感 · ${h(ref.title)}"`)}
    <div class="edit-caption">
      <div><span class="micro mobile-kicker">今日灵感　/　${two(i+1)}</span>${btn('open-ref',h(ref.title),'edit-title',id)}
      <div class="tags">${words(ref.tags).map(t=>h(t)).join('　/　')}</div></div>
      ${primary('try','试搭这套',id,'external','try-btn')}
    </div></aside>`
}
function searchBox(value,role) {
  return `<div class="search-box">${icon('search',19)}<input id="${role}" type="search" value="${h(value)}" placeholder="搜单品、品牌、货号或颜色" aria-label="搜索单品" autocomplete="off">${role==='query'?btn('search','取消'):''}</div>`
}
function wardrobe() {
  return `<div class="wrap home">
    <section class="catalog">
      ${sectionHead('我的衣柜','WARDROBE  /  '+two(visibleItems(lib).length),
        ib('search',ui.searching?'关闭搜索':'搜索单品',ui.searching?'close':'search','','',20)+
        ib('wardrobe-menu','衣柜选项','more','','',21))}
      ${ui.searching?searchBox(ui.search,'query'):''}
      ${strip('filter',filters,ui.filter,'wardrobe-strip')}
      <div id="catalog-list">${catalogProducts()}</div>
      <div class="catalog-end"><span>${visibleItems(lib).length} 件单品　·　${lib.items.length} 件自有</span>${btn('data',icon('lock',14)+'数据与隐私')}</div>
    </section>
    ${homeEdit()}</div>`
}
function catalogProducts() {
  const list=filterItems(lib,ui.filter,ui.search)
  if(!list.length) {
    if(ui.search.trim()) return empty('没有找到相关单品','换一个关键词，或清除筛选条件。',primary('clear-filter','查看全部'),'search')
    if (ui.filter==='收藏') return empty('还没有收藏的单品','打开单品详情，点爱心就能把它放在这里。',primary('clear-filter','看看衣柜'),'heart')
    return empty(ui.filter==='我的'?'从第一件衣服开始':'这里还没有单品','拍一张照片，或只填写名称与类别。',primary('new-item','添加单品','','plus')+(lib.hideSamples?btn('samples','显示示例单品','text-link'):''))
  }
  return `<div class="products">${list.map((item,i)=>{
    const selected=inLook(draft(),item.id)
    return `<article class="product">
      ${btn('detail',shown(item,'',i<6?'':'loading="lazy"')+
        (lib.favorites.includes(item.id)?`<span class="marker">${icon('heart',15,true)}</span>`:'')+
        (!item.sample?'<span class="own">自有</span>':''),'product-tile',item.id,`aria-label="查看${h(item.name)}"`)}
      <div class="product-caption">${btn('detail',`<strong>${h(item.name)}</strong><small>${h([item.color,item.size].filter(Boolean).join('　/　')||item.category)}</small>`,'product-info',item.id)}
      ${ib('toggle-piece',(selected?'从搭配移除':'加入搭配')+' · '+item.name,selected?'check':'plus',item.id,'quick'+(selected?' selected':''),19,`aria-pressed="${selected}"`)}</div></article>`
  }).join('')}</div>`
}
function itemDetail(id) {
  const i=garment(id), favorite=lib.favorites.includes(id), has=inLook(draft(),id)
  const fields=[['品牌','brand'],['货号','code'],['尺码','size'],['颜色','color'],['材质','material'],['版型','fit'],['实测','measurements'],['标签','tags']]
  openPanel(i.name,`<div class="product-view">${shown(i,i.name)}
    ${ib('favorite',favorite?'取消收藏':'收藏单品','heart',id,'',23,`aria-pressed="${favorite}"`,favorite)}</div>
    <dl class="specs">${fields.filter(([,key])=>i[key]).map(([label,key])=>`<div><dt>${label}</dt><dd>${h(i[key])}</dd></div>`).join('')}</dl>
    <div class="form-end">${btn(i.sample?'copy-piece':'edit-piece',i.sample?'复制到我的':'编辑单品','outline',id)}
    ${primary('wear',has?'查看搭配':'加入并试搭',id,'external')}</div>
    ${i.sample?'':btn('delete-piece','删除单品','text-link warn',id)}`,i.category+(i.sample?'　/　示例单品':'　/　我的单品'))
}
function wardrobeMenu() {
  openPanel('衣柜选项',
    row('new-item','添加单品','plus')+row('profile','身体尺寸与全身照','user')+
    row('samples',lib.hideSamples?'显示示例单品':'隐藏示例单品','closet','','18 件')+
    row('data','备份与恢复','download')+row('feedback','试用反馈','speak')+
    `<p class="note">隐藏示例只影响衣柜列表和选衣范围，已保存的造型会保留原有单品。</p>`,'WARDROBE')
}

function record(before) {
  if (JSON.stringify(before)===JSON.stringify(draft())) return
  undo.push(before)
  if(undo.length>45) undo.shift()
  redo=[]
  persist()
}
function changeDraft(fn) {
  const before=clone(draft())
  fn(draft())
  record(before)
}
function step(back) {
  const from=back?undo:redo
  if(!from.length) return
  ;(back?redo:undo).push(clone(draft()))
  const previous=from.pop()
  if(previous.id && !lib.looks.some(l=>l.id===previous.id)) previous.id=''
  lib.draft=previous
  ui.selected=''
  persist()
  render()
}
function loadDraft(look) {
  const before=clone(draft())
  lib.draft=clone(look)
  record(before)
  ui.selected=''
  ui.studioFilter='全部';ui.studioQuery=''
  navigate('studio')
  if(before.layers.length) toast('已切换搭配，可撤销回到上一套','undo','撤销')
}
function togglePiece(id) {
  const removing=inLook(draft(),id)
  if(!removing && draft().layers.length>=24) {toast('一套最多放 24 件，请先移除一件。');return}
  changeDraft(look=>removing ? removePiece(lib,look,id) : addPiece(lib,look,id))
  ui.selected=removing?'':id
  render()
  if(ui.page==='closet') {
    if(!removing) toast(`已加入搭配 · ${draft().layers.length} 件`,'goto','查看搭配','studio',3900)
    else toast('已从搭配移除','undo','撤销')
  }
}
const cssBox=p=>`left:${p.x*100}%;top:${p.y*100}%;width:${p.w*p.s*100}%;height:${p.h*p.s*100}%;transform:translate(-50%,-50%) rotate(${p.r}deg)`
function board(look,editable=false,forceFlat=false) {
  const mode=forceFlat?'flat':look.mode
  const body=mode==='body'
  const bg=body?(lib.profile.photo?`<img class="body-bg" src="${images[lib.profile.photo]}" draggable="false" alt="我的全身照">`:bodyPlaceholder):''
  const slots=look.layers.map(l=>{
    const item=garment(l.id), p=l[mode]
    const contents=shown(item)
    const isSelected=editable && ui.selected===l.id
    const handle=editable?`<span class="resize" data-handle aria-hidden="true">${icon('resize',14)}</span>`:''
    const tag=editable?'button':'div'
    const attrs=editable?`type="button" data-layer="${l.id}" aria-label="调整${h(item.name)}" aria-pressed="${isSelected}"`:''
    return `<${tag} ${attrs} class="layer ${isSelected?'selected':''}" style="${cssBox(p)}">${contents}${handle}</${tag}>`
  }).join('')
  return `<div class="board ${mode} ${editable?'work':''}" ${editable?'id="canvas"':''}>${bg}${slots}
    ${editable&&!look.layers.length?`<div class="start-look">${icon('hanger',33)}<h3>选一件，开始搭配</h3>
      ${btn('starter','试搭今日灵感 '+icon('external',15),'text-link')}</div>`:''}</div>`
}
function miniature(item) {
  const active=inLook(draft(),item.id)
  return btn('toggle-piece',shown(item,'','loading="lazy"')+(active?`<span>${icon('check',12)}</span>`:''),
    'mini-item'+(active?' selected':''),item.id,`aria-pressed="${active}" aria-label="${active?'移除':'添加'}${h(item.name)}" title="${h(item.name)}"`)
}
function studioItems(expanded=false) {
  const list=filterItems(lib,ui.studioFilter,ui.studioQuery)
  if(!list.length) return empty('没找到单品','试试另一种筛选条件，或录入自己的衣服。',btn('new-item','添加单品','text-link'))
  return list.map(item=>expanded?`<div class="pick-cell">${miniature(item)}<small>${h(item.name)}</small></div>`:miniature(item)).join('')
}
function studio() {
  const d=draft(), empty=!d.layers.length
  const count=two(d.layers.length)
  const controls=ib('undo','撤销','undo','','',19,undo.length?'':hidden)+ib('redo','重做','redo','','',19,redo.length?'':hidden)+btn('save','保存','save-btn','',empty?hidden:'')
  return `<div class="wrap studio-wrap">
    <section class="studio-canvas">
      ${sectionHead('自由搭配','STUDIO',controls,'studio-title')}
      <div class="studio-upper">
        ${strip('mode',['平铺','上身'],d.mode==='flat'?'平铺':'上身')}
        <div>${d.mode==='body'?btn('adjust-profile',lib.profile.photo?'对齐照片':'添加照片','align-btn'):''}
        ${btn('arrange','自动排版','','',empty?hidden:'')}
        ${btn('layers',icon('layers',18)+d.layers.length,'layer-count','','aria-label="管理图层"')}
        ${ib('studio-menu','更多搭配操作','more')}</div>
      </div>
      <div class="canvas-frame">${board(d,true)}</div>
      <div id="selected-tools">${selectionTools()}</div>
    </section>
    <section class="studio-items">
      <div class="desktop-picker">
        ${sectionHead('选择单品','',ib('open-picker','展开选衣','resize','','',17))}
        ${strip('studio-filter',filters,ui.studioFilter)}
        <div class="mini-grid" id="stock">${studioItems(true)}</div>
      </div>
      <div class="mobile-picker">
        ${btn('open-picker',icon('plus',18)+'<span>选衣</span>','open-picker')}
        <div id="tray">${visibleItems(lib).map(miniature).join('')||btn('new-item','添加我的第一件单品','text-link')}</div>
      </div>
      <div class="desktop-brief"><div class="minor-title"><h2>造型建议</h2><span class="micro">${count} PIECES</span></div>
      <p class="summary">${h(advice(lib)[0]?.text||'选好单品后，会根据你的搭配和场合推荐可以补充的单品。')}</p></div>
      ${primary('advice','查看造型建议','','external','advice-btn')}
    </section></div>`
}
function selectionTools() {
  const l=draft().layers.find(l=>l.id===ui.selected)
  if(!l) return `<span class="fine assist">${draft().mode==='body'?'平面叠图仅供参考　·　拖动单品对齐':'点选单品编辑　·　拖动位置　·　双指缩放或旋转'}</span>`
  return `<div class="selected-tools">${btn('detail',h(garment(l.id).name),'selected-name',l.id)}
    ${btn('swap-panel',icon('swap',16)+'换一件','swap-panel',l.id)}
    ${ib('shrink','缩小','minus')}${ib('enlarge','放大','plus')}${ib('rotate','旋转 15°','rotate','','',18)}
    ${ib('front','移到最前','layers','','',18)}${ib('remove-selected','移除单品','bin','','',18)}${ib('deselect','完成调整','check')}</div>`
}
function swapPanel(id) {
  const item=garment(id)
  const others=visibleItems(lib).filter(i=>i.category===item.category && !inLook(draft(),i.id))
  const options=others.map(i=>btn('swap-piece',`<span class="tip-photo">${shown(i)}</span>
    <span>${h(i.name)}<small>${h([i.sample?'示例':'自有',i.color,i.size].filter(Boolean).join(' / '))}</small></span>
    <span>替换 ${icon('swap',17)}</span>`,'tip-item',i.id,`data-replace="${id}"`)).join('')
  openPanel('换一件'+item.category,
    `<p class="note">替换「${h(item.name)}」，保留平铺和上身的位置、大小与角度。</p>`+
    (options || empty('暂无可替换的同类单品','可以先去衣柜添加新的'+item.category+'，或在衣柜选项里显示示例单品。',primary('goto','去衣柜','closet'),'swap')),'SWAP')
}
function selectLayer(id) {
  ui.selected=id
  for(const b of $$('#canvas [data-layer]')) {
    b.classList.toggle('selected',b.dataset.layer===id)
    b.setAttribute('aria-pressed',String(b.dataset.layer===id))
  }
  if($('#selected-tools')) $('#selected-tools').innerHTML=selectionTools()
}
function updateSelected(change) {
  const d=draft(), l=d.layers.find(l=>l.id===ui.selected)
  if(!l) return
  changeDraft(()=>{
    l[d.mode]=change(l[d.mode])
    if(d.mode==='flat') d.manual=true
  })
  const button=$(`[data-layer="${l.id}"]`)
  if(button) button.style.cssText=cssBox(l[d.mode])
  renderHistory()
}
function renderHistory() {
  for (const [name,list] of [['undo',undo],['redo',redo]]) {
    const b=$(`[data-act="${name}"]`,main)
    if(!b) continue
    b.disabled=!list.length
    b.setAttribute('aria-disabled',String(!list.length))
  }
}
function picker() {
  openPanel('从衣柜选取',searchBox(ui.studioQuery,'picker-search')+
    strip('studio-filter',filters,ui.studioFilter)+`<div id="picker-stock" class="mini-grid">${studioItems(true)}</div>
    <div class="form-end">${btn('new-item','添加单品','outline')}${primary('finish-picker',`完成 · ${draft().layers.length} 件`,'','check')}</div>`,'WARDROBE','picker-panel')
  revealFilter($('.strip',panel))
}
function layersPanel() {
  const d=draft()
  openPanel('管理图层',`<p class="note">越靠上的单品，越靠近画面前方。点单品可以直接选中。</p>`+
    ([...d.layers].reverse().map((l,i)=>{
      const item=garment(l.id)
      return `<div class="layer-controls">${btn('layer-select',`<span>${shown(item)}</span>${h(item.name)}`,'layer-choose',l.id)}
        ${ib('layer-up','上移一层','up',l.id,'',16,i? '':hidden)}
        ${ib('layer-down','下移一层','down',l.id,'',16,i===d.layers.length-1?hidden:'')}
        ${ib('layer-remove','从搭配移除','close',l.id, '',17)}</div>`
    }).join('')||empty('画布还是空的','打开选衣，加入你想试穿的单品。',primary('open-picker','选衣'),'layers')),'LAYERS')
}
function raiseLayer(id,delta) {
  const list=draft().layers
  const i=list.findIndex(l=>l.id===id), j=Math.min(list.length-1,Math.max(0,i+delta))
  if(i>=0 && i!==j) changeDraft(()=>{list.splice(j,0,list.splice(i,1)[0])})
  render()
}
function studioMenu() {
  openPanel('搭配选项',row('open-picker','从衣柜选取','hanger')+row('layers','管理图层','layers','',draft().layers.length+' 件')+
    row('profile','身体尺寸与全身照','user')+(draft().layers.length?row('poster','导出造型图','download')+
      row('new-look','新建空白搭配','plus')+row('clear-tiles','清空画布','bin'):'')+
    `<p class="note">草稿自动留在当前浏览器。点「保存」可将这一套放进造型档案，之后继续修改。</p>`,'STUDIO')
}
function advicePanel() {
  const d=draft()
  const selectors=`<div class="field-grid">${select('occasion',occasions,d.occasion,'场合','occasion')}${select('climate',weather,d.climate,'天气','climate')}</div>`
  openPanel('造型建议',d.layers.length?
    selectors+`<div class="tips">${advice(lib).map((tip,i)=>`<article><div class="tip-title"><span class="micro">${two(i+1)}</span><h3>${h(tip.title)}</h3></div>
    <p>${h(tip.text)}</p>${tip.item?btn('add-tip',`<span class="tip-photo">${shown(tip.item)}</span>
    <span>${h(tip.item.name)}<small>${h([tip.item.sample?'示例':'自有',tip.item.color,tip.item.size].filter(Boolean).join(' / '))}</small></span>
    <span>${tip.replace?'替换':'试搭'} ${icon(tip.replace?'swap':'plus',17)}</span>`,'tip-item',tip.item.id,`data-replace="${h(tip.replace||'')}"`):''}</article>`).join('')}</div>
    <p class="note">建议依据单品标签、颜色、版型和所选场合生成，仅作搭配参考。</p><div class="form-end">${btn('dismiss','回到搭配','outline')}${primary('save','保存造型','','save')}</div>`:
    empty('先选一件单品','有了搭配，才能结合颜色、版型和场合给出建议。',primary('open-picker','开始选衣')),'STYLING NOTES')
}
function savePanel() {
  const d=draft(), title=d.id?'更新造型':'保存造型'
  if(!d.layers.length) {toast('先加入一件单品。');return}
  openPanel(title,formBody('save-form',`<div class="save-preview">${board(d,false,true)}</div>`+
    field('name','造型名称',d.name,`造型 ${two(lib.looks.length+1)}`,'',60)+
    `<div class="field-grid">${select('occasion',occasions,d.occasion,'场合')}${select('climate',weather,d.climate,'天气')}</div>`+
    textArea('notes','搭配笔记',d.notes,'记下想穿去的地方，或下次的调整…')+
    `<label class="field">计划穿着日期（可选）<input type="date" name="day" min="1900-01-01" max="2200-12-31"></label>`+
    formEnd(d.id?'保存修改':'保存',d.id?'<button class="outline" name="copy" value="yes" type="submit">另存一套</button>':'')),'LOOKBOOK')
}

function lookbook() {
  const calendar=ui.looksGroup==='日历'
  const list=calendar?lib.looks.filter(l=>lib.days[ui.date]?.includes(l.id)):lib.looks
  const title=calendar?'穿搭日历':'造型档案'
  const cards=list.map(l=>{
    const today=lib.days[dayKey()]?.includes(l.id)
    return `<article class="look-card">
      ${btn('look-detail',board(l,false,true),'look-cover',l.id,`aria-label="查看造型 · ${h(l.name)}"`)}
      <div class="product-caption">${btn('look-detail',`<strong>${h(l.name)}</strong><small>${h(l.occasion)}　/　${h(l.climate)}　·　${l.layers.length} 件</small>`,'product-info',l.id)}
      ${ib('plan','安排穿着日期','calendar',l.id,today?'scheduled':'',19)}</div></article>`
  }).join('')
  return `<div class="wrap single-page">
    ${sectionHead(title,'LOOKBOOK  /  '+two(lib.looks.length),btn('new-look',icon('plus',17)+'新搭配','head-text'))}
    ${strip('looks-group',['全部','日历'],ui.looksGroup)}
    <div class="looks-wrap ${calendar?'show-cal':''}">
    ${calendar?calendarCard():''}
    <div>${calendar?`<div class="cal-title"><h3>${h(ui.date.replaceAll('-','.'))}</h3>${lib.looks.length?btn('plan-day','安排造型 '+icon('plus',16),'text-link'):''}</div>`:''}
    ${cards?`<div class="looks-grid">${cards}</div>`:calendar&&lib.looks.length?
      empty('还没有穿搭计划','从已保存的造型里，挑一套留给这一天。',primary('plan-day','安排造型'),'calendar'):
      empty('留住喜欢的一套','在搭配页保存造型，就能在这里找到它、再次编辑或安排穿着日期。',primary('goto','开始搭配','studio')+btn('starter','试搭今日灵感','text-link'),'looks')}</div></div></div>`
}
function calendarCard() {
  const y=ui.month.getFullYear(),m=ui.month.getMonth()
  const first=new Date(y,m,1), count=new Date(y,m+1,0).getDate()
  const slots=(first.getDay()+6)%7
  const grid=Array.from({length:count},(_,i)=>{
    const key=dayKey(new Date(y,m,i+1)),current=key===ui.date,n=lib.days[key]?.length||0
    return btn('date',`<span>${i+1}</span>${n?'<i></i>':''}`,[current?'current':'',key===dayKey()?'today':''].join(' '),key,`aria-label="${key}，${n} 套造型" aria-pressed="${current}"`)
  }).join('')
  return `<section class="cal"><div class="cal-header">${ib('month-prev','上个月','left','','',17)}
    <h3>${y} 年 ${m+1} 月</h3>${ib('month-next','下个月','right','','',17)}</div>
    <div class="days">${[...'一二三四五六日'].map(w=>`<small>${w}</small>`).join('')}${'<div></div>'.repeat(slots)}${grid}</div>
    <div class="cal-foot"><span>●　有穿搭计划</span>${btn('today','回到今天','text-link')}</div></section>`
}
const saved=id=>lib.looks.find(look=>look.id===id)
function lookDetail(id) {
  const l=saved(id)
  if(!l) return
  const days=Object.keys(lib.days).filter(k=>lib.days[k].includes(id)).sort()
  openPanel(l.name,`<div class="look-preview">${board(l,false,true)}</div>
    <p class="prose">${h(l.occasion)}　/　${h(l.climate)}　·　${l.layers.length} 件</p>
    ${l.notes?`<p class="note user-note">${h(l.notes)}</p>`:''}
    ${row('plan','安排穿着日期','calendar',id,days.length?days.length+' 天':'')}
    ${row('poster','导出造型图','download',id)}
    <div class="form-end">${btn('duplicate','复制搭配','outline',id)}${primary('edit-look','继续编辑',id,'edit')}</div>
    ${btn('delete-look','删除造型','text-link warn',id)}`,'LOOKBOOK')
}
function plan(id) {
  const l=saved(id)
  const dates=Object.keys(lib.days).filter(k=>lib.days[k].includes(id)).sort()
  openPanel('安排穿着日期',formBody('plan-form',`<input type="hidden" name="id" value="${id}">
    <div class="plan-top">${board(l,false,true)}<h3>${h(l.name)}</h3></div>
    <label class="field">选择日期<input required type="date" name="day" min="1900-01-01" max="2200-12-31" value="${ui.looksGroup==='日历'?ui.date:dayKey()}"></label>
    <div class="planned">${dates.map(key=>`<div>${h(key.replaceAll('-','.'))}${ib('unschedule','取消 '+key+' 的安排','close',id,'',16,`data-day="${key}"`)}</div>`).join('')}</div>
    ${formEnd('加入日历')}`),'CALENDAR')
}
function planDay() {
  openPanel('安排造型',lib.looks.map(l=>{
    const planned=lib.days[ui.date]?.includes(l.id)
    return btn('plan-toggle',board(l,false,true)+`<span>${h(l.name)}</span>${icon(planned?'check':'plus',20)}`,
      'choose-look'+(planned?' chosen':''),l.id,`aria-pressed="${!!planned}"`)
  }).join('')+`<div class="form-end">${primary('dismiss','完成','','check')}</div>`,ui.date.replaceAll('-','.'))
}
function currentRef() {
  const list=ranked(lib,new Date(),ui.group)
  const i=Math.max(0,list.findIndex(r=>r.id===ui.refID))
  return {list,i,ref:list[i]}
}
function refByID(id) {return [...lib.imports,...editorials].find(r=>r.id===id)}
function journal() {
  const {list,i,ref}=currentRef()
  const group=ui.group
  const top=sectionHead('每日灵感','JOURNAL  /  '+dayKey().replaceAll('-','.'),btn('import-ref',icon('plus',17)+'导入','head-text'))+
    strip('journal-group',['今日','喜欢','导入','已隐藏'],group)
  if(!ref) {
    const message={今日:'已浏览所有灵感',喜欢:'还没有喜欢的灵感',导入:'保存自己的穿搭灵感',已隐藏:'没有隐藏的造型'}[group]
    const detail={今日:'你可以在已隐藏里恢复造型，或者从相册导入新灵感。',喜欢:'看到心动的搭配，轻点爱心就可以随时回来看。',导入:'从相册选择一张你有使用权的造型图片，添加风格标签。',已隐藏:'点「不喜欢」的造型会在这里，可以随时恢复。'}[group]
    return `<div class="wrap single-page">${top}${empty(message,detail,group==='导入'?primary('import-ref','选择照片'):group==='今日'?primary('show-hidden','管理已隐藏'):primary('journal-group','浏览今日','今日'),'journal')}</div>`
  }
  const id=ref.id, vote=lib.votes[id]||0
  const matched=match(lib,ref)
  const includesPersonal=matched.layers.some(l=>!garment(l.id).sample)
  const carousel=`<div class="pager">${ib('prev','上一套','left','','',17,list.length<2?hidden:'')}<span>${two(i+1)} / ${two(list.length)}</span>${ib('next','下一套','right','','',17,list.length<2?hidden:'')}</div>`
  return `<div class="wrap single-page journal">${top}<div class="story">
    <div class="journal-image">${shown(ref,ref.title,'fetchpriority="high"')}${carousel}</div>
    <article class="story-text">
      <div class="reaction"><span class="micro">${ref.recipe?'ARCHIVE　/　原创示例':'PERSONAL　/　我的导入'}</span><div>
      ${ib('dislike',vote<0?'恢复推荐':'不喜欢','dislike',id,'',21,`aria-pressed="${vote<0}"`,vote<0)}
      ${ib('like',vote>0?'取消喜欢':'喜欢','heart',id,'',22,`aria-pressed="${vote>0}"`,vote>0)}</div></div>
      <h2>${h(ref.title)}</h2>
      <div class="tags">${words(ref.tags).map(t=>'#'+h(t)).join('　')}</div>
      ${ref.text?`<p class="user-note">${h(ref.text)}</p>`:''}
      <div class="match-title"><h3>衣柜里的相似单品</h3><span class="fine">${includesPersonal?'优先匹配自有单品':matched.layers.length?'示例单品':''}</span></div>
      <div class="recipe">${matched.layers.map(l=>btn('detail',shown(garment(l.id)),'',l.id,`aria-label="查看${h(garment(l.id).name)}"`)).join('')}</div>
      ${matched.layers.length?primary('try','试搭这套',id,'external'):primary('new-item','添加单品后再试','','plus')}
      <p class="note">根据喜欢和不喜欢调整每日顺序，隐藏的造型可以恢复。</p>
      ${!ref.recipe?btn('delete-ref','删除导入的灵感','text-link warn',id):''}
    </article></div></div>`
}
function cycleRef(inc,home=false) {
  const {list,i}=home?{list:dayList(),i:Math.max(0,dayList().findIndex(r=>r.id===ui.homeRef))}:currentRef()
  if(!list.length) return
  ui[home?'homeRef':'refID']=list[(i+inc+list.length)%list.length].id
  render()
}
function voteOn(id,value) {
  const previous=lib.votes[id]||0
  const v=value===previous?0:value
  lib.votes[id]=v
  ui.homeRef=''
  ui.refID=id
  persist()
  render()
  if(v<0) toast('已隐藏这套，减少相似推荐','undo-vote','撤销',id+'|'+previous)
  else toast(v>0?'已加入喜欢，后续会优先推荐相似风格':previous<0?'已恢复推荐':'已取消喜欢')
}
function tryLook(id) {
  const ref=id?refByID(id):ranked(lib)[0]
  if(!ref) {ui.group='已隐藏';navigate('journal');return}
  const matched=match(lib,ref)
  if(!matched.layers.length) {
    confirmBox('衣柜里还没有单品','可以先显示 18 件示例单品，立即试搭。也可以从衣柜添加自己的衣服。','显示并试搭',()=>{
      lib.hideSamples=false;loadDraft(match(lib,ref))
    })
  } else loadDraft(matched)
}

function editItem(id='',copy=false) {
  const item=id?garment(id):{}
  editing=copy?'':id
  mediaDraft=original=media(item)
  const cat=item.category || (categories.includes(ui.filter)?ui.filter:'上装')
  openPanel(editing?'编辑单品':'添加单品',formBody('item-form',
    `<div class="upload-section">${filePicker(mediaDraft)}
    <div class="upload-copy"><p>正面平铺拍摄，尽量选用与衣物反差大的纯色背景。</p>
    <div id="cutout-controls">${cutoutControls()}</div></div></div>`+
    field('name','单品名称',item.name,'例如，白色牛津纺衬衫','required',48)+
    `<div class="field-grid">${select('category',categories,cat,'分类')}${field('color','颜色',item.color,'如 海军蓝')}
    ${field('brand','品牌',item.brand,'品牌名称')}${field('code','货号',item.code,'款号 / SKU')}
    ${field('size','尺码',item.size,'M / 32 / 42')}${field('material','材质',item.material,'如 棉、羊毛')}
    ${field('fit','版型',item.fit,'如 宽松、短款')}${field('measurements','实测尺寸',item.measurements,'如 衣长 68 cm')}</div>`+
    field('tags','风格与季节标签',item.tags,'如 复古 通勤 秋冬')+
    formEnd(editing?'保存修改':'加入衣柜')),'GARMENT')
}
function cutoutControls() {
  if(!mediaDraft) return '<small>照片选填，支持透明 PNG。</small>'
  return btn('cutout',mediaDraft!==original?'还原原图':'尝试去背景','text-link')
}
function importRefForm() {
  mediaDraft=original=''
  openPanel('导入灵感',formBody('ref-form',
    filePicker('','ref')+`<p class="note">可使用你拍摄或有权使用的 Instagram、小红书穿搭截图。图片仅存于本浏览器。</p>`+
    field('title','灵感标题','','给这一套起个名字','required',60)+
    field('tags','风格标签','','如 复古 都市 秋冬')+
    textArea('text','来源与笔记','','记录作者、出处或想借鉴的细节')+formEnd('保存灵感')),'JOURNAL')
}
function account() {
  openPanel('我的档案',`<div class="stats"><div><strong>${lib.items.length}</strong>自有单品</div><div><strong>${lib.looks.length}</strong>保存造型</div><div><strong>${ranked(lib,new Date(),'喜欢').length}</strong>喜欢灵感</div></div>`+
    row('profile','身体尺寸与全身照','user')+row('data','备份、恢复与隐私','lock')+
    row('feedback','试用反馈','speak')+row('guide','使用帮助','book')+
    `<p class="note">无需登录。衣柜保存在当前浏览器，不与 iPhone 应用或其他浏览器同步。换设备前请导出备份。</p>`,'ARCHIVE　/　WEB')
}
function profileForm() {
  mediaDraft=original=media(lib.profile)
  openPanel('身体档案',formBody('profile-form',
    `<div class="upload-section">${filePicker(mediaDraft,'body')}<div class="upload-copy"><p>选择一张从头到脚、正面站立的照片，方便叠放单品。</p><small>仅在本浏览器使用，造型图不含全身照。</small></div></div>
    <p class="note">以下均可选填，供挑选尺码时参考。上身预览是平面叠图，无法预测实际合身度。</p>
    <div class="field-grid">${bodyFields.map(name=>field(name,`${name} <small>${name==='体重'?'kg':'cm'}</small>`,lib.profile[name],'未填写','inputmode="decimal"',8)).join('')}</div>`+
    formEnd('保存档案',lib.profile.photo?btn('align','对齐照片','outline'):'')
  ),'PROFILE')
}
const guideNames={center:'身体中线',shoulder:'肩线',waist:'腰线',ankle:'脚踝'}
function alignForm() {
  const guides=lib.profile.guides||{center:.5,shoulder:.215,waist:.472,ankle:.905}
  const minmax={center:[20,80],shoulder:[8,35],waist:[36,65],ankle:[67,98]}
  openPanel('对齐照片',formBody('align-form',`<div class="align-view">
    ${shown(lib.profile,'全身照')}
    ${Object.entries(guides).map(([k,v])=>`<i id="line-${k}" class="guide-line ${k==='center'?'vertical':''}" style="${k==='center'?'left':'top'}:${v*100}%"><span>${guideNames[k]}</span></i>`).join('')}</div>
    <p class="note">移动滑块让参考线贴近对应位置。只会重排当前草稿的上身布局，已保存造型保持原样。</p>
    ${Object.entries(guideNames).map(([key,name])=>`<label class="slider">${name}<input type="range" name="${key}" min="${minmax[key][0]}" max="${minmax[key][1]}" step=".5" value="${guides[key]*100}"></label>`).join('')}${formEnd('对齐单品',btn('profile','更换照片','outline'))}`),'ALIGN')
}
function dataPanel() {
  openPanel('数据与隐私',`<div class="privacy">
    <p>网页由 GitHub Pages 托管，加载页面和示例图片时会向托管服务请求资源。网页不会把你添加的照片、尺寸、穿搭记录或反馈上传，也没有广告或统计脚本。</p>
    <p>数据存在当前浏览器的本地存储中，清理网站数据、无痕浏览结束或存储不足都可能使数据丢失。不要在公用设备上留存私人照片。</p>
    <h3>网页版备份</h3><p>包含自有单品照片、灵感、草稿、造型和日历。文件未加密，请自行妥善保管。只适用于此网页版。</p>
    <label class="check-row"><input type="checkbox" id="include-profile">同时包含全身照和身体尺寸</label>
    ${row('backup','导出备份','download')}
    <label class="line-btn import-backup">${icon('upload',19)}<span>恢复备份</span><small>JSON</small>${icon('right',15)}
    <input data-import type="file" aria-label="选择网页版备份文件" accept=".json,application/json"></label>
    ${row('feedback','试用反馈','speak')}
    ${btn('reset-data','清除本浏览器的衣柜数据','text-link warn')}</div>`,'LOCAL DATA')
}
function helpPanel() {
  openPanel('使用帮助',`<div class="privacy">
    <h3>01　从示例开始</h3><p>在衣柜点「试搭这套」直接打开画布。点单品下方的加号，也能逐件加入搭配。通过「衣柜选项」随时隐藏示例。</p>
    <h3>02　试搭与上身</h3><p>拖动衣物改变位置，双指缩放或旋转。选中单品后可点「换一件」替换同类，或拖右下角调整大小。点图层能选中被压住的衣物。用「上身」预览平面叠图。</p>
    <h3>03　保存与复穿</h3><p>保存后，可在「造型」里继续编辑、另存或安排日期。导出图片只展示平铺的衣物、造型名称和场合，不含全身照与笔记。</p>
    <h3>04　灵感与反馈</h3><p>6 套原创示例按本地日期及偏好排序。可从相册导入有权使用的图片。点右上角对话图标整理反馈，复制后自己发送给邀请人。</p>
    ${row('data','备份与隐私','lock')}${row('feedback','试用反馈','speak')}</div>`,'GUIDE')
}
function feedbackForm() {
  ui.area=routes[ui.page]
  openPanel('试用反馈',formBody('feedback-form',
    `<p class="prose">哪一步最想改？写一两句话就够了。</p>`+
    select('area',[...Object.values(routes),'身体档案','其他'],ui.area,'反馈位置')+
    select('type',['操作不顺','遇到问题','新增想法','喜欢的地方'],'操作不顺','反馈类型')+
    textArea('message','想告诉设计者的事',ui.feedback,'我想做什么，卡在哪一步，希望它怎样改…',1200)+
    `<p class="note">只整理你填写的文字。复制后请亲自发给邀请你试用的朋友，不会自动发送，也无需留下联系方式。</p>`+
    formEnd('复制反馈')),'FEEDBACK　/　WEB')
}
async function copyFeedback(data) {
  ui.feedback=data.message.trim()
  if(!ui.feedback) {errorText('请先写下想反馈的内容。');return}
  const text=`ARCHIVE 衣柜 · 网页试用反馈\n${data.area} / ${data.type}\n${ui.feedback}`
  try {
    await navigator.clipboard.writeText(text)
    ui.feedback=''
    closePanel()
    toast('已复制，请粘贴发给邀请你的朋友。','','','',4200)
  } catch {
    openPanel('长按复制反馈',`<p class="note">当前浏览器未允许直接复制。选中以下文字复制后，发给邀请人即可。</p><textarea class="manual-copy" readonly rows="8">${h(text)}</textarea>${primary('dismiss','完成','','check')}`,'FEEDBACK')
    $('.manual-copy',panel).select()
  }
}
async function exportImage(id) {
  const look=id?saved(id):draft()
  if(!look.layers.length) return
  const linkName='ARCHIVE-'+dayKey()+'.jpg'
  openPanel('生成造型图','<p class="note">正在整理单品…</p>','EXPORT','poster-sheet')
  const target=$('.panel-content',panel)
  try {
    const blob=await poster(lib,clone(look),media)
    if(!target.isConnected) return
    generatedURL=URL.createObjectURL(blob)
    target.innerHTML=`<img class="poster" alt="平铺造型分享图" src="${generatedURL}">
      <p class="note">只导出平铺单品，不含全身照和笔记。若手机不支持下载，可以长按图片保存。</p>
      <a class="primary" href="${generatedURL}" download="${linkName}">下载造型图${icon('download',18)}</a>`
    $('#panel-title').textContent='导出造型图'
  } catch(err) {if(target.isConnected) target.textContent=err.message}
}
async function importBackup(file) {
  if(!file) return
  if(file.size>150*1024*1024) {toast('备份过大，请选择小于 150 MB 的文件。');return}
  const target=$('[data-import]',panel)
  toast('正在检查备份…')
  const imported=readBackup(await file.text())
  for(const data of Object.values(imported.images)) await loadImage(data)
  if(!target?.isConnected) return
  const total=imported.data
  const profileNote=imported.includesProfile?'此次也会替换身体档案。':'本机身体档案将保留。'
  confirmBox('恢复这份备份？',`备份包含 ${total.items.length} 件自有单品、${total.looks.length} 套造型和 ${total.imports.length} 张个人灵感，将替换此浏览器里的衣柜和穿搭记录。${profileNote}建议先导出当前数据。`,
    '确认恢复',()=>{
      const restored=prepareRestore(imported,lib,images)
      return replaceData(restored.data,restored.images)
    },true)
}
async function replaceData(data,pics) {
  if(!store) {toast('本地存储不可用，暂时无法替换数据。');return}
  try {await store.commit(data,pics)}
  catch(err) {toast(err.conflict?err.message:'写入失败，原衣柜已保留。请检查浏览器的可用空间。');return}
  lib=data;images=pics
  undo=[];redo=[]
  Object.assign(ui,{filter:'全部',search:'',searching:false,studioFilter:'全部',studioQuery:'',group:'今日',refID:'',homeRef:'',selected:'',date:'',looksGroup:'全部',feedback:''})
  showWarning('')
  navigate('closet')
  toast('衣柜已更新')
}

function refreshUpload(kind) {
  $('#upload').outerHTML=filePicker(mediaDraft,kind)
  if($('#cutout-controls')) $('#cutout-controls').innerHTML=cutoutControls()
  errorText('')
}
async function applyPhoto(model) {
  const old=model.photo
  let data=mediaDraft
  if(data.startsWith('./assets/piece')) {
    const img=await loadImage(data)
    const c=document.createElement('canvas')
    c.width=img.width; c.height=img.height
    c.getContext('2d').drawImage(img,0,0)
    data=c.toDataURL('image/png')
  }
  if(old && images[old]===data) return false
  if(old) delete images[old]
  if(data) {model.photo=uid(); images[model.photo]=data}
  else delete model.photo
  return !!old||!!data
}
async function submitForm(form,submitter) {
  if(form.dataset.pending) return
  const values=Object.fromEntries(new FormData(form))
  for(const key in values) if(typeof values[key]==='string') values[key]=values[key].trim()
  form.dataset.pending='1'
  const buttons=$$('button[type="submit"]',form)
  buttons.forEach(b=>b.disabled=true)
  try {
    if(form.id==='item-form') {
      if(!values.name) throw Error('请填写单品名称。')
      const current=editing?garment(editing):{id:uid()}
      const item={...current}
      for(const f of itemFields) item[f]=values[f]||''
      await applyPhoto(item)
      if(editing) lib.items=lib.items.map(i=>i.id===item.id?item:i)
      else lib.items.unshift(item)
      const wasEdit=!!editing
      const inStudio=ui.page==='studio'
      if(inStudio && !wasEdit && draft().layers.length<24) {
        const before=clone(draft())
        addPiece(lib,draft(),item.id)
        ui.selected=item.id
        record(before)
      } else await persist()
      closePanel()
      ui.filter='全部';ui.search='';ui.searching=false
      ui.studioFilter='全部';ui.studioQuery=''
      if(!inStudio) navigate('closet')
      else render()
      if(!notice) toast(wasEdit?'已更新单品':inStudio&&inLook(draft(),item.id)?'已加入衣柜和搭配':'已加入衣柜',!wasEdit&&!inStudio?'wear':'','立即试搭',item.id)
    } else if(form.id==='profile-form') {
      const p={...lib.profile}
      for(const name of bodyFields) {
        const v=values[name].replace(',','.')
        if(!v) {delete p[name];continue}
        if(!/^\d{1,4}(\.\d{1,2})?$/.test(v) || Number(v)<=0 || Number(v)>1000) throw Error(`请检查「${name}」，请输入大于 0 且不超过 1000 的数值。`)
        p[name]=v
      }
      const changed=await applyPhoto(p)
      if(changed) delete p.guides
      lib.profile=p
      if(changed) arrange(lib,draft(),'body')
      await persist()
      closePanel()
      render()
      if(changed && p.photo) alignForm()
      else if(!notice) toast('身体档案已保存')
    } else if(form.id==='align-form') {
      const g=Object.fromEntries(Object.keys(guideNames).map(k=>[k,Number(values[k])/100]))
      if(g.waist-g.shoulder<.09 || g.ankle-g.waist<.14) throw Error('肩线、腰线和脚踝距离太近，请拉开一点。')
      lib.profile.guides=g
      arrange(lib,draft(),'body')
      draft().mode='body'
      await persist()
      navigate('studio')
      if(!notice) toast('已按参考线对齐，可拖动微调')
    } else if(form.id==='ref-form') {
      if(!mediaDraft || !values.title) throw Error('请选择一张图片，并填写标题。')
      const ref={id:uid(),title:values.title,tags:values.tags,text:values.text}
      await applyPhoto(ref)
      lib.imports.unshift(ref)
      ui.group='导入';ui.refID=ref.id
      await persist()
      navigate('journal')
      if(!notice) toast('已保存灵感')
    } else if(form.id==='save-form') {
      if(!draft().layers.length) throw Error('请先选择单品。')
      const copy=submitter?.name==='copy'
      const updating=draft().id && !copy
      Object.assign(draft(),{occasion:values.occasion,climate:values.climate})
      saveDraft(lib,values.name,values.notes,copy,values.day)
      await persist()
      ui.looksGroup='全部'
      navigate('looks')
      if(!notice) toast(updating?'造型已更新':'已收进造型档案','feedback','提个建议','',3800)
    } else if(form.id==='plan-form') {
      if(!lib.days[values.day]?.includes(values.id)) toggleDay(lib,values.id,values.day)
      ui.date=values.day;ui.month=new Date(ui.date+'T12:00:00')
      ui.looksGroup='日历'
      await persist()
      navigate('looks')
      if(!notice) toast('已加入穿搭日历')
    } else if(form.id==='feedback-form') await copyFeedback(values)
  } catch(err) {errorText(err.message)}
  finally {delete form.dataset.pending;buttons.forEach(b=>b.disabled=false)}
}
async function dispatch(action,id,el) {
  switch(action) {
    case 'goto': navigate(id);break
    case 'refresh': location.reload();break
    case 'dismiss': closePanel();break
    case 'confirmed': {
      const fn=panelAction
      closePanel()
      if(fn) await fn()
      break
    }
    case 'account': account();break
    case 'feedback': feedbackForm();break
    case 'guide': helpPanel();break
    case 'profile': profileForm();break
    case 'align': alignForm();break
    case 'adjust-profile': lib.profile.photo?alignForm():profileForm();break
    case 'data': dataPanel();break
    case 'backup': {
      const source=makeBackup(lib,images,$('#include-profile').checked)
      download(new Blob([source],{type:'application/json'}),'ARCHIVE-Web-'+dayKey()+'.json')
      toast('已生成备份，请妥善保管文件。')
      break
    }
    case 'reset-data':
      confirmBox('清除这份衣柜？','会清除本浏览器里录入的单品、照片、身体档案、搭配、日历和偏好。无法撤销，请先备份。','确认清除',()=>replaceData(newLibrary(),{}),true);break
    case 'filter': ui.filter=id;render();break
    case 'search':
      ui.searching=!ui.searching;ui.search='';render()
      if(ui.searching) $('#query').focus()
      break
    case 'clear-filter': ui.filter='全部';ui.searching=false;ui.search='';render();break
    case 'samples':
      lib.hideSamples=!lib.hideSamples;ui.filter='全部';ui.search='';persist()
      if(panel.open) closePanel()
      render();toast(lib.hideSamples?'已隐藏示例，可在衣柜选项中恢复':'已显示 18 件示例单品')
      break
    case 'wardrobe-menu': wardrobeMenu();break
    case 'new-item': editItem();break
    case 'edit-piece': editItem(id);break
    case 'copy-piece': editItem(id,true);break
    case 'detail': itemDetail(id);break
    case 'favorite': {
      lib.favorites=lib.favorites.includes(id)?lib.favorites.filter(n=>n!==id):[...lib.favorites,id]
      persist();render();itemDetail(id);break
    }
    case 'delete-piece': {
      const related=lib.looks.filter(l=>inLook(l,id))
      const emptyCount=related.filter(l=>l.layers.length===1).length
      confirmBox('删除这件单品？',`「${garment(id).name}」会从衣柜和当前搭配中移除。${related.length?'有 '+related.length+' 套造型使用它。':''}${emptyCount?emptyCount+' 套会变空并一并删除。':''}无法撤销。`,'确认删除',()=>{
        delete images[garment(id).photo];deletePiece(lib,id);undo=[];redo=[];ui.selected='';persist();render();toast('已删除单品')
      },true)
      break
    }
    case 'remove-photo':
      mediaDraft=original='';refreshUpload($('[data-photo]',panel).dataset.photo);break
    case 'cutout': {
      el.disabled=true
      try {
        const base=original
        const output=mediaDraft===base?await cutout(base):base
        if(el.isConnected&&base===original) {mediaDraft=output;refreshUpload('garment')}
      } finally {el.disabled=false}
      break
    }
    case 'wear':
      if(!inLook(draft(),id)) {
        if(draft().layers.length>=24) {toast('一套最多放 24 件');break}
        changeDraft(l=>addPiece(lib,l,id))
      }
      navigate('studio');selectLayer(id);break
    case 'toggle-piece': {
      const isPicker=panel.open && panel.classList.contains('picker-panel')
      togglePiece(id)
      if(isPicker) {
        const stock=$('#picker-stock'),y=stock.scrollTop
        stock.innerHTML=studioItems(true);stock.scrollTop=y
        $('[data-act="finish-picker"] span').textContent=`完成 · ${draft().layers.length} 件`
      }
      break
    }
    case 'undo': case 'redo': clearToast();step(action==='undo');break
    case 'mode':
      if((id==='上身')!==(draft().mode==='body')) {
        changeDraft(l=>{l.mode=id==='上身'?'body':'flat'})
        ui.selected='';render()
      }
      break
    case 'arrange': changeDraft(l=>arrange(lib,l));ui.selected='';render();toast('已重新排版','undo','撤销');break
    case 'layers': layersPanel();break
    case 'layer-select': closePanel();selectLayer(id);break
    case 'layer-up': case 'layer-down': raiseLayer(id,action==='layer-up'?1:-1);layersPanel();break
    case 'layer-remove': togglePiece(id);layersPanel();break
    case 'shrink': case 'enlarge': updateSelected(p=>transform(p,0,0,action==='shrink'?1/1.12:1.12));break
    case 'rotate': updateSelected(p=>transform(p,0,0,1,15));break
    case 'front': raiseLayer(ui.selected,24);toast('已移到最前');break
    case 'remove-selected': togglePiece(ui.selected);break
    case 'deselect': selectLayer('');break
    case 'swap-panel':swapPanel(id);break
    case 'swap-piece': {
      const old=el.dataset.replace
      changeDraft(l=>swapPiece(lib,l,old,id))
      closePanel();ui.selected=id;render();toast('已换成「'+garment(id).name+'」','undo','撤销');break
    }
    case 'studio-menu':studioMenu();break
    case 'open-picker':ui.studioQuery='';ui.studioFilter='全部';picker();break
    case 'finish-picker':
      ui.studioQuery='';ui.studioFilter='全部';closePanel();render();break
    case 'studio-filter':
      ui.studioFilter=id
      if(panel.open) picker()
      else render()
      break
    case 'clear-tiles':
      closePanel();changeDraft(l=>{l.layers=[];l.manual=false})
      ui.selected='';render();toast('已清空画布','undo','撤销');break
    case 'new-look': loadDraft(emptyLook());break
    case 'advice': advicePanel();break
    case 'add-tip': {
      if(draft().layers.length>=24 && !el.dataset.replace) {toast('一套最多放 24 件');break}
      changeDraft(l=>{
        if(el.dataset.replace) swapPiece(lib,l,el.dataset.replace,id)
        else addPiece(lib,l,id)
      })
      closePanel();ui.selected=id;render();toast('已试搭「'+garment(id).name+'」','undo','撤销');break
    }
    case 'save': savePanel();break
    case 'poster': await exportImage(id);break
    case 'looks-group':
      ui.looksGroup=id
      if(!ui.date) ui.date=dayKey()
      render();break
    case 'look-detail': lookDetail(id);break
    case 'edit-look': loadDraft(saved(id));break
    case 'duplicate': loadDraft({...saved(id),id:'',name:(saved(id).name+' · 副本').slice(0,60)});break
    case 'delete-look':
      confirmBox('删除这套造型？','会同时移除相关日历记录，衣柜中的单品会保留。','删除造型',()=>{
        removeLook(lib,id);undo=[];redo=[];persist();render();toast('已删除造型')
      },true);break
    case 'plan': plan(id);break
    case 'unschedule': toggleDay(lib,id,el.dataset.day);persist();render();plan(id);break
    case 'plan-day':planDay();break
    case 'plan-toggle': toggleDay(lib,id,ui.date);persist();render();planDay();break
    case 'month-prev':case 'month-next':
      ui.month=new Date(ui.month.getFullYear(),ui.month.getMonth()+(action==='month-prev'?-1:1),1)
      ui.date=dayKey(ui.month);render();break
    case 'today':ui.month=new Date();ui.date=dayKey();render();break
    case 'date':ui.date=id;render();break
    case 'journal-group':ui.group=id;ui.refID='';render();break
    case 'show-hidden':ui.group='已隐藏';ui.refID='';navigate('journal');break
    case 'home-prev':case 'home-next':cycleRef(action==='home-prev'?-1:1,true);break
    case 'prev':case 'next':cycleRef(action==='prev'?-1:1);break
    case 'open-ref':ui.group='今日';ui.refID=id;navigate('journal');break
    case 'like':case 'dislike':voteOn(id,action==='like'?1:-1);break
    case 'undo-vote': {
      const [ref,old]=id.split('|')
      lib.votes[ref]=Number(old);ui.refID=ref;clearToast();persist();render();break
    }
    case 'try':tryLook(id);break
    case 'starter':tryLook();break
    case 'import-ref':importRefForm();break
    case 'delete-ref':
      confirmBox('删除这张灵感？','从本浏览器移除图片和笔记。已经搭好的造型不会改变。','删除灵感',()=>{
        delete images[refByID(id).photo]
        lib.imports=lib.imports.filter(r=>r.id!==id)
        delete lib.votes[id];ui.refID='';ui.homeRef='';persist();render()
      },true);break
  }
}

// Keep the board in page-relative units so a layout survives orientation changes.
// One pointer translates, two scale and turn around their shared midpoint.
// The lower-right handle exposes the same operation with a single pointer.
function relativePointer(e,rect) {
  return {x:e.clientX-rect.left,y:e.clientY-rect.top}
}
function features(points,center,handle) {
  const [a,b]=[...points.values()]
  const other=b || (handle?center:null)
  if(!other) return {x:a.x,y:a.y,dist:1,angle:0}
  return {x:b?(a.x+b.x)/2:center.x,y:b?(a.y+b.y)/2:center.y,
    dist:Math.max(4,Math.hypot(a.x-other.x,a.y-other.y)),angle:Math.atan2(a.y-other.y,a.x-other.x)}
}
function resetGesture(s) {
  s.base=clone(s.layer[s.mode])
  s.center={x:s.base.x*s.rect.width,y:s.base.y*s.rect.height}
  s.initial=features(s.points,s.center,s.handle)
}
function startGesture(e) {
  if(panel.open || e.button>0 || !e.target.closest('#canvas')) return
  const node=e.target.closest('[data-layer]')
  if(!session) {
    if(!node) {if(!e.target.closest('[data-act]')) selectLayer('');return}
    const id=node.dataset.layer
    const layer=draft().layers.find(l=>l.id===id)
    if(!layer) return
    selectLayer(id)
    const canvas=$('#canvas')
    session={canvas,rect:canvas.getBoundingClientRect(),node,layer,mode:draft().mode,points:new Map(),
      handle:!!e.target.closest('[data-handle]'),before:clone(draft()),changed:false}
  }
  const s=session
  if(s.points.size>=2) return
  e.preventDefault()
  s.canvas.setPointerCapture(e.pointerId)
  s.points.set(e.pointerId,relativePointer(e,s.rect))
  if(s.points.size===2) s.handle=false
  resetGesture(s)
}
function moveGesture(e) {
  const s=session
  if(!s?.points.has(e.pointerId)) return
  e.preventDefault()
  s.points.set(e.pointerId,relativePointer(e,s.rect))
  const f=features(s.points,s.center,s.handle),a=s.initial
  const dx=f.x-a.x,dy=f.y-a.y,zoom=f.dist/a.dist,turn=(f.angle-a.angle)*180/Math.PI
  if(!s.changed && Math.hypot(dx,dy)<2 && Math.abs(zoom-1)<.01 && Math.abs(turn)<1) return
  s.changed=true
  const p=transform(s.base,dx/s.rect.width,dy/s.rect.height,zoom,turn)
  s.layer[s.mode]=p
  s.node.style.cssText=cssBox(p)
  if(s.mode==='flat') draft().manual=true
}
function endGesture(e) {
  const s=session
  if(!s?.points.has(e.pointerId)) return
  s.points.delete(e.pointerId)
  if(s.points.size) {resetGesture(s);return}
  session=null
  if(s.changed) {record(s.before);renderHistory()}
}
function trapError(err) {
  const msg=err?.message||'操作未完成，请重试。'
  if(panel.open) errorText(msg)
  else toast(msg)
}
document.addEventListener('pointerdown',startGesture)
document.addEventListener('pointermove',moveGesture,{passive:false})
for (const event of ['pointerup','pointercancel','lostpointercapture']) document.addEventListener(event,endGesture)
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]')
  if(!el || el.disabled || session) return
  if(el.closest('#toast')) clearToast()
  dispatch(el.dataset.act,el.dataset.id||'',el).catch(trapError)
})
panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
panel.addEventListener('click',e=>{
  if(e.target!==panel) return
  const r=panel.getBoundingClientRect()
  if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) closePanel()
})
panel.addEventListener('submit',e=>{
  e.preventDefault()
  submitForm(e.target,e.submitter)
})
document.addEventListener('input',e=>{
  const el=e.target
  if(el.id==='query') {ui.search=el.value;$('#catalog-list').innerHTML=catalogProducts()}
  if(el.id==='picker-search') {ui.studioQuery=el.value;$('#picker-stock').innerHTML=studioItems(true)}
  if(el.name==='message') ui.feedback=el.value
  if(el.closest('#align-form') && el.type==='range') {
    $(`#line-${el.name}`).style[el.name==='center'?'left':'top']=el.value+'%'
  }
})
panel.addEventListener('change',async e=>{
  const el=e.target
  try {
    if(el.dataset.photo && el.files[0]) {
      const kind=el.dataset.photo, form=el.form
      const controls=$$('button[type="submit"]',form)
      controls.forEach(b=>b.disabled=true)
      try {
        const url=await importPhoto(el.files[0],kind)
        if(!el.isConnected) return
        original=mediaDraft=url
        refreshUpload(kind)
      } finally {controls.forEach(b=>b.disabled=false)}
    } else if(el.hasAttribute('data-import') && el.files[0]) await importBackup(el.files[0])
    else if(['occasion','climate'].includes(el.dataset.change)) {
      changeDraft(l=>{l[el.dataset.change]=el.value})
      render()
      advicePanel()
    }
  } catch(err) {if(el.type==='file') el.value='';trapError(err)}
})
document.addEventListener('keydown',e=>{
  if(panel.open || e.target.matches('textarea,input,select') || session) return
  if(ui.page==='studio') {
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z') {e.preventDefault();step(!e.shiftKey);return}
    if(e.key==='Escape') selectLayer('')
    if(e.target.dataset.layer && [' ','Enter'].includes(e.key)) {e.preventDefault();selectLayer(e.target.dataset.layer);return}
    if(!ui.selected) return
    const v=e.shiftKey?.035:.009
    const delta={ArrowLeft:[-v,0],ArrowRight:[v,0],ArrowUp:[0,-v],ArrowDown:[0,v],'+':[0,0,1.08],'-':[0,0,1/1.08]}
    if(Object.hasOwn(delta,e.key)) {e.preventDefault();updateSelected(p=>transform(p,...delta[e.key]))}
    if(e.key==='Delete'||e.key==='Backspace') {e.preventDefault();togglePiece(ui.selected)}
  }
  if(ui.page==='journal' && ['ArrowLeft','ArrowRight'].includes(e.key)) cycleRef(e.key==='ArrowLeft'?-1:1)
})
let swipe=null
main.addEventListener('touchstart',e=>{
  if(e.touches.length!==1 || !e.target.closest('.journal-image') || e.target.closest('button')) {swipe=null;return}
  swipe=e.touches[0]
},{passive:true})
main.addEventListener('touchend',e=>{
  if(!swipe) return
  const touch=e.changedTouches[0]
  const dx=touch.clientX-swipe.clientX
  if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(touch.clientY-swipe.clientY)*1.5) cycleRef(dx<0?1:-1)
  swipe=null
},{passive:true})
window.addEventListener('popstate',()=>navigate(activeRoute(),false))
let shownDay=dayKey()
function checkDate() {
  if(shownDay===dayKey() || session || panel.open || document.hidden) return
  shownDay=dayKey()
  if(ui.group==='今日') ui.refID=''
  ui.homeRef=''
  if(ui.page==='journal'||ui.page==='closet') render()
}
document.addEventListener('visibilitychange',checkDate)
setInterval(checkDate,30000)
async function start() {
  try {
    store=await startStore()
    lib=store.data
    images=store.images
  } catch {
    showWarning('无法打开原有本地存储，当前为临时试用。新内容将在离开后丢失，请先导出备份。')
  }
  render()
}
start().catch(()=>showWarning('暂时无法打开衣柜，请重新载入。'))
