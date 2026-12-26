import { safe, linkify, renderNote } from './utils.js';
import { mapMarkup } from './map.js';

const DATA_URL = 'data/trip.json';
const STORAGE_KEY = 'hokkaidoWinterTrip_local';

let initial, data;
let edit = { day: null, index: null };
const $ = id => document.getElementById(id);
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: initial.version, data }));

async function load() {
  const res = await fetch(DATA_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error('無法載入 ' + DATA_URL);
  initial = await res.json();
  data = initial;
  // 瀏覽器內的本機修改：只有在 trip.json 的 version 沒變時才沿用；
  // repo 更新資料時請把 version +1，就會以 repo 內容為準。
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.version === initial.version && saved.data
        && Array.isArray(saved.data.todos) && Array.isArray(saved.data.days)) {
      data = saved.data;
    }
  } catch (e) { data = initial; }
  if (initial.meta) {
    const m = initial.meta;
    if (m.eyebrow) document.querySelector('.eyebrow').textContent = m.eyebrow;
    if (m.subtitle) document.querySelector('.hero p').textContent = m.subtitle;
    if (m.title) document.title = m.title + '｜行程規劃';
  }
}

function renderTodos(){ $('todoList').innerHTML=data.todos.map((t,i)=>`<label class="todo ${t.done?'done':''}"><input type="checkbox" data-todo="${i}" ${t.done?'checked':''}><span>${safe(t.text)}${t.note?`<small>${safe(t.note)}</small>`:''}</span><button class="mini" data-edittodo="${i}" type="button">編輯</button></label>`).join('');let done=data.todos.filter(t=>t.done).length;$('doneCount').textContent=`${done} / ${data.todos.length}`;}
function renderDays(){ $('days').innerHTML=data.days.map((d,i)=>`<details class="day" data-day="${i}" ${i===0?'open':''}><summary class="day-head"><span class="date">${safe(d.date)}<small>${safe(d.week||'')}</small></span><span class="day-title"><b>${safe(d.title)}</b><small>${d.events.length} 個行程項目</small></span><span class="chev">⌄</span></summary><div class="day-body"><div class="events">${d.events.length?d.events.map((e,j)=>`<div class="event"><div class="time">${safe(e[0])||'未定'}</div><div class="event-main"><b>${safe(e[1])}</b>${renderNote(e[2])}</div><div class="event-actions"><button class="mini" data-edit="${i},${j}">編輯</button></div></div>`).join(''):'<div class="empty">尚未新增行程</div>'}</div>${mapMarkup(d)}<div class="add-row"><button class="btn" data-add="${i}">＋ 新增行程</button></div></div></details>`).join('');}
function render(){renderTodos();renderDays()}
function openModal(day,index){edit={day,index};let e=index===null?['','','']:data.days[day].events[index];$('modalTitle').textContent=index===null?'新增行程':'編輯行程';$('fTime').value=e[0];$('fTitle').value=e[1];$('fNote').value=Array.isArray(e[2])?e[2].join('\n'):e[2];$('deleteEventBtn').style.display=index===null?'none':'inline-block';$('modalBack').classList.add('show');$('fTitle').focus()}
function closeModal(){$('modalBack').classList.remove('show')}
$('days').addEventListener('click',e=>{let a=e.target.closest('[data-add]');if(a){openModal(+a.dataset.add,null);return}let b=e.target.closest('[data-edit]');if(b){let [d,j]=b.dataset.edit.split(',').map(Number);openModal(d,j)}});
$('saveBtn').onclick=()=>{let noteLines=$('fNote').value.split('\n').map(x=>x.trim()).filter(Boolean);let item=[$('fTime').value.trim(),$('fTitle').value.trim(),noteLines.length>1?noteLines:(noteLines[0]||'')];if(!item[1]){$('fTitle').focus();return}let arr=data.days[edit.day].events;if(edit.index===null)arr.push(item);else arr[edit.index]=item;save();renderDays();closeModal()};$('cancelBtn').onclick=closeModal;$('deleteEventBtn').onclick=()=>{if(confirm('確定刪除這個行程項目？')){data.days[edit.day].events.splice(edit.index,1);save();renderDays();closeModal()}};$('modalBack').addEventListener('click',e=>{if(e.target===$('modalBack'))closeModal()});
$('todoList').addEventListener('change',e=>{if(e.target.matches('[data-todo]')){data.todos[+e.target.dataset.todo].done=e.target.checked;save();renderTodos()}});$('todoList').addEventListener('click',e=>{let b=e.target.closest('[data-edittodo]');if(!b)return;let i=+b.dataset.edittodo,t=data.todos[i],txt=prompt('修改待辦事項',t.text);if(txt===null)return;if(!txt.trim()){if(confirm('內容空白，要刪除此待辦嗎？'))data.todos.splice(i,1)}else{t.text=txt.trim();let n=prompt('備註（沒有可留空）',t.note||'');if(n!==null)t.note=n}save();renderTodos()});
$('addTodoBtn').onclick=()=>{let t=prompt('新增待辦事項');if(t&&t.trim()){data.todos.push({text:t.trim()});save();renderTodos()}};
$('addDayBtn').onclick=()=>{let date=prompt('日期（例如 2/20）');if(!date)return;let title=prompt('當日標題','自由行');if(title===null)return;data.days.push({date,week:'',title,events:[]});save();renderDays();document.querySelectorAll('.day').forEach(x=>x.removeAttribute('open'));document.querySelector('.day:last-child')?.setAttribute('open','')};
$('importBtn').onclick=()=>$('importFile').click();$('importFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let v=JSON.parse(await f.text());if(!Array.isArray(v.days)||!Array.isArray(v.todos))throw Error();data=v;save();render();alert('行程備份匯入成功')}catch(err){alert('檔案格式不正確，請選擇本網頁匯出的 JSON 備份')}e.target.value=''};

// 匯出時帶上 version，方便放回 data/trip.json
$('exportBtn').onclick=()=>{let blob=new Blob([JSON.stringify({...initial,...data,version:initial.version},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='trip.json';a.click();URL.revokeObjectURL(a.href)};

load().then(render).catch(err => {
  $('days').innerHTML = '<div class="empty">資料載入失敗：' + safe(err.message) + '<br>請用本機伺服器開啟（見 README）。</div>';
});
