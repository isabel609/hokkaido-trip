// 共用工具：HTML 跳脫、網址轉連結
export function safe(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

export function linkify(s=''){return safe(s).replace(/(https?:\/\/[^\s]+)/g,'<a href="$1" target="_blank" rel="noopener">開啟連結 ↗</a>')}

// 備註可以是字串，或字串陣列（條列）。陣列中以「- 」開頭的項目會縮排成上一項的子項目。
export function renderNote(n){
  if(!n||(Array.isArray(n)&&!n.length))return '';
  if(!Array.isArray(n))return `<p>${linkify(n)}</p>`;
  const items=[];
  n.forEach(line=>{
    if(/^- /.test(line)){
      if(!items.length)items.push({t:'',subs:[]});
      items[items.length-1].subs.push(line.slice(2));
    }else items.push({t:line,subs:[]});
  });
  return '<ul class="note-list">'+items.map(i=>`<li>${linkify(i.t)}${i.subs.length?'<ul>'+i.subs.map(x=>`<li>${linkify(x)}</li>`).join('')+'</ul>':''}</li>`).join('')+'</ul>';
}
