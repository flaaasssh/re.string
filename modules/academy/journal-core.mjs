// Local-first history. No identity, GPS or notes included in public reports.
export const JOURNAL_KEY='re.string.climateJournal.v1';
export const RATINGS=['1','2','3','4','5'];
export const FEELS=['firm','balanced','lively'];
export const ROLES=['player','coach','stringer'];
export const KG_PER_LB=0.45359237;
const bounded=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const str=(v,max)=>typeof v==='string'&&v.length<=max;
const idOk=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9_-]{0,125}$/i.test(v);
const dayOk=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().startsWith(v);
export function toKg(value,unit){return unit==='lb'?value*KG_PER_LB:value;}
export function validConditions(c){
 return !!c&&bounded(c.temp,-10,50)&&bounded(c.rh,0,100)&&bounded(c.alt,-400,4500)&&['outdoor','clay','indoor'].includes(c.venue)&&['calm','strong'].includes(c.wind)&&typeof c.wet==='boolean'&&typeof c.storage==='boolean';
}
const validCross=e=>e.crossModelId===null?e.crossGauge===null&&e.crossKg===null&&e.crossModelName===null:idOk(e.crossModelId)&&str(e.crossModelName,160)&&e.crossModelName.length>0&&(e.crossGauge===null||bounded(e.crossGauge,.5,2))&&bounded(e.crossKg,5,40);
export function validateEntry(e){
 return !!e&&idOk(e.id)&&dayOk(e.day)&&idOk(e.modelId)&&str(e.modelName,160)&&e.modelName.length>0&&validCross(e)&&typeof e.actualConfirmed==='boolean'&&str(e.racket,100)&&str(e.location,150)&&str(e.notes,500)&&ROLES.includes(e.role)&&
 (e.gauge===null||bounded(e.gauge,.5,2))&&bounded(e.kg,5,40)&&bounded(e.hours,0,1000)&&RATINGS.includes(String(e.rating))&&FEELS.includes(e.feel)&&validConditions(e.conditions)&&
 ['manual','scenario','weather','edited'].includes(e.provenance)&&((e.weatherAt===null)||(typeof e.weatherAt==='string'&&/^\d{4}-\d\d-\d\dT/.test(e.weatherAt)&&Number.isFinite(Date.parse(e.weatherAt))));
}
export function sanitizeEntry(e){
 if(!validateEntry(e))throw Error('Invalid journal entry.');
 const {id,day,modelId,modelName,racket,location,notes,role,gauge,kg,hours,rating,feel,provenance,weatherAt,actualConfirmed,crossModelId,crossModelName,crossGauge,crossKg}=e,c=e.conditions;
 return {id,day,modelId,modelName,crossModelId,crossModelName,crossGauge,crossKg,racket,location,notes,role,gauge,kg,hours,rating:Number(rating),feel,provenance,weatherAt,actualConfirmed,conditions:{temp:c.temp,rh:c.rh,alt:c.alt,venue:c.venue,wind:c.wind,wet:c.wet,storage:c.storage}};
}
export function readBackup(data){
 if(!data||data.version!==1||!Array.isArray(data.entries)||data.entries.length>500)throw Error('Invalid journal backup (maximum 500 entries).');
 return data.entries.map(sanitizeEntry);
}
export function mergeEntries(current,incoming){
 const values=new Map(current.map(x=>[x.id,x]));for(const x of incoming)if(!values.has(x.id))values.set(x.id,x);
 if(values.size>500)throw Error('Maximum 500 saved sessions. Export and remove older entries first.');
 return [...values.values()].sort((a,b)=>b.day.localeCompare(a.day));
}
export const similarity=(a,b)=>Math.abs(a.temp-b.temp)/10+Math.abs(a.rh-b.rh)/25+Math.abs(a.alt-b.alt)/1000+(a.venue!==b.venue?1:0)+(a.wet!==b.wet?2:0)+(a.storage!==b.storage?1:0);
export function personalTrials(entries,modelId,c,racket='',gauge=null,crossModelId=null,crossGauge=null){
 if(!modelId)return [];
 return entries.filter(e=>e.modelId===modelId&&e.racket.trim()&&racket.trim()&&e.racket.trim().toLowerCase()===racket.trim().toLowerCase()&&gauge!==null&&e.gauge===gauge&&e.crossModelId===crossModelId&&(!crossModelId||(crossGauge!==null&&e.crossGauge===crossGauge))&&similarity(e.conditions,c)<=2)
 .map(e=>({...e,distance:similarity(e.conditions,c)})).sort((a,b)=>a.distance-b.distance||b.day.localeCompare(a.day));
}
export const bands=c=>({tempBand:c.temp<=10?'cold':c.temp>=30?'hot':'moderate',humidityBand:c.rh>=75?'humid':c.rh<=35?'dry':'moderate',altitudeBand:c.alt>1219?'high':c.alt>=500?'elevated':'low'});
export function publicReport(e){
 if(!validateEntry(e))throw Error('Invalid session.');
 return {version:1,modelId:e.modelId,gauge:e.gauge,crossModelId:e.crossModelId,crossGauge:e.crossGauge,crossTensionKg:e.crossKg===null?null:Math.round(e.crossKg*2)/2,tensionKg:Math.round(e.kg*2)/2,hoursBand:e.hours<5?'0–4':e.hours<15?'5–14':'15+',role:e.role,rating:Number(e.rating),feel:e.feel,...bands(e.conditions),venue:e.conditions.venue,wet:e.conditions.wet,storage:e.conditions.storage,conditionBasis:(!e.actualConfirmed||e.provenance==='scenario')?'illustrative':e.provenance==='weather'?'modelled weather':'user-entered'};
}
export function validateReport(r){
 const keys=['version','modelId','gauge','crossModelId','crossGauge','crossTensionKg','tensionKg','hoursBand','role','rating','feel','tempBand','humidityBand','altitudeBand','venue','wet','storage','conditionBasis'];
 return !!r&&Object.keys(r).length===keys.length&&keys.every(k=>Object.hasOwn(r,k))&&r.version===1&&idOk(r.modelId)&&(r.crossModelId===null?r.crossGauge===null&&r.crossTensionKg===null:idOk(r.crossModelId)&&(r.crossGauge===null||bounded(r.crossGauge,.5,2))&&bounded(r.crossTensionKg,5,40)&&r.crossTensionKg*2%1===0)&&(r.gauge===null||bounded(r.gauge,.5,2))&&bounded(r.tensionKg,5,40)&&r.tensionKg*2%1===0&&['0–4','5–14','15+'].includes(r.hoursBand)&&ROLES.includes(r.role)&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5&&FEELS.includes(r.feel)&&['cold','moderate','hot'].includes(r.tempBand)&&['humid','dry','moderate'].includes(r.humidityBand)&&['low','elevated','high'].includes(r.altitudeBand)&&['outdoor','clay','indoor'].includes(r.venue)&&typeof r.wet==='boolean'&&typeof r.storage==='boolean'&&['illustrative','modelled weather','user-entered'].includes(r.conditionBasis);
}
export function communityMatches(reports,modelId,c){
 const b=bands(c);return reports.filter(r=>validateReport(r)&&r.conditionBasis!=='illustrative'&&(!modelId||r.modelId===modelId)&&r.tempBand===b.tempBand&&r.humidityBand===b.humidityBand&&r.altitudeBand===b.altitudeBand&&r.venue===c.venue&&r.wet===c.wet&&r.storage===c.storage);
}
