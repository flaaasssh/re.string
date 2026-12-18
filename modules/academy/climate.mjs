import {presets,reference,families,sources} from './climate-data.mjs';
import {initWorld} from './world.mjs?v=20261218-slam';
import {initJournal} from './journal.mjs';
import {airDensity,conditions,materialOrder,trialAdvice,sampleRows,linkedSamples,shortlist,familyText} from './climate-core.mjs';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const append=(p,...children)=>{p.append(...children);return p};
const link=(text,url)=>{const a=el('a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
const signed=(n,digits=1)=>n===null?'Not reported':(n>0?'+':'')+Number(n.toFixed(digits))+'%';
const inputs=['temp','rh','alt','venue','wind','wet','storage'];
let models=[],catalogueState='loading',activeModel=new URLSearchParams(location.search).get('model')||'';
const current=()=>({temp:Number($('temp').value),rh:Number($('rh').value),alt:Number($('alt').value),venue:$('venue').value,wind:$('wind').value,wet:$('wet').checked,storage:$('storage').checked});
let context={kind:'manual',location:'',weatherAt:null};
let world,journal;
const profile=()=>({goal:$('goal').value,level:$('player-level').value,feel:$('feel').value});
presets.forEach(([name],i)=>$('city').add(new Option(name,String(i))));
function setConditions(c) {
 for(const k of inputs){if(typeof c[k]==='boolean')$(k).checked=c[k];else $(k).value=c[k];}
}
$('city').onchange=()=>{
 if(!$('city').value){context={kind:'manual',location:'',weatherAt:null};setConditions(reference);$('scenario-note').textContent='Reference conditions. Adjust to match your actual court.';world?.clear()}
 else {const [name,temp,rh,alt]=presets[Number($('city').value)];context={kind:'scenario',location:name,weatherAt:null};setConditions({...reference,temp,rh,alt});$('scenario-note').textContent=name+' — illustrative values, not live weather or exact court elevation.';world?.fromPreset(Number($('city').value))}
 refresh(true);
};
$('reset').onclick=()=>{context={kind:'manual',location:'',weatherAt:null};world?.clear();$('city').value='';setConditions(reference);$('scenario-note').textContent='Reference: sea level, 20°C and 60% relative humidity.';refresh(true)};
for(const k of inputs)$(k).addEventListener('input',()=>{$('city').value='';context={...context,kind:context.kind==='manual'?'manual':'edited',weatherAt:null};$('scenario-note').textContent=(context.location?context.location+' — ':'')+'Custom conditions. Enter actual court measurements; values are no longer the original scenario or weather estimate.';world?.markEdited();refresh(k==='temp')});
function applyConditions(c,origin){context={kind:origin.kind,location:origin.location||'',weatherAt:origin.weatherAt||null};$('city').value='';setConditions(c);$('scenario-note').textContent=origin.note||'Custom conditions.';refresh(true)}
world=initWorld({current,apply:applyConditions,choosePreset:i=>{$('city').value=String(i);$('city').dispatchEvent(new Event('change'))}});
journal=initJournal({getContext:()=>({...context}),getCurrent:current,getSelected:()=>activeModel,apply:(c,o)=>{world.clear();applyConditions(c,o)}});
for(const k of ['player-level','goal','feel'])$(k).addEventListener('change',renderFinder);
function refresh(changeSpan=false) {
 const c=current(),k=conditions(c);
 $('temp-value').textContent=c.temp+'°C / '+Math.round(c.temp*9/5+32)+'°F';
 $('rh-value').textContent=c.rh+'%';$('alt-value').textContent=c.alt.toLocaleString('en-GB')+' m / '+Math.round(c.alt*3.28084).toLocaleString('en-GB')+' ft';
 $('density').textContent=airDensity(c).toFixed(3);$('density-delta').textContent=signed(k.delta)+' compared with reference';
 $('density-marker').style.left=Math.max(0,Math.min(100,(k.delta+40)/60*100))+'%';
 for(const id of ['thermal','moisture','altitude','flight'])$(id).textContent=k[id];
 $('storage-info').textContent=k.storage;$('venue-info').textContent=k.venue;$('wind-info').textContent=k.wind;
 if(changeSpan){$('span').value=c.temp<20?'0-20':'20-40'}
 renderFinder();renderChart();renderModel();renderMaterials();journal?.contextChanged();
}
function renderFinder(){
 const c=current(),p=profile();
 const order=materialOrder(c,p.goal,p.level,p.feel);
 $('family-picks').replaceChildren(...order.slice(0,3).map(f=>el('span',f,'family-chip')));
 $('trial-advice').replaceChildren(...trialAdvice(c,p.goal,p.level,p.feel).map(t=>el('li',t)));
 const box=$('shortlist');
 if(catalogueState!=='ready'){box.replaceChildren(el('p',catalogueState==='loading'?'Loading catalogue…':'Catalogue unavailable. Material guidance and measured test samples still work.'));return}
 const picks=shortlist(models,c,p.goal,p.level,p.feel);
 box.replaceChildren(...picks.map(m=>{
  const f=familyText(m.material,c),b=el('button','Investigate '+m.model);
  b.type='button';b.onclick=()=>{activeModel=m.id;$('model-search').value='';$('model-family').value='';filterModels();$('model').focus();};
  return append(el('div',undefined,'model-card'),el('strong',m.brand+' '+m.model),el('small',m.material),el('p',f.family.tradeoff),el('small','Example catalogue entry · not a measured climate ranking'),b);
 }));
 if(!picks.length)box.append(el('p','No matching catalogue examples.'));
}
function filterModels(){
 if(catalogueState!=='ready')return;
 const q=$('model-search').value.trim().toLowerCase(),material=$('model-family').value;
 const matches=models.filter(m=>(m.brand+' '+m.model).toLowerCase().includes(q)&&(!material||m.material===material));
 $('model').replaceChildren(new Option(matches.length?'Choose a string…':'No matching strings',''),...matches.map(m=>new Option(m.brand+' '+m.model,m.id)));
 $('model').disabled=!matches.length;
 if(matches.some(m=>m.id===activeModel))$('model').value=activeModel;else activeModel='';
 $('model-status').textContent=matches.length+' of '+models.length+' catalogue models · climate measurements available for only a limited historical sample set.';
 renderModel();
}
$('model-search').oninput=filterModels;$('model-family').onchange=filterModels;
$('model').onchange=()=>{activeModel=$('model').value;renderModel()};
function renderModel(){
 const box=$('model-detail'),m=models.find(x=>x.id===activeModel);
 if(!m){box.replaceChildren(el('p','Select a model to see material-level guidance and any linked historical measurements.','note'));return}
 const c=current(),f=familyText(m.material,c),related=linkedSamples(m.id);
 const detail=el('div',undefined,'model-details');detail.append(el('h3',m.brand+' '+m.model));
 const pairs=[['Catalogue material',m.material],['Gauge(s)',m.gauges?.length?m.gauges.join(', ')+' mm':'Not recorded'],['Temperature guidance',f.thermal],['Humidity guidance',f.moisture],['Altitude',f.altitude],['RH-specific measurements','Not recorded'],['Altitude-specific measurements','Not recorded']];
 const dl=el('dl');for(const [k,v] of pairs)dl.append(el('dt',k),el('dd',v));detail.append(dl);
 if(related.length){detail.append(el('h4','Related historical sample(s)'));for(const s of related){
   detail.append(el('p',s.name+' · '+(s.gaugeMm===null?'gauge not reported':s.gaugeMm.toFixed(2)+' mm')+' · 20–40°C: '+signed(s.spans['20-40'],2)+' longitudinal stiffness change (2016). '+(s.note||'')));
 }detail.append(el('p','Name-level reference only. Catalogue variant, gauge and current formulation are not established as identical to the historical sample.','note'),link('Study and test method ↗',sources.temperature.url));}
 else detail.append(el('p','No matching model-specific climate measurement found. General material guidance is not a measured property of this model.','note'));
 if(m.id==='double-ar-666')detail.append(el('p','The historical study and catalogue report conflicting material labels for Double AR 666; no measurement has been linked.','note'));
 if(typeof m.source==='string'&&m.source.startsWith('https://'))detail.append(el('p'),link('Catalogue manufacturer reference ↗',m.source));
 box.replaceChildren(detail);
}
function renderChart(){
 const span=$('span').value,filter=$('test-family').value,rows=sampleRows(span,filter);
 const n=rows.filter(s=>s.spans[span]!==null).length;
 $('chart-summary').textContent=n+' of '+rows.length+' samples report this span. Sorted by absolute change (smallest first), not overall performance.'+(span!=='20-40'?' Cold results are reported as printed; the original study narrative conflicts with some of these cells.':'');
 $('chart').replaceChildren(...rows.map(s=>{
   const v=s.spans[span],name=append(el('div',undefined,'chart-name'),el('strong',s.name),el('small',(s.gaugeMm===null?'Gauge not reported':s.gaugeMm.toFixed(2)+' mm')+' · '+(s.material||'Material disputed')+(s.note?' · '+s.note:'')));
   const track=el('div',undefined,'bar-track');track.setAttribute('aria-hidden','true');
   if(v!==null){let b=el('div',undefined,'bar'+(v>0?' positive':''));b.style.left=(80+Math.min(0,v)/25*100)+'%';b.style.width=Math.abs(v)/25*100+'%';track.append(b)}
   else track.append(el('span','—','no-data'));
   const value=el('span',v===null?'N/R':signed(v,2),'chart-value');if(v===null)value.setAttribute('aria-label','Not reported');
   return append(el('div',undefined,'chart-row'),name,track,value);
 }));
 if(!rows.length)$('chart').append(el('p','No samples for this filter.'));
}
$('span').onchange=renderChart;$('test-family').onchange=renderChart;
function renderMaterials(){
 const c=current(),k=conditions(c);
 $('materials-grid').replaceChildren(...families.map(f=>{
  const box=el('article'),h=el('h3',f.name);box.append(h,el('p',f.tradeoff));
  for(const [label,text] of [[k.cold?'Cold response':'Warm / hot response',k.cold?f.cold:f.heat],['Moisture',f.moist],['Altitude','No validated material-specific altitude correction.']]){
   box.append(append(el('p'),el('strong',label+': '),document.createTextNode(text)));
  }
  const refs=append(el('small','Sources: '),...f.refs.map((r,i)=>link((i?', ':'')+({temperature:'TWU heat',baseline:'Cross et al.',moisture:'Ashaway',gut:'Gut care',gutMechanism:'Gut mechanism'}[r]||r),sources[r].url)));
  box.append(refs);return box;
 }));
}
$('sources').replaceChildren(...Object.values(sources).map(s=>append(el('li'),link(s.title,s.url))));
async function loadCatalogue(){
 try{
  const r=await fetch('../../data/strings/models.json');
  if(!r.ok)throw Error('Catalogue HTTP '+r.status);
  const data=await r.json();
  if(!Array.isArray(data))throw Error('Invalid catalogue');
  models=data.filter(m=>typeof m?.id==='string'&&typeof m.brand==='string'&&typeof m.model==='string'&&typeof m.material==='string').sort((a,b)=>(a.brand+' '+a.model).localeCompare(b.brand+' '+b.model));
  if(!models.length)throw Error('Empty catalogue');
  catalogueState='ready';
  [...new Set(models.map(m=>m.material))].sort().forEach(f=>$('model-family').add(new Option(f,f)));
  filterModels();renderFinder();journal?.setModels(models);
  if(activeModel&&location.hash==='#model-detail')requestAnimationFrame(()=>$('model-detail').scrollIntoView({block:'start'}));
 }catch{
  catalogueState='failed';$('model-status').textContent='Catalogue could not be loaded. Use the materials and published sample comparisons below.';$('model').replaceChildren(new Option('Catalogue unavailable',''));renderFinder();journal?.setModels([]);
 }
}
refresh();loadCatalogue();
