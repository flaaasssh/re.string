import {JOURNAL_KEY,KG_PER_LB,toKg,validateEntry,sanitizeEntry,readBackup,mergeEntries,personalTrials,publicReport,validateReport,communityMatches,bands} from './journal-core.mjs';
const $=id=>document.getElementById(id);
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
const add=(e,...nodes)=>{e.append(...nodes);return e};
const btn=(name,fn,cls)=>{const b=el('button',name,cls);b.type='button';b.onclick=fn;return b};
const num=id=>$(id).value===''?null:Number($(id).value);
const tension=kg=>kg.toFixed(1)+' kg / '+(kg/KG_PER_LB).toFixed(1)+' lb';
const conditionsLine=c=>c.temp+'°C · '+c.rh+'% RH · '+c.alt.toLocaleString('en-GB')+' m · '+({outdoor:'Outdoor hard/grass',clay:'Outdoor clay',indoor:'Indoor'}[c.venue])+(c.wet?' · wet exposure':'')+(c.storage?' · stored hot':'')+(c.wind==='strong'?' · strong wind':'');
const localDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
export function initJournal({getContext,getCurrent,getSelected,apply}){
 let entries=[],models=[],reports=[],feedState='loading',persistent=true,importedReport=null,selectedReportId='';
 const status=m=>$('journal-status').textContent=m,reportStatus=m=>$('report-status').textContent=m;
 try{const raw=localStorage.getItem(JOURNAL_KEY);if(raw)entries=readBackup(JSON.parse(raw))}
 catch{persistent=false;status('Local storage could not be read. Existing data has not been overwritten; export a backup of new sessions before leaving.')}
 function persist(next){
  if(persistent){try{localStorage.setItem(JOURNAL_KEY,JSON.stringify({version:1,entries:next}));entries=next;return true}catch{persistent=false}}
  entries=next;status('Browser storage unavailable. Sessions are in memory only; export a backup now.');return false;
 }
 const modelById=id=>models.find(m=>m.id===id);
 const entryName=e=>e.modelName+(e.crossModelName?' / '+e.crossModelName:'');
 function makeOptions(id,first){
  const s=$(id),prev=s.value;s.replaceChildren(new Option(first,''),...models.map(x=>new Option(x.brand+' '+x.model,x.id)));if(models.some(x=>x.id===prev))s.value=prev;
 }
 function setModels(next){
  models=next;makeOptions('session-model','Choose main string…');makeOptions('session-cross','Same as mains · full bed');makeOptions('community-model','All main strings');
  $('session-model').disabled=!models.length;$('session-cross').disabled=!models.length;$('save-session').disabled=!models.length;$('use-model').disabled=!models.length;
  if(getSelected()&&models.some(m=>m.id===getSelected())&&!$('session-model').value)$('session-model').value=getSelected();
  if(!models.length)status('Catalogue unavailable. Existing sessions and backups still work; new sessions require a catalogue string.');
  render();
 }
 function syncCross(){
  const on=!!$('session-cross').value;for(const id of ['session-cross-gauge','session-cross-tension'])$(id).disabled=!on;
  $('session-cross-tension').required=on;if(!on){$('session-cross-gauge').value='';$('session-cross-tension').value=''}
 }
 function changeUnit(){
  const unit=$('session-unit').value;
  for(const id of ['session-tension','session-cross-tension']){
   const input=$(id);const old=input.dataset.unit||'kg';
   if(input.value!==''&&old!==unit)input.value=(Number(input.value)*(unit==='lb'?1/KG_PER_LB:KG_PER_LB)).toFixed(1);
   input.min=unit==='lb'?'11.1':'5';input.max=unit==='lb'?'88.1':'40';input.dataset.unit=unit;
  }
 }
 $('session-date').value=localDate();$('session-cross').onchange=()=>{syncCross();renderPersonal()};$('session-unit').onchange=changeUnit;changeUnit();
 $('use-model').onclick=()=>{
  const id=getSelected();if(!id||!modelById(id)){status('Choose a model in the string finder above first.');return}
  $('session-model').value=id;renderPersonal();$('session-model').focus();
 };
 for(const id of ['session-model','session-racket','session-gauge','session-cross-gauge'])$(id).addEventListener('input',renderPersonal);
 function renderContext(){
  const ctx=getContext(),c=getCurrent();
  $('journal-context').textContent=(ctx.location||'Custom conditions')+' · '+conditionsLine(c)+' · '+({scenario:'illustrative scenario — edit to actual values before logging a real session',weather:'current weather model',edited:'user-edited conditions',manual:'user-entered conditions'}[ctx.kind]||'user-entered conditions');
 }
 $('session-form').onsubmit=e=>{
  e.preventDefault();
  if(entries.length>=500){status('500-session limit reached. Export and delete older sessions first.');return}
  const m=modelById($('session-model').value),cross=modelById($('session-cross').value),ctx=getContext(),unit=$('session-unit').value;
  if(!m){status('Choose a main string from the catalogue.');return}
  const item={id:globalThis.crypto?.randomUUID?.()||'s-'+Date.now()+'-'+Math.random().toString(36).slice(2),day:$('session-date').value,modelId:m.id,modelName:m.brand+' '+m.model,crossModelId:cross?.id||null,crossModelName:cross?cross.brand+' '+cross.model:null,crossGauge:cross?num('session-cross-gauge'):null,crossKg:cross?toKg(num('session-cross-tension'),unit):null,racket:$('session-racket').value.trim(),location:ctx.location||'',notes:$('session-notes').value,role:$('session-role').value,gauge:num('session-gauge'),kg:toKg(num('session-tension'),unit),hours:num('session-hours'),rating:Number($('session-rating').value),feel:$('session-feel').value,conditions:getCurrent(),provenance:ctx.kind,weatherAt:ctx.weatherAt||null,actualConfirmed:$('session-actual').checked};
  if(item.actualConfirmed&&item.provenance==='scenario'){status('A teaching scenario is illustrative. Edit the court controls to your actual conditions first, or uncheck the real-session box.');return}
  if(!validateEntry(item)||!item.racket){status('Please check the racket, date, gauge and tension values.');return}
  const ok=persist(mergeEntries(entries,[sanitizeEntry(item)]));if(ok)status('Session saved on this device.');$('session-notes').value='';$('session-actual').checked=false;render();
 };
 function renderPersonal(){
  const box=$('personal-insight'),m=modelById($('session-model').value),racket=$('session-racket').value.trim(),gauge=num('session-gauge'),crossId=$('session-cross').value||null,crossGauge=num('session-cross-gauge');
  box.replaceChildren(el('h3','Your next string trial'));
  if(!m||!racket||gauge===null||(crossId&&crossGauge===null)){box.append(el('p','Choose a string, known gauge and exact racket model/pattern (plus cross gauge for hybrids) to find comparable personal sessions.'));return}
  const candidates=personalTrials(entries,m.id,getCurrent(),racket,gauge,crossId,crossGauge).filter(e=>e.actualConfirmed&&e.provenance!=='scenario');
  if(!candidates.length){box.append(el('p','No comparable real-condition sessions yet. Start with your usual setup within the racket/stringmaker limits; log the actual feel and change one variable at a time.'));return}
  const good=candidates.filter(e=>e.rating>=4&&e.feel==='balanced');
  const closest=good[0]||candidates[0];
  box.append(el('p',candidates.length+' comparable personal session'+(candidates.length===1?'':'s')+' · same recorded racket, string(s) and gauge(s); similar temperature, humidity, elevation and exposure. Not a controlled experiment.'),
   el('p',(good.length?'Previously liked reference: ':'Closest logged reference: ')+tension(closest.kg)+(closest.crossKg!==null?' mains / '+tension(closest.crossKg)+' crosses':'')+' · '+closest.rating+'/5 · '+closest.day+' · '+conditionsLine(closest.conditions)));
  const felt=$('session-feel').value;
  const suggestion=good.length?'If this setup is still fresh and within manufacturer limits, consider repeating the liked reference before changing tension.':closest.feel==='firm'?'The closest session felt firm. Discuss a more compliant string or a small lower-tension trial with your stringer.':closest.feel==='lively'?'The closest session felt lively. Check ball, wear and technique before discussing a small higher-tension trial.':'The closest session was balanced but not highly rated. Identify the cause before changing the setup.';
  box.append(el('p',suggestion+' '+(felt!=='balanced'?'Your currently selected response differs from balanced; record it after play. ':'')+'No universal climate-to-tension correction is applied.'));
  if(candidates.length<3)box.append(el('small','Limited personal evidence: fewer than three comparable logs.')); 
 }
 $('session-feel').onchange=renderPersonal;
 function loadConditions(e){
  apply(e.conditions,{kind:e.provenance,location:e.location,weatherAt:e.weatherAt,note:'Loaded saved session from '+e.day+' — '+(e.provenance==='weather'?'historical model values, not current weather.':e.provenance==='scenario'?'illustrative teaching scenario.':'previous recorded conditions.')});
  if(modelById(e.modelId))$('session-model').value=e.modelId;$('session-racket').value=e.racket;$('session-gauge').value=e.gauge??'';$('session-unit').value='kg';changeUnit();$('session-tension').value=e.kg.toFixed(1);
  $('session-cross').value=modelById(e.crossModelId)?e.crossModelId:'';syncCross();if(e.crossModelId){$('session-cross-gauge').value=e.crossGauge??'';$('session-cross-tension').value=e.crossKg.toFixed(1)}
  $('session-actual').checked=false;renderPersonal();status('Previous setup copied into the form. Set a new session date and actual playing conditions before saving.');
 }
 function renderList(){
  const box=$('session-list');box.replaceChildren();
  if(!entries.length)box.append(el('p','No sessions saved yet. Record your next string test above.','note'));
  for(const e of entries){
   const card=el('div',undefined,'session-card');
   card.append(el('h4',entryName(e)+' · '+e.rating+'/5'),el('p',e.day+' · '+e.racket+' · '+tension(e.kg)+(e.crossKg!==null?' / '+tension(e.crossKg):'')+' · '+e.hours+' h · '+e.feel),el('p',conditionsLine(e.conditions)+' · '+e.provenance+(e.actualConfirmed?' · real session confirmed':' · not confirmed as actual'),'note'));
   if(e.notes)card.append(el('p',e.notes));
   const remove=btn('Delete session',()=>{if(!confirm('Delete this local session? Export a backup first if needed.'))return;const ok=persist(entries.filter(x=>x.id!==e.id));if(ok)status('Session deleted.');render()},'quiet');
   card.append(add(el('div',undefined,'action-row'),btn('Reuse setup & conditions',()=>loadConditions(e),'quiet'),btn('Prepare community report',()=>{$('report-session').value=e.id;renderReport();$('community').scrollIntoView({block:'start'});},'quiet'),remove));
   box.append(card);
  }
 }
 $('export-journal').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,entries},null,2)],{type:'application/json'})),a=el('a');a.href=url;a.download='restring-private-playing-history.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Private backup exported. It may contain your racket, dates and notes.');
 };
 $('import-journal').onchange=async()=>{
  const f=$('import-journal').files?.[0];if(!f)return;
  try{if(f.size>2_000_000)throw Error('Backup is too large.');const incoming=readBackup(JSON.parse(await f.text())),next=mergeEntries(entries,incoming),count=next.length-entries.length,ok=persist(next);if(ok)status(count+' new sessions imported; existing IDs preserved.');render()}
  catch(err){status('Import not applied: '+err.message)}finally{$('import-journal').value=''}
 };
 function renderReportOptions(){
  const s=$('report-session'),prev=s.value;
  s.replaceChildren(new Option(entries.length?'Choose a saved session…':'Save a session first',''),...entries.map(e=>new Option(e.day+' · '+entryName(e),e.id)));s.disabled=!entries.length;
  s.value=entries.some(e=>e.id===prev)?prev:'';
  if(s.value!==selectedReportId)renderReport();
 }
 function renderReport(){
  const e=entries.find(x=>x.id===$('report-session').value);selectedReportId=e?.id||'';importedReport=e?publicReport(e):null;
  $('report-consent').checked=false;$('report-consent').disabled=!importedReport||importedReport.conditionBasis==='illustrative';
  $('report-preview').hidden=!importedReport;$('report-preview').textContent=importedReport?JSON.stringify(importedReport,null,2):'';
  $('copy-report').disabled=!importedReport;$('submit-report').disabled=true;
  reportStatus(importedReport?.conditionBasis==='illustrative'?'Illustrative scenarios cannot be submitted as real playing experiences. Log actual court conditions first.':'');
 }
 $('report-session').onchange=renderReport;
 $('report-consent').onchange=()=>{$('submit-report').disabled=!$('report-consent').checked||!importedReport||importedReport.conditionBasis==='illustrative'};
 $('copy-report').onclick=async()=>{
  if(!importedReport)return;
  try{await navigator.clipboard.writeText(JSON.stringify(importedReport,null,2));reportStatus('Standardised report copied. Review it before sharing.')}
  catch{reportStatus('Copy unavailable. Select and copy the report preview manually.')}
 };
 $('submit-report').onclick=()=>{
  if(!importedReport||!$('report-consent').checked||importedReport.conditionBasis==='illustrative')return;
  const body='## Climate experience\nSelf-reported experience; standardised data only.\n\n```json\n'+JSON.stringify(importedReport,null,2)+'\n```\n\nI consent to review and publication of the standardised report. This is not a controlled lab measurement.';
  const url='https://github.com/flaaasssh/re.string/issues/new?'+new URLSearchParams({title:'Climate experience: '+importedReport.modelId,body});
  window.open(url,'_blank','noopener,noreferrer');reportStatus('Public GitHub draft opened. Review and submit it yourself; nothing has been posted by re.string.');
 };
 function renderCommunity(){
  const c=getCurrent(),band=bands(c),m=$('community-model').value,box=$('community-results');
  $('community-conditions').textContent=band.tempBand+' temperature · '+band.humidityBand+' RH · '+band.altitudeBand+' elevation · '+c.venue+(c.wet?' · wet exposure':' · no wet exposure')+(c.storage?' · heat exposure':' · no heat exposure');
  if(feedState!=='ready'){box.replaceChildren(el('p',feedState==='loading'?'Loading reviewed reports…':'Reviewed reports unavailable. Your local journal remains available.'));return}
  const matched=communityMatches(reports,m,c);const title=el('p',matched.length+' comparable reviewed report'+(matched.length===1?'':'s')+' · '+reports.length+' total reports in the published dataset.');box.replaceChildren(title);
  if(!matched.length){box.append(el('p','No reviewed experiences match these conditions yet. Contribute a real session below.','note'));return}
  box.append(el('p',matched.length<5?'Small sample: individual observations only; no aggregate score.':'Reports may involve different rackets, gauges, playing levels and stringing methods. No product ranking.','note'));
  for(const r of matched.slice(0,30)){
   const main=modelById(r.modelId),cross=modelById(r.crossModelId);
   box.append(add(el('div',undefined,'report-row'),el('strong',main?main.brand+' '+main.model:r.modelId),el('div',(r.crossModelId?'Hybrid / different crosses: '+(cross?cross.brand+' '+cross.model:r.crossModelId)+' · ':'Full bed · ')+r.rating+'/5 · '+r.feel+' · '+r.role+' · '+r.hoursBand+' h · '+tension(r.tensionKg)+(r.crossTensionKg!==null?' / '+tension(r.crossTensionKg):'')+' · '+(r.gauge===null?'gauge unknown':r.gauge+' mm')+' · '+r.conditionBasis)));
  }
  if(matched.length>30)box.append(el('p','Showing the first 30 matches; filter by main string to narrow results.','note'));
 }
 $('community-model').onchange=renderCommunity;
 async function loadFeed(){
  try{const r=await fetch('community-reports.json');if(!r.ok)throw Error();const j=await r.json();if(j.version!==1||!Array.isArray(j.reports)||!j.reports.every(validateReport))throw Error();reports=j.reports;feedState='ready'}catch{feedState='failed'}
  renderCommunity();
 }
 function render(){renderContext();renderPersonal();renderList();renderReportOptions();renderCommunity()}
 function contextChanged(){renderContext();renderPersonal();renderCommunity()}
 loadFeed();render();return {setModels,contextChanged};
}
