import {questions,shortlist,matchesVariant} from './recommend.js';
const $=id=>document.getElementById(id);
const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const add=(p,...els)=>{p.append(...els);return p};
const btn=(txt,fn,cls)=>{let b=node('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b};
const link=(txt,url)=>{const a=node('a','source',txt);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
const palette={Black:'#202020',White:'#fff',Natural:'#dfc89c',Silver:'#aeb5bf',Grey:'#777b80',Red:'#dc343b',Orange:'#f38a30',Yellow:'#f1db36',Green:'#68b936',Blue:'#3479db',Purple:'#8855bb',Pink:'#ef78b0',Gold:'#bd943e',Brown:'#81553b'};
let models=[],photos={},filtered=[],selected=new Set(),view='spiral',focus=0,page=24,step=0,answers={},detailModel=null,loaded=false;
function packet(m,priority=false){
 const wrap=node('div','packet'),fallback=node('div','fallback');fallback.append(node('span','',m.brand+' '+m.model),node('span','','Packet photo pending'));wrap.append(fallback);
 const photo=photos[m.id];if(photo){const img=node('img');img.alt=m.brand+' '+m.model+' individual set packaging';img.loading=priority?'eager':'lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.addEventListener('load',()=>wrap.classList.add('has-image'));img.addEventListener('error',()=>{img.remove();fallback.lastChild.textContent='Photo unavailable · view source'});img.src=photo.imageUrl;wrap.append(img)}
 return wrap;
}
function swatches(m){const wrap=node('div','swatches');for(const c of m.colours||[]){const d=node('span','dot');d.style.background=palette[c]||'#888';d.setAttribute('aria-hidden','true');wrap.append(add(node('span','chip'),d,document.createTextNode(c)))}if(!m.colours?.length)wrap.append(node('small','muted','Colours pending'));return wrap}
function gauges(m){return m.gauges?.length?m.gauges.map(g=>g.toFixed(2)).join(' · ')+' mm':'Gauges pending'}
function compareButton(m){const b=btn(selected.has(m.id)?'Remove':'Compare',()=>toggleCompare(m));b.dataset.compare=m.id;b.setAttribute('aria-pressed',String(selected.has(m.id)));return b}
function actions(m){return add(node('div','actions'),btn('View details',()=>openDetail(m),'primary'),compareButton(m))}
function toggleCompare(m){if(selected.has(m.id))selected.delete(m.id);else if(selected.size<4)selected.add(m.id);else{$('compare-count').textContent='4 / 4 — remove a string first';return}updateComparison();document.querySelectorAll('[data-compare]').forEach(b=>{const on=selected.has(b.dataset.compare);b.textContent=on?'Remove':'Compare';b.setAttribute('aria-pressed',String(on))})}
function updateComparison(){const box=$('comparison');box.replaceChildren();$('compare-count').textContent=selected.size+' / 4';if(!selected.size){box.append(node('p','','Select up to four strings to compare their recorded specifications.'));return}const grid=node('div','compare-grid');for(const id of selected){const m=models.find(x=>x.id===id);const article=add(node('article'),packet(m),node('h3','',m.brand+' '+m.model),node('p','',m.material),node('p','',gauges(m)),swatches(m),node('p','muted','Price and laboratory data pending'),compareButton(m));grid.append(article)}box.append(grid)}
function card(m){return add(node('article'),packet(m),node('small','muted',m.brand),node('h3','',m.model),node('p','',m.material),node('p','muted',gauges(m)),swatches(m),actions(m))}
function openDetail(m){detailModel=m;const p=photos[m.id];const media=add(node('div'),packet(m,true));if(p)media.append(link('Packet photo source ↗',p.sourceUrl),node('p','muted','Representative individual set; packaging, gauge and colour may differ.'));else if(m.source)media.append(link('Find product at manufacturer ↗',m.source));const desc=add(node('div'),node('small','muted',m.brand),node('h2','',m.model),node('p','',m.material),swatches(m),node('p','muted',m.colourVerification==='manufacturer'?'Manufacturer-listed colours; combinations not all confirmed.':m.colours?.length?'Recorded colours are provisional.':'Colour data pending.'));const dl=node('dl');for(const [k,v] of [['Gauges',m.gaugeLabels?.length?m.gaugeLabels.map(g=>g.mm.toFixed(2)+' mm ('+g.label+')').join(', '):gauges(m)],['Price','Not yet verified'],['Laboratory measurements','Not yet verified'],['Model performance','Not yet verified']])dl.append(node('dt','',k),node('dd','',v));desc.append(dl);if(m.source)desc.append(link('Manufacturer reference ↗',m.source));if(m.gaugeSource)desc.append(link('Gauge source ↗',m.gaugeSource));if(m.colourSource)desc.append(link('Colour source ↗',m.colourSource));const climateLink=node('a','source','Explore climate behaviour ↗');climateLink.href='../academy/climate.html?model='+encodeURIComponent(m.id)+'#model-detail';desc.append(climateLink,compareButton(m));$('detail-content').replaceChildren(add(node('div','detail-layout'),media,desc));if(!$('detail').open)$('detail').showModal()}
$('close-detail').onclick=()=>$('detail').close();$('detail').addEventListener('click',e=>{if(e.target===$('detail'))$('detail').close()});
const sorters={photos:(a,b)=>Number(!!photos[b.id])-Number(!!photos[a.id])||a.brand.localeCompare(b.brand)||a.model.localeCompare(b.model),brand:(a,b)=>a.brand.localeCompare(b.brand)||a.model.localeCompare(b.model),model:(a,b)=>a.model.localeCompare(b.model)||a.brand.localeCompare(b.brand)};
function applyFilters(){if(!loaded)return;const q=$('q').value.trim().toLowerCase(),brand=$('brand').value,material=$('material').value;
 filtered=models.filter(m=>(m.brand+' '+m.model).toLowerCase().includes(q)&&(!brand||m.brand===brand)&&(!material||m.material===material)&&matchesVariant(m,$('colour').value,$('gauge').value)&&(!$('photo-only').checked||photos[m.id])).sort(sorters[$('sort').value]);
 focus=0;page=24;$('status').textContent=filtered.length+' of '+models.length+' models'+($('colour').value&&$('gauge').value?' · colour/gauge combinations may be unverified':'');renderGallery();
}
function renderGallery(){if(view==='spiral')renderSpiral();else renderGrid()}
function renderGrid(){const g=$('grid');g.replaceChildren(...filtered.slice(0,page).map(card));if(!filtered.length)g.append(node('p','','No matching strings. Try changing a filter.'));$('more').hidden=page>=filtered.length}
$('more').onclick=()=>{page+=24;renderGrid()};
function setFocus(index){if(!filtered.length)return;focus=Math.max(0,Math.min(filtered.length-1,index));renderSpiral()}
const orbitCards=new Map();
function renderSpiral(){
 const count=filtered.length,m=filtered[focus],orbit=$('orbit'),w=$('spiral').clientWidth||900;
 $('prev').disabled=focus<=0||!count;$('next').disabled=focus>=count-1||!count;$('scrubber').max=Math.max(0,count-1);$('scrubber').value=focus;$('scrubber').disabled=count<2;$('position').textContent=count?(focus+1)+' / '+count:'No matches';
 if(!m){orbit.replaceChildren();orbitCards.clear();$('focus-info').replaceChildren(node('p','','No matching strings. Adjust your search or filters.'));return}
 const visible=new Set(),spacing=Math.min(125,w*.17);
 // A rising and receding helix with the selected product pulled forward.
 for(let d=-4;d<=4;d++){const i=focus+d;if(i<0||i>=count)continue;const model=filtered[i];visible.add(model.id);let b=orbitCards.get(model.id);
  if(!b){b=btn('',()=>{const idx=filtered.findIndex(x=>x.id===model.id);if(idx===focus)openDetail(model);else setFocus(idx)},'orbit-card');b.append(packet(model,true),node('strong','',model.brand+' '+model.model));orbitCards.set(model.id,b);orbit.append(b)}
  b.classList.toggle('active',d===0);b.tabIndex=d===0?0:-1;b.setAttribute('aria-label',(d===0?'View details for ':'Focus ')+model.brand+' '+model.model);b.style.zIndex=String(20-Math.abs(d));const x=d*spacing*(1-Math.abs(d)*.095),y=-d*18+Math.abs(d)*10;
  b.style.setProperty('--x',x+'px');b.style.setProperty('--y',y+'px');b.style.setProperty('--scale',String(Math.max(.49,1.08-Math.abs(d)*.135)));b.style.setProperty('--angle',d*6+'deg');b.style.setProperty('--opacity',String(Math.max(.44,1-Math.abs(d)*.14)));
 }
 for(const [id,b] of orbitCards){if(!visible.has(id)){b.remove();orbitCards.delete(id)}}
 const info=add(node('div'),node('small','muted',m.brand),node('h3','',m.model),node('p','',m.material+' · '+gauges(m)),swatches(m));if(photos[m.id])info.append(link('Packet photo source ↗',photos[m.id].sourceUrl));$('focus-info').replaceChildren(add(node('div','focus-info'),info,actions(m)));
}
$('prev').onclick=()=>setFocus(focus-1);$('next').onclick=()=>setFocus(focus+1);$('scrubber').oninput=e=>setFocus(Number(e.target.value));
$('spiral').addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();setFocus(e.key==='Home'?0:e.key==='End'?filtered.length-1:focus+(e.key==='ArrowLeft'?-1:1))}});
let start=null,swipeAt=0;
$('spiral').addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY}});
$('spiral').addEventListener('pointercancel',()=>start=null);
$('spiral').addEventListener('pointerup',e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)){swipeAt=Date.now();setFocus(focus+(dx<0?1:-1)*Math.max(1,Math.round(Math.abs(dx)/120)))}});
$('spiral').addEventListener('click',e=>{if(Date.now()-swipeAt<350){e.preventDefault();e.stopImmediatePropagation()}},true);
window.addEventListener('resize',()=>{if(view==='spiral'&&loaded)renderSpiral()});
function setView(v){view=v;$('spiral-view').setAttribute('aria-pressed',v==='spiral');$('grid-view').setAttribute('aria-pressed',v==='grid');$('spiral-panel').hidden=v!=='spiral';$('grid-panel').hidden=v!=='grid';renderGallery()}
$('spiral-view').onclick=()=>setView('spiral');$('grid-view').onclick=()=>setView('grid');
for(const id of ['q','brand','material','colour','gauge','sort','photo-only'])$(id).addEventListener('input',applyFilters);
$('reset').onclick=()=>{for(const id of ['q','brand','material','colour','gauge'])$(id).value='';$('sort').value='photos';$('photo-only').checked=false;applyFilters()};
function profile(){const p=$('profile');p.replaceChildren();questions.forEach(q=>{if(Object.hasOwn(answers,q.key)){const opt=q.options.find(o=>o[0]===answers[q.key]);if(opt)p.append(node('span','',opt[1]))}})}
function quizRender(moveFocus=false){const quiz=$('quiz');quiz.replaceChildren();profile();const prog=node('div','progress');prog.setAttribute('aria-label','Step '+Math.min(step+1,questions.length)+' of '+questions.length);for(let i=0;i<questions.length;i++)prog.append(node('span',i<=step?'done':''));quiz.append(prog);
 if(step===questions.length){quiz.append(node('h3','','Strings worth trying'));const result=shortlist(models,answers,photos);quiz.append(node('p','','Based on general material tendencies, not laboratory scores. '+result.reasons[result.order[0]]));const results=node('div','quiz-results');for(const m of result.models){const info=add(node('div'),node('strong','',m.brand+' '+m.model),node('p','',m.material+' · '+gauges(m)));results.append(add(node('div','result'),packet(m),info,btn('Details',()=>openDetail(m))))}if(!result.models.length)results.append(node('p','','No recorded candidates match these preferences. Try Any colour or Any gauge.'));quiz.append(results,node('small','muted','Specific model performance, price and comfort are not verified; consider a trial and consult your stringer.'));const browse=btn('Explore matching family ↓',()=>{for(const id of ['q','brand'])$(id).value='';$('material').value=result.models[0]?.material||result.order[0];$('colour').value=answers.colour||'';$('gauge').value=answers.gauge||'';$('photo-only').checked=false;applyFilters();$('catalogue').scrollIntoView()},'primary');quiz.append(add(node('div','quiz-nav'),btn('Edit answers',()=>{step=0;quizRender(true)}),browse),btn('Start again',()=>{step=0;answers={};quizRender(true)}));return}
 const q=questions[step];if(q.key==='gauge'){const values=[...new Set(models.flatMap(m=>m.gauges||[]))].sort((a,b)=>a-b);q.options=[['','Any gauge'],...values.map(g=>[String(g),g.toFixed(2)+' mm'])]}quiz.append(node('small','muted','Question '+(step+1)+' of '+questions.length));const title=node('h3','',q.title);title.tabIndex=-1;quiz.append(title);const choices=node('div','options');for(const [value,label,desc] of q.options){const b=btn('',()=>{answers[q.key]=value;profile();choices.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));next.disabled=false},'choice');b.setAttribute('aria-pressed',String(Object.hasOwn(answers,q.key)&&answers[q.key]===value));b.append(node('strong','',label));if(desc)b.append(node('small','',desc));if(q.key==='colour'&&palette[value]){const dot=node('span','dot');dot.style.background=palette[value];b.prepend(dot)}choices.append(b)}
 const next=btn(step===questions.length-1?'Find my strings →':'Continue →',()=>{step++;quizRender(true)},'primary');next.disabled=!Object.hasOwn(answers,q.key);const back=btn('← Back',()=>{step--;quizRender(true)});back.disabled=step===0;quiz.append(choices,add(node('div','quiz-nav'),back,next));if(moveFocus)title.focus({preventScroll:true});
}
function options(id,values,format=x=>x){const select=$(id);for(const value of values){const opt=node('option','',format(value));opt.value=value;select.append(opt)}}
async function load(){
 try{const fetchJson=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.json()};[models,photos]=await Promise.all([fetchJson('../../data/strings/models.json'),fetchJson('../../data/strings/packet-photos.json').catch(()=>({}))]);
 options('brand',[...new Set(models.map(x=>x.brand))].sort());options('material',[...new Set(models.map(x=>x.material))].sort());options('colour',[...new Set(models.flatMap(x=>x.colours||[]))].sort());options('gauge',[...new Set(models.flatMap(x=>x.gauges||[]))].sort((a,b)=>a-b),g=>g.toFixed(2)+' mm');
 $('coverage').textContent=models.length+' models · '+new Set(models.map(x=>x.brand)).size+' brands · '+models.filter(x=>photos[x.id]).length+' packet photo references';loaded=true;quizRender();applyFilters();if(filtered.length>8)setFocus(4);updateComparison();
 }catch(e){$('coverage').textContent='Catalogue could not load. Please reload.';$('quiz').textContent='Finder unavailable until the catalogue loads.';console.error(e)}
}
load();
