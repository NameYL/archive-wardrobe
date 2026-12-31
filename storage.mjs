import {newLibrary, samples, editorials, categories, bodyFields, occasions, weather, itemFields, clone} from './library.mjs?v=2'

const dbName='archive-wardrobe-web-v1'
const entry='wardrobe'
const stamp='ARCHIVE-WEB/1'
const validID=id=>typeof id==='string' && /^u[a-zA-Z0-9-]{8,48}$/.test(id)
const isString=(s,max=240)=>typeof s==='string' && s.length<=max
const between=(n,a,b)=>typeof n==='number' && Number.isFinite(n) && n>=a && n<=b
const object=v=>v && typeof v==='object' && !Array.isArray(v)
const assert=ok=>{ if (!ok) throw Error('文件内容不完整或格式不符，未更改当前衣柜。') }
const imagePattern=/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/
export function isPicture(str) {
  return typeof str==='string' && str.length<16_000_000 && imagePattern.test(str)
}
const activeMedia=lib=>new Set([...lib.items,...lib.imports,lib.profile].map(x=>x.photo).filter(Boolean))

// A backup can contain untrusted data. Reconstruct the model without reading URLs,
// mapping unknown keys to markup or importing fields belonging to other origins.
export function validateLibrary(input, photos) {
  const lib=newLibrary()
  assert(object(input) && input.version===1 && object(photos))
  const {items,profile,imports,looks,days,favorites,votes,draft}=input
  assert([items,imports,looks,favorites].every(a=>Array.isArray(a) && a.length<25000))
  assert(object(profile) && object(days) && object(votes))
  const unique=new Set()
  const ownID=id=>{ assert(validID(id) && !unique.has(id)); unique.add(id); return id }
  const media=key=>{
    if(!key) return ''
    assert(validID(key) && Object.hasOwn(photos,key) && isPicture(photos[key]))
    return key
  }
  lib.hideSamples=input.hideSamples===true
  lib.items=items.map(i=>{
    assert(object(i) && categories.includes(i.category) && isString(i.name,80) && i.name.trim())
    const item={id:ownID(i.id),photo:media(i.photo)}
    for(const f of itemFields) { assert(isString(i[f]??'',240)); item[f]=i[f]??'' }
    return item
  })
  const ids=new Set([...samples,...lib.items].map(i=>i.id))
  assert(favorites.every(id=>ids.has(id)))
  lib.favorites=[...new Set(favorites)]
  lib.imports=imports.map(r=>{
    assert(object(r) && isString(r.title,80) && r.title.trim() && isString(r.text,1200) && isString(r.tags) && r.photo)
    return {id:ownID(r.id),title:r.title,text:r.text,tags:r.tags,photo:media(r.photo)}
  })
  const refs=new Set([...editorials,...lib.imports].map(i=>i.id))
  for(const [key,v] of Object.entries(votes)) {
    assert(refs.has(key) && [-1,0,1].includes(v))
    lib.votes[key]=v
  }
  for(const f of bodyFields) if (profile[f]!==undefined && profile[f]!=='') {
    assert(isString(profile[f],16) && between(Number(profile[f]),.01,1000))
    lib.profile[f]=profile[f]
  }
  if (profile.photo) lib.profile.photo=media(profile.photo)
  if (profile.guides) {
    const {center,shoulder,waist,ankle}=profile.guides
    assert(between(center,.2,.8) && between(shoulder,.08,.35) && between(waist,.36,.65) && between(ankle,.67,.98)
      && waist-shoulder>=.09 && ankle-waist>=.14)
    lib.profile.guides={center,shoulder,waist,ankle}
  }
  function placement(v) {
    assert(object(v) && between(v.x,.02,.98) && between(v.y,.02,.98) && between(v.w,.025,1.5)
      && between(v.h,.025,1.5) && between(v.s,.05,40) && between(v.r,-360,360))
    return {x:v.x,y:v.y,w:v.w,h:v.h,s:v.s,r:v.r}
  }
  function readLook(l,saved=false) {
    assert(object(l) && Array.isArray(l.layers) && l.layers.length<=24 && (l.layers.length||!saved))
    assert(isString(l.name,80) && isString(l.notes,1200) && occasions.includes(l.occasion) &&
      weather.includes(l.climate) && ['flat','body'].includes(l.mode))
    const layerIDs=new Set()
    const layers=l.layers.map(p=>{
      assert(object(p) && ids.has(p.id) && !layerIDs.has(p.id))
      layerIDs.add(p.id)
      return {id:p.id,flat:placement(p.flat),body:placement(p.body)}
    })
    const data={id:saved ? ownID(l.id) : l.id, name:l.name, notes:l.notes, occasion:l.occasion, climate:l.climate,
      mode:l.mode,layers,manual:l.manual===true}
    if(l.modified) {
      assert(isString(l.modified,40) && !isNaN(Date.parse(l.modified)))
      data.modified=l.modified
    }
    return data
  }
  lib.looks=looks.map(l=>readLook(l,true))
  const lookIDs=new Set(lib.looks.map(l=>l.id))
  lib.draft=readLook(draft)
  assert(lib.draft.id==='' || lookIDs.has(lib.draft.id))
  for (const [k,list] of Object.entries(days)) {
    assert(/^\d{4}-\d\d-\d\d$/.test(k) && !isNaN(Date.parse(k)) && Array.isArray(list) && list.every(id=>lookIDs.has(id)))
    lib.days[k]=[...new Set(list)]
  }
  return lib
}
function neededPhotos(lib,photos) {
  return Object.fromEntries([...activeMedia(lib)].map(key=>[key,photos[key]]))
}
export function makeBackup(lib,photos,includeProfile=false) {
  const data=clone(lib)
  if(!includeProfile) data.profile={}
  const images=neededPhotos(data,photos)
  validateLibrary(data,images)
  return JSON.stringify({format:stamp,created:new Date().toISOString(),includesProfile:!!includeProfile,data,images})
}
export function readBackup(raw) {
  let obj
  try {obj=JSON.parse(raw)} catch {throw Error('无法读取，请选择 ARCHIVE 网页版导出的 JSON 备份。')}
  if(obj?.format!==stamp) throw Error('只支持 ARCHIVE 网页版备份，请核对文件。')
  const data=validateLibrary(obj.data,obj.images)
  const includesProfile=obj.includesProfile===true || Object.keys(data.profile).length>0
  return {data,images:neededPhotos(data,obj.images),includesProfile}
}
export function prepareRestore(imported,current,photos) {
  const data=clone(imported.data), images={...imported.images}
  if(!imported.includesProfile) {
    data.profile=clone(current.profile)
    const photo=data.profile.photo
    if(photo) {
      assert(!images[photo] || images[photo]===photos[photo])
      images[photo]=photos[photo]
    }
  }
  validateLibrary(data,images)
  return {data,images}
}
function openDB() {
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(dbName,1)
    req.onupgradeneeded=()=>{
      req.result.createObjectStore('library')
      req.result.createObjectStore('photos')
    }
    req.onblocked=req.onerror=()=>reject(req.error || Error('无法连接本机存储'))
    req.onsuccess=()=>resolve(req.result)
  })
}
function readDB(db) {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(['library','photos'])
    const data=tx.objectStore('library').get(entry)
    const keys=tx.objectStore('photos').getAllKeys()
    const values=tx.objectStore('photos').getAll()
    tx.oncomplete=()=>resolve({...data.result,images:Object.fromEntries(keys.result.map((id,i)=>[id,values.result[i]]))})
    tx.onabort=()=>reject(tx.error)
  })
}
const conflict=()=>Object.assign(Error('另一个标签页保存了新版衣柜。本页暂停保存，请先备份或重新载入。'),{conflict:true})
// Only changed photos are written. A draft and its image references are committed
// together, and stale browser tabs cannot overwrite a more recent wardrobe.
function writeDB(db,data,images,previous,rev) {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(['library','photos'],'readwrite')
    const table=tx.objectStore('library')
    const req=table.get(entry)
    let stale=false
    req.onsuccess=()=>{
      if((req.result?.revision||0)!==rev) {stale=true;tx.abort();return}
      table.put({model:data,revision:rev+1},entry)
      const pics=tx.objectStore('photos')
      for (const k of Object.keys(previous)) if(!images[k]) pics.delete(k)
      for (const [key,photo] of Object.entries(images)) if(previous[key]!==photo) pics.put(photo,key)
    }
    tx.oncomplete=()=>resolve()
    tx.onabort=()=>reject(stale?conflict():tx.error)
  })
}
export async function startStore() {
  let db,initial={},fallback=false
  try {db=await openDB()} catch {fallback=true}
  if(db) initial=await readDB(db)
  else {
    const src=localStorage.getItem(dbName)
    if(src) initial=JSON.parse(src)
  }
  const images=initial.images||{}
  const data=initial.model?validateLibrary(initial.model,images):newLibrary()
  let previous={...images}, revision=initial.revision||0, chain=Promise.resolve()
  const commit=(model,pics)=>{
    const next=clone(model)
    const media=neededPhotos(next,pics)
    const task=chain.then(async ()=>{
      validateLibrary(next,media)
      if(fallback) {
        const old=JSON.parse(localStorage.getItem(dbName)||'{}')
        if((old.revision||0)!==revision) throw conflict()
        localStorage.setItem(dbName,JSON.stringify({model:next,images:media,revision:revision+1}))
      } else await writeDB(db,next,media,previous,revision)
      previous=media
      revision++
    })
    chain=task.catch(()=>{})
    return task
  }
  return {data,images,commit}
}
