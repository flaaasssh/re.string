// Historical test samples: never extrapolate to another gauge/model or convert stiffness into tension.
// Source: Lindsey & Cross, Tennis Warehouse University, 2016-06-06, Table 1.
export const sources = {
  temperature: {title:'Lindsey & Cross — The Effect of Temperature on Tennis String Tension and Stiffness (2016)',url:'https://twu.tennis-warehouse.com/learning_center/temperature.php'},
  baseline: {title:'Cross, Lindsey & Andruczyk — Laboratory testing of tennis strings (2000)',url:'https://www.physics.usyd.edu.au/~cross/PUBLICATIONS/14.%20StringTests.PDF'},
  gut: {title:'Tennis Warehouse — All about natural gut string',url:'https://www.tennis-warehouse.com/improve/article.html?ccode=IPSAAANGS'},
  moisture: {title:'Ashaway — Tennis Stringing Tips: tension holding (manufacturer perspective)',url:'https://www.ashawayusa.com/TennisTip6.php'},
  gutMechanism: {title:'Lynch-Aird & Woodhouse — Effects of twisting and finish on natural gut harp strings (2023; not tennis)',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC10419811/'},
  humidityStudy: {title:'Thingbaijam & Vaishnav — String tensions under different conditions (2025; exploratory)',url:'https://ijournals.in/journal/index.php/ijshre/ro/article/view/394'},
  flight: {title:'Tennis Warehouse University — Why You Sometimes Hit the Ball Out',url:'https://twu.tennis-warehouse.com/learning_center/errors.php'},
  ball: {title:'ITF — 2026 Technical Booklet (ball conditioning and testing)',url:'https://www.itftennis.com/media/15639/2026-technical-booklet.pdf'},
  altitude: {title:'ITF — 2026 Rules of Tennis, Appendix I',url:'https://www.itftennis.com/media/7221/2026-rules-of-tennis-english.pdf'},
  atmosphere: {title:'NASA — Standard atmosphere, Appendix A',url:'https://ntrs.nasa.gov/api/citations/20120003268/downloads/20120003268.pdf'}
};
// Values are % change in longitudinal stiffness, NOT installed tension, measured on single strings.
// Cold entries are as reported in the table; its text contradicts some cold entries.
// V-Torque is called polyester in the sample list, nylon in the table. No material assigned.
// Double AR 666 is listed as nylon by TWU but polyester in the current re.string catalogue: no match.
const rows = [
 ['twu-1','Luxilon ALU Power',1.38,'Polyester',-18.9,-10.9,-9.1,'luxilon-alu-power'],
 ['twu-2','Double AR 666',1.30,'Nylon',null,null,-10.73,null,'Catalogue and study material labels disagree.'],
 ['twu-3','Luxilon 4G Rough',1.25,'Polyester',null,null,-5.0,'luxilon-4g-rough'],
 ['twu-4','Double AR Diablo',1.24,'Polyester',null,null,-10.1,'double-ar-diablo'],
 ['twu-5','Tecnifibre HDX Tour',1.30,'Nylon',null,null,-14.6,null],
 ['twu-6','HEAD Lynx',1.30,'Polyester',null,null,-12.0,'head-lynx'],
 ['twu-7','Völkl V-Torque',1.18,null,-12.3,-5.2,-7.5,'volkl-v-torque','TWU sample list and table disagree on material.'],
 ['twu-8','HEAD FXP Tour',1.30,'Nylon',2.4,4.8,-2.3,null],
 ['twu-9','Gamma Live Wire XP',1.32,'Nylon',null,null,-10.1,'gamma-live-wire-xp'],
 ['twu-10','Wilson NXT Duramax',1.40,'Nylon',-3.2,-2.1,-1.2,null],
 ['twu-11','Wilson Optimus',1.30,'Nylon',-5.9,-4.8,-1.2,null],
 ['twu-12','Ashaway Crossfire',1.25,'Aramid (Kevlar)',-9.7,-6.5,-3.4,null],
 ['twu-13','Wilson Natural Gut',null,'Natural gut',-4.0,-2.0,-2.0,'wilson-natural-gut','Gauge not reported.'],
 ['twu-15','HEAD RIP Tour',1.30,'Nylon/polyolefin',null,null,-12.6,null]
];
export const samples=rows.map(([id,name,gaugeMm,material,zeroForty,zeroTwenty,twentyForty,modelId,note])=>({
 id,name,gaugeMm,material,modelId,note:note||null,date:'2016-06-06',metric:'longitudinal stiffness change',unit:'%',sourceUrl:sources.temperature.url,testMethod:'Single-string extension after 100 s relaxation, at controlled 0/20/40°C; see setup 2.',
 spans:{'0-40':zeroForty,'0-20':zeroTwenty,'20-40':twentyForty},humidityResponse:null,altitudeResponse:null
}));
export const reference={temp:20,rh:60,alt:0,wet:false,storage:false,venue:'outdoor',wind:'calm'};
// Editable teaching scenarios, not live observations, historical normals or exact court elevations.
export const presets=[
 ['London, UK · cool day',8,85,30],['London, UK · summer',25,55,30],
 ['Paris, France · spring',18,65,40],['Melbourne, Australia · hot day',35,35,30],
 ['New York, USA · humid summer',30,75,15],['Hong Kong · hot & humid',32,85,30],
 ['Bangkok, Thailand · tropical',34,80,5],['Singapore · tropical',31,85,15],
 ['Dubai, UAE · hot & dry',39,25,15],['Madrid, Spain · elevated & dry',30,30,650],
 ['Denver, USA · high altitude',24,35,1600],['Mexico City, Mexico · high altitude',23,45,2240],
 ['Bogotá, Colombia · high altitude',17,75,2600],['La Paz, Bolivia · very high altitude',14,45,3650],
 ['Johannesburg, South Africa · elevated',26,40,1750],['Tokyo, Japan · humid summer',32,75,40],
 ['Stockholm, Sweden · cool day',5,65,30],['Doha, Qatar · warm & humid',33,70,10]
];
export const families=[
 {name:'Polyester',heat:'Heat can soften the response; already-strung poly can continue to relax. Formulation matters.',cold:'Typically firmer; if the bed feels board-like, consider a more compliant setup.',moist:'Generally less moisture-sensitive than nylon and gut; not immune to degradation.',tradeoff:'Control and snapback potential for fast swings; firmer feel and tension loss.',refs:['temperature','baseline','moisture']},
 {name:'Multifilament',heat:'Nylon-based constructions vary widely; some test samples soften appreciably when heated.',cold:'A more compliant construction can be worth trying if a cold setup feels too firm.',moist:'Nylon fibres can absorb moisture; coatings and construction change the response.',tradeoff:'Comfort and depth; may fray or wear faster with frequent string breaking.',refs:['temperature','baseline','moisture']},
 {name:'Synthetic gut',heat:'Nylon constructions can change stiffness as they warm; model-specific response varies.',cold:'An economical option to explore for a more forgiving response.',moist:'Nylon absorbs some moisture. No universal RH-to-tension conversion.',tradeoff:'Versatile starting point; often affordable.',refs:['temperature','baseline','moisture']},
 {name:'Natural gut',heat:'The one gut sample in TWU had a small measured heat response; not a universal gut value.',cold:'Usually elastic; long-term condition, coating and storage affect the result.',moist:'Moisture-sensitive: protect from wet balls and rain; coatings help but do not guarantee waterproofing.',tradeoff:'Elasticity and tension retention in suitable conditions, with higher cost and moisture exposure considerations.',refs:['temperature','baseline','gut','gutMechanism']},
 {name:'Aramid (Kevlar)',heat:'One aramid sample was tested; do not generalise its percentage to other strings.',cold:'High intrinsic stiffness makes a firm response particularly worth considering.',moist:'Not enough tennis-specific comparative data to quantify humidity response.',tradeoff:'Specialist durability-focused use; very firm, especially as mains.',refs:['temperature','baseline']},
 {name:'Other',heat:'Polyketone, polyolefin and mixed constructions need their own evidence.',cold:'Do not assume an unfamiliar construction behaves like polyester.',moist:'Check the specific manufacturer. Moisture behaviour differs with chemistry.',tradeoff:'Properties vary; no blanket climate rating.',refs:['moisture','temperature']}
];
