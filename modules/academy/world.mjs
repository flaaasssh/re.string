import {cityPoints,tournaments,tournamentSources} from './world-data.mjs';
import {weatherUrl,geocodeUrl,parseWeather,parsePlaces,projectPoint,mapPoint,tournamentConditions,compareTournaments,WEATHER_SOURCE} from './world-core.mjs';
import {presets} from './climate-data.mjs';
import {densityDifference} from './climate-core.mjs';
const $=id=>document.getElementById(id);
const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
const add=(e,...nodes)=>{e.append(...nodes);return e};
const signed=(v,d=0)=> (v>0?'+':'')+Number(v.toFixed(d));
const colour={ao:'#308cc8',rg:'#c97648',wim:'#37824f',uso:'#3472c3'};
const stat=(name,value)=>add(el('div'),el('small',name),el('strong',value));
const button=(label,click)=>{const b=el('button',label);b.type='button';b.onclick=click;return b};
async function request(url){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 try{const r=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('Service returned HTTP '+r.status);return await r.json()}
 finally{clearTimeout(timer)}
}
export function initWorld({current,apply,choosePreset}){
 let selected=null,weatherToken=0,searchToken=0,places=[];
 const cache=new Map();
 const status=(msg)=>$('weather-status').textContent=msg;
 const clearWeather=()=>{$('weather-detail').hidden=true;$('weather-detail').replaceChildren()};
 const setPoint=(point,preset=null,{note=true}={})=>{
  weatherToken++;selected=point?{...point}:null;$('get-weather').disabled=!point;
  $('map-city').value=preset===null?'':String(preset);
  for(const pin of $('map-pins').children)pin.setAttribute('aria-pressed',String(!!point&&pin.dataset.preset===String(preset)));
  const custom=$('custom-pin');custom.hidden=!point||preset!==null||point.lat>85||point.lat< -60;
  if(!custom.hidden){const {x,y}=projectPoint(point);custom.style.left=x+'%';custom.style.top=y+'%'}
  $('map-selection').textContent=point?point.name:'No location selected';clearWeather();
  if(note)status(point?'Location selected. Current weather is not loaded. Select Get current weather, or use manual conditions below.':'Map selection cleared. Choose a new location.');
 };
 function fromPreset(i){
  const p=cityPoints.find(x=>x.preset===i||(i===1&&x.preset===0));
  if(p){setPoint({...p,name:presets[i][0]},p.preset);status('Teaching scenario applied. Get current weather to replace its temperature, humidity and elevation.')}
 }
 function pickCity(p){
  $('place-results').value='';choosePreset(p.preset); // Existing climate control sends back the preset selection.
 }
 for(const p of cityPoints){
  const {x,y}=projectPoint(p),b=button('',()=>pickCity(p));b.className='map-pin';b.style.left=x+'%';b.style.top=y+'%';
  b.dataset.preset=String(p.preset);b.title=p.name;b.setAttribute('aria-label','Explore '+p.name);b.setAttribute('aria-pressed','false');$('map-pins').append(b);$('map-city').add(new Option(p.name,String(p.preset)));
 }
 $('map-city').onchange=()=>{
  const p=cityPoints.find(x=>String(x.preset)===$('map-city').value);
  if(p)pickCity(p);else setPoint(null);
 };
 $('world-map').addEventListener('click',e=>{
  if(e.target.closest('button'))return;
  const rect=$('world-map').getBoundingClientRect(),p=mapPoint(Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width)),Math.max(0,Math.min(1,(e.clientY-rect.top)/rect.height)));
  $('place-results').value='';setPoint({...p,name:'Map point '+p.lat.toFixed(2)+'°, '+p.lon.toFixed(2)+'°'});
 });
 $('place-form').onsubmit=async e=>{
  e.preventDefault();const token=++searchToken;const form=$('place-form'),submit=form.querySelector('button');
  submit.disabled=true;places=[];$('place-results').disabled=true;$('place-results').replaceChildren(new Option('Searching…',''));status('Searching GeoNames via Open-Meteo…');
  try{places=parsePlaces(await request(geocodeUrl($('place-query').value)));if(token!==searchToken)return;
   $('place-results').replaceChildren(new Option(places.length?'Choose a matching place…':'No matching places',''),...places.map((p,i)=>new Option(p.name,String(i))));$('place-results').disabled=!places.length;
   status(places.length?'Choose a search result, then request current weather.':'No matches. Try adding the country or choose a map point.');
  }catch(err){if(token===searchToken){$('place-results').replaceChildren(new Option('Search unavailable',''));status('Place search unavailable. '+err.message+' You can still use map pins or manual conditions.');}}
  finally{if(token===searchToken)submit.disabled=false}
 };
 $('place-results').onchange=()=>{const v=$('place-results').value;if(v!=='')setPoint(places[Number(v)])};
 $('get-weather').onclick=async()=>{
  if(!selected)return;
  const p={...selected},token=++weatherToken,key=p.lat.toFixed(4)+','+p.lon.toFixed(4);
  $('get-weather').disabled=true;clearWeather();status('Requesting current modelled weather for '+p.name+'…');
  try{
   let saved=cache.get(key),w;
   if(saved&&Date.now()-saved.fetched<5*60*1000)w=saved.weather;
   else{w=parseWeather(await request(weatherUrl(p)));cache.set(key,{weather:w,fetched:Date.now()})}
   if(token!==weatherToken)return;
   const c={...current(),temp:Math.round(w.temp),rh:Math.round(w.rh),alt:Math.max(-400,Math.min(4500,Math.round(w.alt/10)*10)),wind:w.wind>=25?'strong':'calm'};
   apply(c,{kind:'weather',location:p.name,weatherAt:w.observedAt,note:p.name+' — current outdoor model estimate from Open-Meteo at '+w.observedAt.replace('T',' ').slice(0,16)+' UTC. Explorer inputs rounded; verify actual court conditions.'});
   const d=$('weather-detail');d.hidden=false;
   const grid=add(el('div',undefined,'weather-values'),stat('Air temperature',w.temp+'°C'),stat('Relative humidity',w.rh+'%'),stat('Model elevation',w.alt+' m'),stat('Wind at 10 m',w.wind+' km/h'),stat('Model precipitation',w.precip+' mm'),stat('Air density vs reference',signed(densityDifference(c),1)+'%'));
   const source=el('a','Open-Meteo ↗');source.href=WEATHER_SOURCE;source.target='_blank';source.rel='noopener noreferrer';
   d.append(grid,add(el('p',undefined,'note'),document.createTextNode('Model timestamp: '+w.observedAt.replace('T',' ').slice(0,16)+' UTC · '),source,document.createTextNode('. No automatic wet-ball or storage flag; check these yourself.')));
   status('Weather loaded into the court controls. '+(c.venue==='indoor'?'Indoor court selected: replace outdoor values with your actual indoor measurements.':'Adjust the inputs if the court differs from the model.'));
  }catch(err){if(token===weatherToken)status('Current weather unavailable. '+err.message+' Previous conditions have been retained. You can enter actual values manually.')}
  finally{if(token===weatherToken)$('get-weather').disabled=false}
 };
 const a=$('tour-a'),b=$('tour-b');for(const t of tournaments){a.add(new Option(t.name,t.id));b.add(new Option(t.name,t.id))}a.value='rg';b.value='madrid';
 function panel(t){
  const c=tournamentConditions(t),n=el('div',undefined,'tour-panel');if(colour[t.id])n.style.setProperty('--tour-color',colour[t.id]);
  n.append(el('h3',t.name),el('p',t.city+' · '+t.season+' · '+t.surface,'tour-meta'),add(el('div',undefined,'tour-metrics'),stat('Temperature',t.temp+'°C'),stat('Humidity',t.rh+'%'),stat('Elevation',t.alt+' m')),el('p','Air density: '+signed(densityDifference(c),1)+'% vs reference'),el('p',t.context));
  if(t.id==='madrid'){const l=el('a','ATP altitude discussion ↗');l.href=tournamentSources.madrid;l.target='_blank';l.rel='noopener noreferrer';n.append(add(el('p'),l))}
  n.append(button('Use '+t.name+' scenario',()=>{
    setPoint({name:t.city,lat:t.lat,lon:t.lon});apply(c,{kind:'scenario',location:t.name+' · '+t.city,weatherAt:null,note:t.name+' — illustrative event scenario, not recorded tournament weather.'});status(t.name+' scenario applied. Request current city weather only for today, not the event dates.');$('conditions').scrollIntoView({block:'start'});
  }));
  return n;
 }
 function renderTour(){
  const first=tournaments.find(t=>t.id===a.value),second=tournaments.find(t=>t.id===b.value);if(!first||!second)return;
  $('tour-comparison').replaceChildren(panel(first),panel(second));
  const d=compareTournaments(first,second);
  $('tour-delta').textContent=second.name+' vs '+first.name+': '+signed(d.temperature)+'°C, '+signed(d.humidity)+' percentage points RH, '+signed(d.elevation)+' m elevation and '+signed(d.densityChange,1)+'% estimated air density. '+(Math.abs(d.densityChange)<2?'Very similar modelled air density.':d.densityChange<0?'Thinner air may reduce drag and spin-related lift.':'Denser air may increase drag and spin-related lift.');
 }
 a.onchange=renderTour;b.onchange=renderTour;renderTour();
 return {fromPreset,clear:()=>setPoint(null),markEdited:()=>{weatherToken++;clearWeather();$('get-weather').disabled=!selected;if(selected)status('Conditions edited or replaced manually. Select Get current weather to fetch a new estimate.')}};
}
