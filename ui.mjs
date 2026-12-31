import {html} from './library.mjs?v=2'
const paths={
  plus:'M12 4v16M4 12h16', minus:'M4 12h16', close:'M5 5l14 14M5 19L19 5',
  check:'M3 12l6 6L21 5', arrow:'M4 12h16M13 5l7 7-7 7', external:'M5 19L19 5M6 5h13v13',
  left:'M15.5 4.5 8 12l7.5 7.5',right:'M8.5 4.5 16 12l-7.5 7.5',
  down:'M5 9l7 7 7-7', up:'M5 15l7-7 7 7',
  search:'M18 10a7.6 7.6 0 1 1-15.2 0 7.6 7.6 0 0 1 15.2 0ZM15.8 15.6l5.6 5.6',
  user:'M21.7 12A9.7 9.7 0 1 1 2.3 12a9.7 9.7 0 0 1 19.4 0ZM15.6 9.4a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 1 1 7.2 0ZM4.9 18.2c2.9-5.6 11.3-5.6 14.2 0',
  speak:'M21.5 11a9.5 8 0 0 1-9.5 8c-1.1 0-2.1-.1-3-.4L4 21l.9-4.8A7.6 7.6 0 0 1 2.5 11c0-4.4 4.25-8 9.5-8s9.5 3.6 9.5 8ZM8 9h8M8 13h5',
  closet:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  studio:'M6 16H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v2M9 8h11a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z',
  looks:'M4 8h16q1 0 1 1v11q0 1-1 1H4q-1 0-1-1V9q0-1 1-1ZM5 5h14M7 2h10',
  journal:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1.7v2.2M12 20v2.3M1.7 12H4m16 0h2.3M4.5 4.5 6.2 6.2m11.6 11.6 1.7 1.7m-15 0 1.7-1.7M17.8 6.2l1.7-1.7',
  heart:'M12 21C-6 9 5-1 12 6.4 19-1 30 9 12 21Z',
  dislike:'M17 4h3.5a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H17ZM17 5c-2.3-.7-3.1-2-6-2H6C4.5 3 4 4 3.7 5L2 12c-.2 1.3.8 2 2 2h5l-.7 4.5c-.4 2.8 2.4 3.4 3.1 2L17 14',
  save:'M5 3h14v18l-7-4-7 4Z',
  more:'M4 12a.85.85 0 1 0 1.7 0 .85.85 0 0 0-1.7 0Zm7.15 0a.85.85 0 1 0 1.7 0 .85.85 0 0 0-1.7 0Zm7.15 0a.85.85 0 1 0 1.7 0 .85.85 0 0 0-1.7 0Z',
  undo:'M3 11h11a6 6 0 0 1 0 12h-4M9 5l-6 6 6 6',redo:'M21 11H10a6 6 0 0 0 0 12h4M15 5l6 6-6 6',
  layers:'M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  rotate:'M20.5 11a8.5 8.5 0 1 1-3-5.5L20 8m0-6v6h-6',
  resize:'M3 14v7h7M21 10V3h-7M3 21 21 3',
  calendar:'M3 5h18v16H3ZM3 10h18M7 2v6m10-6v6M7 15h2m3 0h2',
  photo:'M2 5h20v15H2ZM2 18l6-6 4 4 3-3 7 6M17 9a1.6 1.6 0 1 1-3.2 0A1.6 1.6 0 0 1 17 9Z',
  hanger:'M9 6.5a3 3 0 0 1 6 0c0 2-3 2-3 5l9.5 6c.9.6.6 2-.5 2H3c-1.1 0-1.4-1.4-.5-2l9.5-6',
  bin:'M3 6h18M9 3h6M5 6l1 15h12l1-15M10 10v7m4-7v7',
  edit:'m4 16 13-13 4 4-13 13-5 1Zm10-10 4 4M13 21h8',
  download:'M12 2v14m-5-5 5 5 5-5M3 15v6h18v-6',
  upload:'M12 16V2m-5 5 5-5 5 5M3 15v6h18v-6',
  book:'M12 6c-3-2-7-2-10-2v15c3 0 7 0 10 2 3-2 7-2 10-2V4c-3 0-7 0-10 2v15',
  swap:'M3 7h17l-4-4M21 17H4l4 4',
  lock:'M5 10h14v11H5zm3 0V7a4 4 0 0 1 8 0v3m-4 4v3',
  copy:'M8 8h12v13H8zm-4 8V3h12',
  reset:'M4 11a8 8 0 1 1 3 7M4 5v6h6'
}
export const icon=(key,size=20,fill=false)=>`<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.48" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[key]||''}"/></svg>`
export const btn=(action,text,cls='',value='',extra='')=>`<button type="button" class="${cls}" data-act="${action}" data-id="${html(value)}" ${extra}>${text}</button>`
export const ib=(action,label,key,value='',cls='',size=20,extra='',filled=false)=>btn(action,icon(key,size,filled),'icon '+cls,value,`aria-label="${html(label)}" title="${html(label)}" ${extra}`)
export const primary=(act,label,id='',ico='arrow',cls='')=>btn(act,`<span>${html(label)}</span>${ico?icon(ico,18):''}`,'primary '+cls,id)
export const strip=(actions,arr,current,cls='')=>`<div class="strip ${cls}">${arr.map(n=>btn(actions,html(n),n===current?'active':'',n,`aria-pressed="${n===current}"`)).join('')}</div>`
export const select=(name,options,value,label,act='')=>`<label class="select">${label?`<span>${label}</span>`:''}<select name="${name}" ${act?`data-change="${act}"`:''} aria-label="${html(label||name)}">${options.map(n=>`<option ${n===value?'selected':''} value="${html(n)}">${html(n)}</option>`).join('')}</select>${icon('down',15)}</label>`
export const field=(name,label,value='',placeholder='',extra='',max=80)=>`<label class="field">${label}<input name="${name}" autocomplete="off" value="${html(value)}" placeholder="${html(placeholder)}" maxlength="${max}" ${extra}></label>`
export const textArea=(name,label,value='',placeholder='',max=800)=>`<label class="field">${label}<textarea name="${name}" rows="3" maxlength="${max}" placeholder="${html(placeholder)}">${html(value)}</textarea></label>`
export const formEnd=(label,extra='')=>`<div role="alert" class="form-error" hidden></div><div class="form-end">${extra}<button type="submit" class="primary">${label}${icon('check',18)}</button></div>`
export const row=(act,label,ico='right',id='',note='')=>btn(act,`${icon(ico,19)}<span>${label}</span><small>${html(note)}</small>${icon('right',15)}`,'line-btn',id)
export const empty=(title,info,button='',ico='hanger')=>`<div class="empty">${icon(ico,34)}<h3>${html(title)}</h3><p>${html(info)}</p>${button}</div>`
export const formHead=(title,kicker='')=>`<div class="panel-head"><div>${kicker?`<div class="micro">${html(kicker)}</div>`:''}<h2 id="panel-title">${html(title)}</h2></div>${ib('dismiss','关闭','close')}</div>`
export const filePicker=(source,kind='garment')=>`<div class="photo-field ${kind}" id="upload">
  <label><input type="file" accept="image/*" data-photo="${kind}" aria-label="${source?'更换照片':'添加照片'}">
  ${source?`<img src="${source}" alt="当前照片"><span>更换照片</span>`:`${icon('photo',29)}<span>${kind==='body'?'选择正面全身照':kind==='ref'?'选择灵感图':'选择单品照片'}</span>`}</label>
  ${source?ib('remove-photo','移除照片','close') :''}</div>`
export const formBody=(id,inner)=>`<form id="${id}" class="fields" autocomplete="off">${inner}</form>`
export const bodyPlaceholder=`<svg class="mannequin" aria-hidden="true" viewBox="0 0 400 500" fill="#e0dfd8" stroke="#bbbcb4" stroke-width="1">
  <ellipse cx="200" cy="477" rx="65" ry="4" fill="#d6d5cd" stroke="none"/>
  <path d="M186 79Q179 72 178 51Q177 24 200 24Q223 24 222 51Q221 72 214 79L214 91L244 104Q255 107 257 124L264 183L270 244L274 274Q268 288 263 283L256 267L252 246L239 185L235 150L225 213L235 243L233 334L224 439L233 470Q232 479 206 475L201 454L200 346L195 272L191 346L185 454L180 475Q153 479 156 470L166 439L160 334L162 243L175 213L165 150L161 185L148 246L144 267L137 283Q132 287 126 274L130 244L136 183L143 124Q145 107 156 104L186 91Z"/>
  <path d="M180 94q20 16 40 0M170 227h60M200 105v122" fill="none" stroke="#c5c5bd" stroke-dasharray="3 4"/>
</svg>`
