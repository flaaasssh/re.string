import {reference,families,samples} from './climate-data.mjs';
// Standard pressure model (troposphere) and ideal-gas mixture for humid air.
// Saturation vapour pressure approximation (Magnus), in Pa. Not a ball-trajectory model.
export function airDensity({temp,rh,alt}) {
 if (![temp,rh,alt].every(Number.isFinite)||temp < -10||temp>50||rh<0||rh>100||alt< -400||alt>4500) return null;
 const p=101325*(1-2.25577e-5*alt)**5.25588;
 const e=(rh/100)*610.94*Math.exp(17.625*temp/(temp+243.04));
 return (p-e)/(287.05*(temp+273.15))+e/(461.495*(temp+273.15));
}
export const densityDifference=c=>{const d=airDensity(c);return d===null?null:100*(d/airDensity(reference)-1)};
export function conditions(c) {
 const delta=densityDifference(c);
 const heat=c.temp>=30, cold=c.temp<=10, humid=c.rh>=75, high=c.alt>1219;
 const thermal=cold?'Cool air: the strings may respond more firmly and the ball may rebound less. Test a softer response if needed.':heat?'Hot air: string response can soften and balls tend to rebound higher. Check length and feel before changing tension.':'Moderate air temperature: use your usual setup as a baseline; the racket and ball temperature may still differ.';
 const moisture=c.wet?'Wet exposure: conditions are different from humidity alone. Stop if the court is unsafe; avoid wetting gut and inspect/dry equipment.':humid?'Humid air: gut protection and nylon moisture response matter. Damp felt can change ball mass/drag; humid air itself is less dense.':'No wet-string exposure selected. Relative humidity alone is not wetness; inspect actual string and ball condition.';
 const altitude=high?'Above 1,219 m: check the event ball specification. ITF high-altitude or Type 3 balls may be appropriate. Thin air changes ball flight, not a verified string-specific tension coefficient.':c.alt>=500?'Elevated court: reduced air pressure can influence ball flight. No measured string-specific altitude correction.':'Low elevation: altitude adjustment is unlikely to be the dominant issue.';
 const flight=delta===null?'Invalid conditions.':Math.abs(delta)<2?'Near reference air density. Ball type, wind and surface still matter.':delta<0?'Less dense air: aerodynamic drag and spin-related lift are lower for the same shot; ball may travel farther.':'Denser air: drag and lift may increase for the same shot; ball may slow more.';
 const storage=c.storage?'Heat after stringing can accelerate lasting relaxation. Let the racket acclimatise and compare with a fresh job; do not deliberately heat strings.':'Keep your racket away from hot cars, direct heat and moisture. Acclimatise before measuring.';
 const venue=c.venue==='indoor'?'Use the actual indoor court temperature/humidity, not outdoor weather.':c.venue==='clay'?'Clay, dust and grit can influence ball felt and string wear; inspect notching and clean the strings.':'Outdoor conditions may change during the session. Wind changes ball flight independently of string choice.';
 const wind=c.wind==='strong'?'Strong wind: shot speed and spin relative to air matter; test both ends rather than altering tension just for wind.':'Wind is not included in the air-density estimate.';
 return {delta,heat,cold,humid,high,thermal,moisture,altitude,flight,storage,venue,wind};
}
// Educational trial order, not test-derived products or climate ratings.
export function materialOrder(c,goal,level,feel='fine') {
 const k=conditions(c);let order;
 if(level==='beginner'||goal==='comfort'||feel==='firm')order=['Multifilament','Synthetic gut','Natural gut'];
 else if(goal==='power')order=['Multifilament','Natural gut','Synthetic gut','Polyester'];
 else if(['control','spin','durability'].includes(goal))order=['Polyester','Synthetic gut','Multifilament','Natural gut'];
 else order=['Synthetic gut','Multifilament','Natural gut','Polyester'];
 if(k.cold && goal!=='durability' && goal!=='spin' && order[0]==='Polyester')order=['Synthetic gut','Multifilament','Polyester','Natural gut'];
 if(c.wet)order=order.filter(x=>x!=='Natural gut');
 else if(k.humid&&order.includes('Natural gut'))order=order.filter(x=>x!=='Natural gut').concat('Natural gut');
 return order;
}
export function trialAdvice(c,goal,level,feel) {
 const k=conditions(c);
 const basis=feel==='firm'?'Your current bed feels too firm. Discuss a slightly lower reference tension or a more compliant material.':feel==='lively'?'Your shots feel too lively. Check the ball, technique and string age; if needed discuss a small increase in reference tension.':'Keep your usual tension first and assess the actual response in these conditions.';
 return [basis,k.high?'Select a suitable ball and adapt launch/spin before assuming tension needs to change.':k.cold?'Cold conditions may reinforce a firm feel; avoid automatically choosing a stiffer string.':k.heat?'In heat, observe whether depth increases and whether an old string job has relaxed.':'Use a fresh reference job for a fair comparison.',c.wet||k.humid?'Prefer a moisture-tolerant trial if the strings may get wet; do not exclude gut solely because of dry humid air.':'If playing with gut, keep it protected and check its condition.', 'Change one variable at a time, stay within the frame and string manufacturer limits, and record the actual tension and playing feel. No automatic kg/lb adjustment is calculated.'];
}
export function sampleRows(span,filter='all'){
 return samples.filter(s=>filter==='all'||s.material===filter).slice().sort((a,b)=>{
  let x=a.spans[span],y=b.spans[span];return (x===null)-(y===null)||(x===null||y===null?0:Math.abs(x)-Math.abs(y))||a.name.localeCompare(b.name);
 });
}
export const linkedSamples=id=>samples.filter(s=>s.modelId===id);
export function shortlist(models,c,goal,level,feel='fine') {
 const order=materialOrder(c,goal,level,feel),result=[];
 for(const f of order.slice(0,3)){
  const eligible=models.filter(m=>m.material===f).sort((a,b)=>Number(b.gaugeVerification==='manufacturer')-Number(a.gaugeVerification==='manufacturer')||a.brand.localeCompare(b.brand)||a.model.localeCompare(b.model));
  if(eligible[0])result.push(eligible[0]);
 }
 return result;
}
export function familyText(name,c){
 const f=families.find(x=>x.name===name)||families.at(-1);
 return {family:f,thermal:c.temp<=10?f.cold:f.heat,moisture:f.moist,altitude:'No verified model-specific altitude response; ball and air effects apply to every setup.'};
}
