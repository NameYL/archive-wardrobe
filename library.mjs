// ARCHIVE · all starter pieces and editorial images are bundled with the site.
export const categories = ['外套', '上装', '下装', '连身', '鞋履', '包袋', '配饰']
export const occasions = ['日常', '通勤', '约会', '旅行', '运动']
export const weather = ['温和', '炎热', '寒冷', '雨天']
export const bodyFields = ['身高', '体重', '肩宽', '胸围', '腰围', '臀围', '腿内长', '脚长']
export const itemFields = ['name', 'category', 'brand', 'code', 'size', 'color', 'material', 'fit', 'measurements', 'tags']
export const two = n => String(n).padStart(2, '0')
export const uid = () => 'u' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2))
export const clone = obj => JSON.parse(JSON.stringify(obj))
export const clamp = (v, min, max) => Math.max(min, Math.min(v, max))
export const html = x => String(x ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c])
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`
export const words = val => String(val||'').split(/[\s,，、/#]+/).filter(Boolean)
export const samples = [
  ['翻领麂皮夹克','外套','浓咖棕','麂皮','短款','M','复古 都市 秋冬'],
  ['绞花圆领毛衣','上装','燕麦白','羊毛','宽松','L','学院 极简 秋冬'],
  ['短款野战夹克','外套','橄榄绿','棉','短款','M','工装 户外 春秋'],
  ['牛津纺衬衫','上装','雾蓝','棉','宽松','M','通勤 海岸 春夏'],
  ['圆领卫衣','上装','水泥灰','棉','宽松','L','运动 极简 春秋'],
  ['海魂条纹衫','上装','海军蓝 / 白','棉','合身','M','海岸 休闲 春夏'],
  ['双褶西裤','下装','炭灰','羊毛','阔腿','32','通勤 极简 秋冬'],
  ['本白直筒牛仔裤','下装','米白','丹宁','直筒','31','海岸 都市 春夏'],
  ['原色牛仔裤','下装','靛蓝','丹宁','阔腿','32','工装 复古 四季'],
  ['便士乐福鞋','鞋履','黑','皮革','标准','42','学院 都市 通勤'],
  ['复古慢跑鞋','鞋履','银灰','绒面革','标准','42','休闲 运动'],
  ['皮革短靴','鞋履','深棕','皮革','标准','41','工装 秋冬'],
  ['单肩腋下包','包袋','酒红','皮革','小号','OS','通勤 复古'],
  ['帆布托特包','包袋','米白','帆布','大号','OS','海岸 休闲'],
  ['斜挎邮差包','包袋','黑','尼龙','中号','OS','都市 运动'],
  ['六片棒球帽','配饰','藏蓝','棉','可调节','OS','运动 工装'],
  ['罗纹针织帽','配饰','酒红','羊毛','合身','OS','休闲 秋冬'],
  ['流苏围巾','配饰','灰褐','羊毛','长款','OS','极简 秋冬']
].map(([name, category, color, material, fit, size, tags],i) => ({
  id: 'p'+i, name, category, color, material, fit, size, tags, brand: 'ARCHIVE',
  code: 'A–'+String(i+1).padStart(3,'0'), photo: './assets/piece'+i+'.png', sample:true
}))
export const editorials = [
  ['咖啡与象牙白','深棕麂皮把视线停在肩线。让夹克下摆落在腰头，露出整段浅色裤线，再用一双黑色乐福鞋收尾。','复古 都市 秋冬',[0,7,9]],
  ['一抹酒红','有纹理的奶白针织和垂坠的炭灰西裤，一软一挺。把酒红留给小面积的皮包，颜色就有了落点。','学院 通勤 极简',[1,6,9,12]],
  ['城市里的野战绿','宽版牛仔裤托住短夹克的分量。把帽子的海军蓝和靛蓝裤脚连起来，深棕靴融进整套暗色。','工装 户外 复古',[2,8,11,15]],
  ['沿海的浅蓝','衬衫只扣中间几颗，袖口卷到小臂。白色直筒裤与帆布袋保留同样的暖调，让浅蓝显得更清透。','海岸 休闲 春夏',[3,7,13,9]],
  ['灰阶之间','上半身选软棉，下半身用挺括的西裤。让卫衣和鞋面的灰色彼此呼应，用针织帽添一点暖色。','运动 极简 休闲',[4,6,10,16]],
  ['条纹的间距','海军蓝条纹搭靛蓝阔腿裤，腰侧收起一角，露出裤腰。鞋包都用黑色，给上半身的横线留出空间。','海岸 都市 休闲',[5,8,9,14]]
].map(([title, text, tags, recipe],i) => ({
  id:'e'+i, title, text, tags, recipe:recipe.map(k => samples[k].id), photo:'./assets/edit'+i+'.jpg'
}))
export function emptyLook() {
  return {id: '', name: '', notes: '', occasion: '日常', climate: '温和', mode: 'flat', layers: []}
}
export function newLibrary() {
  return {
    version:1, profile:{}, items:[], favorites:[], hideSamples:false, draft:emptyLook(), looks:[],
    days:{}, votes:{}, imports:[]
  }
}
export const allItems = lib => [...lib.items, ...samples]
export const visibleItems = lib => lib.hideSamples ? lib.items : allItems(lib)
export const itemById = (lib,id) => lib.items.find(i => i.id === id) || samples.find(i => i.id === id)
export const inLook = (look,id) => look.layers.some(l => l.id === id)
export const hasPhoto = item => !!item?.photo
export function filterItems(lib, filter='全部', query='') {
  const phrases = words(query.toLowerCase())
  return visibleItems(lib).filter(item => {
    if (filter==='我的' && item.sample) return false
    if (filter==='收藏' && !lib.favorites.includes(item.id)) return false
    if (categories.includes(filter) && filter!==item.category) return false
    const corpus = itemFields.map(k => item[k]||'').join(' ').toLowerCase()
    return phrases.every(p => corpus.includes(p))
  })
}

// Artwork occupies a 4:5 page. Coordinates and boxes are fractions of the page.
const zOrder = ['下装','鞋履','上装','连身','外套','包袋','配饰']
const pos = (x,y,w,h) => ({x,y,w,h,s:1,r:0})
export function transform(p, dx=0, dy=0, scale=1, degrees=0) {
  return {...p, x:clamp(p.x+dx,.025,.975), y:clamp(p.y+dy,.025,.975),
    s:clamp(p.s*scale,.12/Math.max(p.w,p.h),1.75/Math.max(p.w,p.h)),
    r:((p.r+degrees+180)%360+360)%360-180}
}
export function bodyBox(item, profile={}, index=0) {
  const {shoulder=.215, waist=.472, ankle=.905, center=.5} = profile.guides || {}
  const t=waist-shoulder, l=ankle-waist
  let box
  switch (item.category) {
    case '外套': case '上装': {
      const height=t*(item.fit?.includes('短') ? 1.29 : 1.43)
      box=pos(center,shoulder-t*.21+height*.5,height*1.46,height)
      break
    }
    case '下装': box=pos(center,waist+l*.48,l*1.22,l*1.04); break
    case '连身': box=pos(center,shoulder+t*.42+l*.4,t*1.9,t*1.24+l*.82); break
    case '鞋履': box=pos(center,ankle+l*.055,l*.55,l*.29); break
    case '包袋': box=pos(center+t*.65,waist,t*.87,t*.78); break
    default: box=item.name.includes('巾') ? pos(center,shoulder+t*.19,t*.82,t*.91) : pos(center,shoulder-t*.5,t*.66,t*.43)
  }
  return transform(box,index*.03,index*.02)
}
export function flatBoxes(items) {
  const count = items.length
  if (count===1) return [pos(.5,.5,.8,.8)]
  const tops = items.filter(i => ['外套','上装','连身'].includes(i.category))
  const bottoms = items.filter(i => i.category==='下装')
  const rest = items.filter(i => ['鞋履','包袋','配饰'].includes(i.category))
  if (tops.length===1 && bottoms.length===1 && rest.length<=3) {
    const extras = [pos(.282,.735,.456,.35),pos(.738,.850,.32,.223),pos(.478,.54,.227,.179)]
    return items.map(i => i===tops[0] ? pos(.321,.279,.564,.466)
      : i===bottoms[0] ? pos(.755,.385,.425,.671) : extras[rest.indexOf(i)])
  }
  if (tops.length===2 && bottoms.length===1 && rest.length<=2) {
    return items.map(i => i===tops[0] ? pos(.27,.25,.455,.39) : i===tops[1] ? pos(.27,.685,.447,.384)
      : i===bottoms[0] ? pos(.731,.337,.397,.61)
      : i===rest[0] ? pos(.724,.798,.398,.27) : pos(.487,.5,.215,.18))
  }
  const cols = count<=6 ? 2 : count<=12 ? 3 : Math.ceil(Math.sqrt(count*.8))
  const rows = Math.ceil(count/cols)
  return items.map((_,i)=>pos((i%cols+.5+(Math.floor(i/cols)===rows-1 ? (cols-(count%cols||cols))/2 : 0))/cols,
    (Math.floor(i/cols)+.5)/rows,.88/cols,.88/rows))
}
export function arrange(lib, look, mode=look.mode) {
  const items = look.layers.map(l => itemById(lib,l.id))
  if(mode==='body') {
    const seen = {}
    for (const [k,l] of look.layers.entries()) {
      const cat = items[k].category
      l.body=bodyBox(items[k],lib.profile,seen[cat]||0)
      seen[cat]=(seen[cat]||0)+1
    }
  } else {
    const positions = flatBoxes(items)
    look.layers.forEach((l,i)=>l.flat=positions[i])
    look.manual=false
  }
}
export function addPiece(lib,look,id) {
  const item = itemById(lib,id)
  if(!item || inLook(look,id) || look.layers.length>=24) return false
  const z = l => zOrder.indexOf(itemById(lib,l.id).category)
  const k = look.layers.findIndex(l=>z(l)>z({id}))
  const n = look.layers.filter(l=>z(l)===z({id})).length
  const layer={id,body:bodyBox(item,lib.profile,n)}
  look.layers.splice(k<0 ? look.layers.length : k,0,layer)
  if(!look.manual) arrange(lib,look,'flat')
  else layer.flat=flatBoxes(look.layers.map(l=>itemById(lib,l.id)))[look.layers.indexOf(layer)]
  return true
}
export function removePiece(lib,look,id) {
  look.layers=look.layers.filter(l=>l.id!==id)
  if (!look.manual) arrange(lib,look,'flat')
  if (look.layers.length===0) look.manual=false
}
export function swapPiece(lib,look,from,to) {
  const layer=look.layers.find(l=>l.id===from)
  const replacement=itemById(lib,to)
  if(!layer || !replacement || inLook(look,to) || itemById(lib,from)?.category!==replacement.category) return false
  layer.id=to
  return true
}
export function removeLook(lib,id) {
  lib.looks = lib.looks.filter(l=>l.id!==id)
  for (const [key,ids] of Object.entries(lib.days)) {
    lib.days[key]=ids.filter(v=>v!==id)
    if(!lib.days[key].length) delete lib.days[key]
  }
  if (lib.draft.id===id) lib.draft=emptyLook()
}
export function deletePiece(lib,id) {
  if(!lib.items.some(item=>item.id===id)) return
  lib.items=lib.items.filter(i=>i.id!==id)
  lib.favorites=lib.favorites.filter(v=>v!==id)
  for(const look of [lib.draft,...lib.looks]) {
    if (inLook(look,id)) {
      removePiece(lib,look,id)
      if(!look.layers.length && look.id) removeLook(lib,look.id)
    }
  }
}
export function saveDraft(lib, name, notes, copy=false, day='') {
  const d=lib.draft
  if(!d.layers.length) return false
  if(copy||!d.id) d.id=uid()
  d.name=name.trim()||`造型 ${two(lib.looks.length+1)}`
  d.notes=notes.trim()
  d.modified=new Date().toISOString()
  lib.looks=[clone(d),...lib.looks.filter(l=>l.id!==d.id)]
  if(day && !lib.days[day]?.includes(d.id)) lib.days[day]=[...(lib.days[day]||[]),d.id]
  return true
}
export function toggleDay(lib,id,key) {
  if(!lib.looks.some(l=>l.id===id)) return
  const ids=lib.days[key]||[]
  if(ids.includes(id)) {
    lib.days[key]=ids.filter(v=>v!==id)
    if(!lib.days[key].length) delete lib.days[key]
  } else lib.days[key]=[...ids,id]
}
export function colorFamily(color='') {
  for (const [name,re] of [['白',/白|奶|米|象牙|ivory|white|cream/i],['黑',/黑|墨|black/i],
    ['灰',/灰|银|炭|grey|gray|silver/i],['棕',/咖|棕|褐|驼|卡其|brown|tan|khaki/i],['蓝',/蓝|靛|青|blue|navy/i],
    ['绿',/绿|橄榄|green|olive/i],['红',/红|粉|酒|red|pink/i],['黄',/黄|橙|金|yellow|orange/i],['紫',/紫|purple/i]]) {
    if(re.test(color)) return name
  }
  return color
}
const neutral = item => ['黑','白','灰','棕'].includes(colorFamily(item.color))
export function ranked(lib, date=new Date(), group='今日') {
  const all=[...lib.imports,...editorials]
  const vote = ref => lib.votes[ref.id] || 0
  if (group==='喜欢') return all.filter(r=>vote(r)>0)
  if (group==='已隐藏') return all.filter(r=>vote(r)<0)
  if (group==='导入') return lib.imports
  const taste = new Map()
  for (const ref of all) for (const tag of new Set(words(ref.tags))) taste.set(tag,(taste.get(tag)||0)+vote(ref)*3)
  // The daily pick changes at local midnight, including on dates with a DST change.
  const day = Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
  const score = (ref,i) => {
    const tags=[...new Set(words(ref.tags))]
    const affinity=tags.reduce((s,t)=>s+((taste.get(t)||0)-vote(ref)*3),0)/Math.max(1,tags.length)
    return affinity+(day+i)%all.length/all.length+(ref.recipe ? 0 : .25)-(vote(ref)>0 ? .8 : 0)
  }
  return all.map((ref,i)=>({ref,score:score(ref,i)})).filter(x=>vote(x.ref)>=0)
    .sort((a,b)=>b.score-a.score).map(x=>x.ref)
}
export function match(lib,ref) {
  const look={...emptyLook(),name:ref.title}
  const options=visibleItems(lib)
  const target=ref.recipe ? ref.recipe.map(id=>itemById(lib,id)) : []
  const cats=target.length ? target.map(i=>i.category) : ['上装','下装','鞋履','外套','包袋']
  if(!target.length && options.some(i=>!i.sample && i.category==='连身') &&
    !options.some(i=>!i.sample && ['上装','下装'].includes(i.category))) cats.splice(0,2,'连身')
  for(const cat of cats) {
    const spec=target.find(i=>i.category===cat)
    const score = i => {
      let n = i.sample ? 0 : 60
      if (spec?.id===i.id) n+=22
      if (spec && colorFamily(i.color)===colorFamily(spec.color)) n+=6
      if (spec && spec.fit===i.fit) n+=2
      if (spec && spec.material===i.material) n+=2
      n+=words(ref.tags).filter(t=>words(i.tags).includes(t)).length*3
      if(lib.favorites.includes(i.id)) n++
      return n
    }
    const choice=options.filter(i=>i.category===cat).sort((a,b)=>score(b)-score(a))[0]
    if(choice) addPiece(lib,look,choice.id)
  }
  if(!look.layers.length && options.length) addPiece(lib,look,options[0].id)
  return look
}
export function advice(lib,look=lib.draft) {
  const pieces=look.layers.map(l=>itemById(lib,l.id))
  if(!pieces.length) return []
  const choices=visibleItems(lib).filter(i=>!inLook(look,i.id))
  const score = item => (item.sample ? 0 : 30) + (neutral(item) ? 2 : 0)
    + (item.tags?.includes(look.occasion) ? 6 : 0) + (lib.favorites.includes(item.id) ? 1 : 0)
    + (look.climate==='寒冷' && item.tags?.includes('冬') ? 6 : 0)
    + (look.climate==='炎热' && item.tags?.includes('夏') ? 6 : 0)
  choices.sort((a,b)=>score(b)-score(a))
  const tips=[]
  const has = c => pieces.some(i=>i.category===c)
  const accents = pieces.filter(i=>i.color && !neutral(i))
  const colors = new Set(pieces.map(p=>colorFamily(p.color)).filter(Boolean))
  let missing
  if(!has('连身') && !has('上装') && !has('外套')) missing=['上装','用一件合身、领口简洁的上衣，把视线留给下装。']
  else if(!has('连身') && !has('下装')) missing=['下装','试试直筒长裤，裤脚刚好搭到鞋面，能让腿部线条更干净。']
  else if(!has('鞋履')) missing=['鞋履',look.occasion==='通勤'?'补一双深色皮鞋，和裤脚连成一条线。':'试试一双低帮鞋。浅色显轻快，深色能稳住宽裤脚。']
  else if(look.climate==='寒冷' && !has('外套')) missing=['外套','加一件肩部有余量的外套，给针织衫留出叠穿的空间。']
  else if(!has('包袋')) missing=['包袋','用包袋呼应鞋色。想抬高重心就选短肩带，出门一整天可以试试托特包。']
  else if(!has('配饰')) missing=['配饰','把已经出现过的一个颜色留给配饰。低饱和的帽子或围巾都可以。']
  if(missing) tips.push({title:'还可以加一件'+missing[0],text:missing[1],item:choices.find(i=>i.category===missing[0])})
  if(new Set(accents.map(i=>colorFamily(i.color))).size>2) {
    const last=accents.at(-1)
    tips.push({title:'收起一种颜色',text:`把「${last.name}」换成灰、黑或米白，让另外两种颜色更集中。`,
      item:choices.find(i=>i.category===last.category && neutral(i)),replace:last.id})
  } else if(colors.size===1) tips.push({title:'拉开明暗',text:'同色系可以通过纹理做出层次。试试把较亮的面料放在上身，再用哑光面料搭有光泽的鞋包。'})
  else if(accents.length) tips.push({title:'保留一个焦点',text:`让「${accents[0].name}」的${accents[0].color}先被看见。其他单品尽量选低饱和色，鞋和包可以重复同一种色调。`})
  else if(colors.size>1) tips.push({title:'用质感分出层次',text:'黑白灰和大地色之间过渡柔和。让粗纺或磨砂面料靠近光面皮革，能把轮廓衬得更清晰。'})
  else tips.push({title:'定下主色',text:'在单品详情里补充颜色，就能得到更贴近这套衣服的配色建议。'})
  const wide=pieces.filter(i=>/宽|阔/.test(i.fit))
  if(wide.length>=2) tips.push({title:'给腰线留一点位置',text:`「${wide[0].name}」和「${wide[1].name}」都偏宽松。把上衣前摆收进一点，或者露出手腕，留一处利落的边界。`})
  else if(pieces.some(i=>i.category==='外套' && /短/.test(i.fit))) tips.push({title:'保持上短下长',text:'让内搭下摆与短夹克齐平，配中高腰下装，就可以完整露出裤线。'})
  else if(has('连身')) tips.push({title:'留出一点空隙',text:'试试腰线附近的短外套。鞋口与裙摆间留出一点空隙，走动时更轻盈。'})
  else if(has('下装')) tips.push({title:'观察裤脚',text:'看看裤脚和鞋面的交界。想更利落就减少堆叠，想要松弛感则保留一道自然折痕。'})
  const scene=['让常穿的单品做主角，换一件配饰就能穿出新意。','保留一处挺括线条，例如有领衬衫或有褶线的长裤。','用一件带细微光泽的配饰，把视线引向脸部。','选一个能装随身物品的包，再配已穿习惯的鞋。','给肩膀和膝盖留出活动量，选择适合运动的鞋。']
  const climate=['','减少厚重叠穿，贴身层优先选透气的棉麻。','领口可以围一条羊毛围巾，外套里留出针织衫的空间。','把裤脚收至鞋面之上，麂皮换成更好打理的面料。']
  tips.push({title:look.occasion+' · '+look.climate,text:scene[occasions.indexOf(look.occasion)]+climate[weather.indexOf(look.climate)]})
  return tips
}
