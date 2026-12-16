// General material tendencies, not measured product scores or personalised medical advice.
export const questions=[
 {key:'level',title:'How do you play?',options:[['new','New to tennis','Learning technique and finding consistency'],['club','Club / recreational','Regular sessions, developing your game'],['competitive','Competitive','Confident swings, frequent matches'],['advanced','Advanced / performance','Fast swings and a dialled-in setup']]},
 {key:'goal',title:'What do you want more of?',options:[['comfort','Comfort','A softer, less firm response'],['power','Power','Easier depth and pace'],['control','Control','Confidence on fuller swings'],['spin','Spin','More potential for rotation'],['durability','Durability','Fewer string breaks'],['balanced','All-round feel','A balanced starting point']]},
 {key:'current',title:'What are you using now?',options:[['unknown','Not sure / first setup','No reference needed'],['Polyester','Polyester','Co-poly or monofilament'],['Multifilament','Multifilament','Soft, elastic construction'],['Synthetic gut','Synthetic gut','Nylon-based solid core'],['Natural gut','Natural gut','Animal-derived natural fibres'],['Other','Hybrid / other','Mixed or other construction']]},
 {key:'feel',title:'How does your current setup feel?',options:[['firm','Too firm','I would prefer a softer response'],['loose','Too lively','I want a more controlled response'],['fine','Feels good','I want to explore alternatives'],['unknown','Not sure','No strong preference']]},
 {key:'breaks',title:'How often do you break strings?',options:[['often','Frequently','Every few sessions or sooner'],['sometimes','Occasionally','After regular play'],['rarely','Rarely / never','I usually restring before they break'],['unknown','Not sure','Still learning my setup']]},
 {key:'colour',title:'Any colour in mind?',options:[['','Any colour'],['Black','Black'],['White','White'],['Natural','Natural'],['Blue','Blue'],['Green','Green'],['Yellow','Yellow'],['Red','Red'],['Orange','Orange'],['Purple','Purple'],['Pink','Pink'],['Grey','Grey'],['Silver','Silver'],['Gold','Gold'],['Brown','Brown']]},
 {key:'gauge',title:'Prefer a particular gauge?',options:[['','Any gauge'],['1.2','1.20 mm','Thinner option'],['1.25','1.25 mm','Common middle option'],['1.3','1.30 mm','Thicker option'],['1.35','1.35 mm','Thicker option']]}
];
const reasons={'Polyester':'Generally firmer, with control and spin potential on fast swings. Tension can change substantially during play.','Multifilament':'Often more elastic and comfortable, with easy depth. Frequent breakers may wear it out sooner.','Synthetic gut':'A versatile nylon-based all-round starting point, especially when learning what you prefer.','Natural gut':'Typically elastic, powerful and good at retaining tension; check actual price and durability for your setup.','Other':'Construction varies; consult the manufacturer before choosing.'};
const goalOrder={comfort:['Multifilament','Natural gut','Synthetic gut'],power:['Natural gut','Multifilament','Synthetic gut'],control:['Polyester','Synthetic gut','Multifilament'],spin:['Polyester','Synthetic gut','Multifilament'],durability:['Polyester','Synthetic gut','Multifilament'],balanced:['Synthetic gut','Multifilament','Natural gut']};
export function materialOrder(a){
 let order=(goalOrder[a.goal]||goalOrder.balanced).slice();
 if(a.feel==='firm'||a.goal==='comfort'||a.level==='new'){
  order=['Multifilament','Synthetic gut','Natural gut'];if(a.goal==='power')order=['Multifilament','Natural gut','Synthetic gut'];
 }else if(a.feel==='loose'&&['advanced','competitive'].includes(a.level)&&a.goal!=='power')order=['Polyester','Synthetic gut','Multifilament'];
 if(a.level==='club'&&a.breaks==='rarely'&&a.goal==='durability')order=['Synthetic gut','Multifilament','Natural gut'];
 return order;
}
export function matchesVariant(m,colour,gauge){
 const c=colour||'',g=gauge||'';
 if(c==='unknown'&&m.colours?.length)return false;
 if(c&&c!=='unknown'&&!m.colours?.includes(c))return false;
 if(g==='unknown'&&m.gauges?.length)return false;
 if(g&&g!=='unknown'&&!m.gauges?.includes(Number(g)))return false;
 if(c&&g&&c!=='unknown'&&g!=='unknown'){
  const variants=(m.colourVariants||[]).filter(v=>v.family===c);
  if(variants.length&&!variants.some(v=>v.gauges?.includes(Number(g))))return false;
 }
 return true;
}
export function shortlist(models,a,photos={}){
 const order=materialOrder(a);
 const candidates=models.filter(m=>order.includes(m.material)&&matchesVariant(m,a.colour,a.gauge));
 const rank=m=>order.indexOf(m.material)*10 + (m.material===a.current?1:0);
 candidates.sort((x,y)=>rank(x)-rank(y)||Number(!!photos[y.id])-Number(!!photos[x.id])||Number(y.gaugeVerification==='manufacturer')-Number(x.gaugeVerification==='manufacturer')||x.brand.localeCompare(y.brand)||x.model.localeCompare(y.model));
 const chosen=[],brands=new Set();
 for(const m of candidates){if(brands.has(m.brand))continue;chosen.push(m);brands.add(m.brand);if(chosen.length>=4)break}
 if(chosen.length<4)for(const m of candidates){if(!chosen.includes(m))chosen.push(m);if(chosen.length>=4)break}
 return {order,models:chosen,reasons};
}
