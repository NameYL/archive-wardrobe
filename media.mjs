import {itemById,dayKey} from './library.mjs?v=2'

export function loadImage(src) {
  return new Promise((resolve,reject)=>{
    const img=new Image()
    img.onload=()=>resolve(img)
    img.onerror=()=>reject(Error('这张图片无法读取。请改用 JPG、PNG 或 WebP。'))
    img.src=src
  })
}
const canvasFor=(width,height)=>{
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  return canvas
}
export async function importPhoto(file,kind) {
  if(!file || file.size>30*1024*1024) throw Error('请选择小于 30 MB 的照片。')
  if(!/^image\/(jpe?g|png|webp|avif|gif|heic|heif|bmp)$/i.test(file.type) &&
     !(!file.type && /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)))
    throw Error('请从相册选择照片，推荐 JPG 或 PNG。')
  const url=URL.createObjectURL(file)
  try {
    const image=await loadImage(url)
    const factor=Math.min(1,(kind==='garment'?960:1440)/Math.max(image.width,image.height))
    const c=canvasFor(Math.max(1,Math.round(image.width*factor)),Math.max(1,Math.round(image.height*factor)))
    const ctx=c.getContext('2d')
    if(!ctx) throw Error('照片太大，请换一张较小的照片。')
    ctx.imageSmoothingQuality='high'
    const alpha=kind==='garment' && /png|webp|avif/i.test(file.type)
    if(!alpha) {ctx.fillStyle='#efeee9'; ctx.fillRect(0,0,c.width,c.height)}
    ctx.drawImage(image,0,0,c.width,c.height)
    const data=c.toDataURL(alpha?'image/png':'image/jpeg',.88)
    if(data==='data:,') throw Error('图片压缩失败，请换一张再试。')
    return data
  } finally {URL.revokeObjectURL(url)}
}

// Flood from the frame, keeping enclosed light details (for example shirt buttons).
// Always keep the original in the edit session so the user can revert this operation.
export function trimBackdrop(pixels,w,h,tolerance=42) {
  const size=w*h
  if(size<25) return false
  const indices=[0,w-1,size-w,size-1]
  const rgb=indices.map(i=>Array.from(pixels.subarray(i*4,i*4+3)))
  const seed=[0,1,2].map(c=>rgb.map(r=>r[c]).sort((a,b)=>a-b)[1])
  const dist=i=>Math.max(Math.abs(pixels[4*i]-seed[0]),Math.abs(pixels[4*i+1]-seed[1]),Math.abs(pixels[4*i+2]-seed[2]))
  if(indices.filter(i=>dist(i)<=tolerance).length<3) return false
  const queue=new Uint32Array(size), visited=new Uint8Array(size)
  let count=0, head=0
  const attempt=i=>{
    if(visited[i]) return
    visited[i]=1
    if(!pixels[4*i+3]||dist(i)<=tolerance) queue[count++]=i
  }
  for(let x=0;x<w;x++){attempt(x);attempt(size-w+x)}
  for(let y=0;y<h;y++){attempt(y*w);attempt(y*w+w-1)}
  while(head<count) {
    const i=queue[head++]
    if(i%w) attempt(i-1)
    if(i%w<w-1) attempt(i+1)
    if(i>=w) attempt(i-w)
    if(i<size-w) attempt(i+w)
  }
  if(count<size*.025 || count>size*.965) return false
  for(let i=0;i<count;i++) pixels[queue[i]*4+3]=0
  return true
}
export async function cutout(src) {
  const img=await loadImage(src)
  const c=canvasFor(img.width,img.height), ctx=c.getContext('2d')
  ctx.drawImage(img,0,0)
  const data=ctx.getImageData(0,0,c.width,c.height)
  if(!trimBackdrop(data.data,c.width,c.height)) throw Error('背景与衣物不容易分开。可以保留原图，或换一张纯色背景照。')
  ctx.putImageData(data,0,0)
  return c.toDataURL('image/png')
}
export function download(blob,name) {
  const url=URL.createObjectURL(blob)
  const link=document.createElement('a')
  link.href=url
  link.download=name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function fitText(ctx,value,x,y,max) {
  const chars=[...value]
  while(chars.length && ctx.measureText(chars.join('')).width>max-40) chars.pop()
  ctx.fillText(chars.join('')+(chars.length<[...value].length?'…':''),x,y)
}
// Export only the flat lay. Body photos, measurements and private notes never
// participate in the drawing context.
export async function poster(lib,look,srcFor) {
  const W=1080, H=1350, pad=55
  const images=await Promise.all(look.layers.map(async layer=>{
    const item=itemById(lib,layer.id)
    const src=srcFor(item)
    return [item,src?await loadImage(src):null,layer.flat]
  }))
  const c=canvasFor(W+pad*2,H+pad*2+208)
  const ctx=c.getContext('2d')
  ctx.fillStyle='#fcfbf8';ctx.fillRect(0,0,c.width,c.height)
  ctx.fillStyle='#1d372b';ctx.font='italic 82px Baskerville, Georgia, serif'
  ctx.fillText('Archive',pad,109)
  ctx.font='26px monospace';ctx.textAlign='right'
  ctx.fillText('LOOKS   /   '+dayKey().replaceAll('-','.'),c.width-pad,99)
  ctx.textAlign='left';ctx.save();ctx.translate(pad,154)
  ctx.fillStyle='#eeede8';ctx.fillRect(0,0,W,H)
  ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()
  for(const [item,image,p] of images) {
    const w=p.w*p.s*W,h=p.h*p.s*H
    ctx.save();ctx.translate(p.x*W,p.y*H);ctx.rotate(p.r*Math.PI/180)
    if(image) {
      const ratio=Math.min(w/image.width,h/image.height)
      const iw=image.width*ratio,ih=image.height*ratio
      ctx.drawImage(image,-iw/2,-ih/2,iw,ih)
    } else {
      let tw=w*.89,th=Math.min(h*.75,tw*.85)
      ctx.fillStyle='#faf9f7';ctx.fillRect(-tw/2,-th/2,tw,th)
      ctx.textAlign='center';ctx.fillStyle='#1d372b';ctx.font='30px sans-serif'
      fitText(ctx,item.name,0,0,tw)
      ctx.font='22px sans-serif';fitText(ctx,item.color||item.category,0,38,tw)
    }
    ctx.restore()
  }
  ctx.restore()
  ctx.fillStyle='#1d372b';ctx.font='44px sans-serif'
  fitText(ctx,look.name||'今日造型',pad,c.height-63,760)
  ctx.textAlign='right';ctx.font='28px sans-serif'
  ctx.fillText(look.occasion+'  /  '+look.climate,c.width-pad,c.height-66)
  const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.94))
  if(!blob) throw Error('图片生成失败，请重试。')
  return blob
}
