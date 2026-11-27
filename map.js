// 每日地圖區塊（Google Maps embed + 路線連結）
import { safe } from './utils.js';

export function mapMarkup(d){
 const places=d.mapPlaces||[]; if(!places.length)return '';
 const query=places.join('、');
 const embed='https://maps.google.com/maps?q='+encodeURIComponent(places[0])+'&output=embed';
 const origin=encodeURIComponent(places[0]), destination=encodeURIComponent(places[places.length-1]);
 const waypoints=places.length>2?'&waypoints='+places.slice(1,-1).map(encodeURIComponent).join('%7C'):'';
 const route='https://www.google.com/maps/dir/?api=1&origin='+origin+'&destination='+destination+waypoints+'&travelmode=transit';
 const search='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query);
 return `<section class="map-card"><div class="map-head"><b>📍 今日地圖</b><a href="${search}" target="_blank" rel="noopener">查看所有地點 ↗</a></div><iframe class="map-frame" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${embed}" title="${safe(d.date)} 今日地圖"></iframe><div class="map-links"><a href="${route}" target="_blank" rel="noopener">開啟今日路線 ↗</a>${places.map(x=>`<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x)}" target="_blank" rel="noopener">${safe(x)} ↗</a>`).join('')}</div></section>`;
}
