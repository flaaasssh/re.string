// City-centre coordinates (rounded), not court GPS. Order matches climate-data presets.
export const cityPoints=[
 ['London',51.51,-0.13,0],['Paris',48.86,2.35,2],['Melbourne',-37.81,144.96,3],['New York',40.71,-74.01,4],
 ['Hong Kong',22.32,114.17,5],['Bangkok',13.76,100.50,6],['Singapore',1.35,103.82,7],['Dubai',25.20,55.27,8],
 ['Madrid',40.42,-3.70,9],['Denver',39.74,-104.99,10],['Mexico City',19.43,-99.13,11],['Bogotá',4.71,-74.07,12],
 ['La Paz',-16.50,-68.15,13],['Johannesburg',-26.20,28.04,14],['Tokyo',35.68,139.69,15],['Stockholm',59.33,18.07,16],['Doha',25.29,51.53,17]
].map(([name,lat,lon,preset])=>({name,lat,lon,preset}));
export const tournamentSources={
 calendar:'https://www.atptour.com/-/media/files/media-guide/2026/2026-atp-media-guide-intro-administration-tournament-updated.pdf#page=15',
 slams:'https://www.atptour.com/en/news/grand-slams-tournaments-records-stats',
 clay:'https://www.atptour.com/en/news/what-is-the-2026-atp-tour-clay-season-calendar',
 madrid:'https://www.atptour.com/en/news/alcaraz-madrid-infosys-april-2024'
};
// All environmental inputs are constructed educational scenarios, NOT historical event weather or measured court elevation.
// Event cities, usual surfaces and calendar windows are sourced from ATP's 2026 media guide; Madrid altitude context separately sourced.
export const tournaments=[
 ['ao','Australian Open','Melbourne, Australia','Jan','Hard',35,35,30,-37.82,144.98,'Heat and direct sun; check your stringbed after warm storage.'],
 ['rg','Roland-Garros','Paris, France','May / Jun','Clay',18,65,40,48.85,2.25,'Clay and damp ball felt can matter independently of strings.'],
 ['wim','Wimbledon','London, UK','Jun / Jul','Grass',24,55,30,51.43,-0.21,'Grass and varying outdoor temperatures change the response of the ball as well as the bed.'],
 ['uso','US Open','New York, USA','Aug / Sep','Hard',30,75,15,40.75,-73.85,'Warm, humid outdoor play; humidity alone is not a wet string.'],
 ['doha','Qatar Open','Doha, Qatar','Feb','Hard',25,50,10,25.32,51.51,'Warm conditions and possible wind.'],
 ['dubai','Dubai Championships','Dubai, UAE','Feb','Hard',28,40,15,25.24,55.34,'Warm outdoor hard court; avoid excessive sun exposure during storage.'],
 ['rio','Rio Open','Rio de Janeiro, Brazil','Feb','Clay',32,80,20,-22.97,-43.22,'Humid heat combined with clay and possible dampness.'],
 ['iw','Indian Wells','Indian Wells, USA','Mar','Hard',27,25,35,33.72,-116.31,'Dry air and changing day/night temperatures.'],
 ['miami','Miami Open','Miami, USA','Mar','Hard',29,75,5,25.96,-80.24,'Humid coastal conditions; a useful comparison with desert hard courts.'],
 ['mc','Monte-Carlo Masters','Roquebrune-Cap-Martin, France','Apr','Clay',18,70,30,43.75,7.44,'Coastal clay: compare with elevated Madrid.'],
 ['madrid','Madrid Open','Madrid, Spain','Apr / May','Clay',27,35,655,40.37,-3.68,'ATP identifies altitude around 655 m as a factor in faster ball flight.'],
 ['rome','Italian Open','Rome, Italy','May','Clay',25,55,30,41.93,12.45,'Lower-elevation clay helps illustrate the contrast with Madrid.'],
 ['queens','Queen’s Club','London, UK','Jun','Grass',21,60,20,51.49,-0.21,'Grass and mild temperatures make a different outdoor scenario.'],
 ['halle','Halle Open','Halle, Germany','Jun','Grass',24,60,100,52.06,8.35,'Compare with the London grass scenarios.']
].map(([id,name,city,season,surface,temp,rh,alt,lat,lon,context])=>({id,name,city,season,surface,temp,rh,alt,lat,lon,context,venue:surface==='Clay'?'clay':'outdoor',sourceUrl:tournamentSources.calendar}));

// Four distinct landmarks in calendar order. Replaces the regular pin in each host city.
// Coordinates and scenario details come from the existing sourced tournament records.
export const grandSlams=[
 {id:'ao',cityPreset:3,code:'AO',colour:'#1E8FD5'},
 {id:'rg',cityPreset:2,code:'RG',colour:'#C23B22'},
 {id:'wim',cityPreset:0,code:'W',colour:'#046A38'},
 {id:'uso',cityPreset:4,code:'US',colour:'#3C638E'}
].map(marker=>({...tournaments.find(t=>t.id===marker.id),...marker}));
