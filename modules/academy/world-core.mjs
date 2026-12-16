import {airDensity,densityDifference} from './climate-core.mjs';
import {reference} from './climate-data.mjs';
export const WEATHER_SOURCE='https://open-meteo.com/';
export const validPoint=(p)=>!!p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180;
export function weatherUrl(point){
 if(!validPoint(point))throw Error('Choose a location first.');
 const params=new URLSearchParams({latitude:point.lat.toFixed(4),longitude:point.lon.toFixed(4),current:'temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation',timezone:'GMT',temperature_unit:'celsius',wind_speed_unit:'kmh',precipitation_unit:'mm'});
 return 'https://api.open-meteo.com/v1/forecast?'+params;
}
export function geocodeUrl(query){
 const name=String(query).trim();if(name.length<2||name.length>100)throw Error('Enter a city or place name (2–100 characters).');
 return 'https://geocoding-api.open-meteo.com/v1/search?'+new URLSearchParams({name,count:'8',language:'en',format:'json'});
}
export function parsePlaces(data){
 if(!data||data.error)throw Error('Place search unavailable.');
 return (Array.isArray(data.results)?data.results:[]).map(x=>({name:[x.name,x.admin1,x.country].filter((v,i,a)=>typeof v==='string'&&a.indexOf(v)===i).join(', ').slice(0,150),lat:x.latitude,lon:x.longitude})).filter(p=>p.name&&validPoint(p));
}
export function parseWeather(data){
 const c=data?.current;const units=data?.current_units;
 if(data?.error||!c||!units||units.temperature_2m!=='°C'||units.relative_humidity_2m!=='%'||units.wind_speed_10m!=='km/h'||units.precipitation!=='mm')throw Error('Weather response is missing expected measurements.');
 const {temperature_2m:temp,relative_humidity_2m:rh,wind_speed_10m:wind,precipitation:precip,time}=c;
 const alt=data.elevation;
 const stamp=typeof time==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d)?$/.test(time)?new Date(time+'Z'):null;
 if(!stamp||!Number.isFinite(stamp.getTime())||!Number.isFinite(wind)||wind<0||!Number.isFinite(precip)||precip<0||airDensity({temp,rh,alt})===null)throw Error('Weather values are missing or outside the Explorer’s supported ranges. Use manual conditions.');
 return {temp,rh,alt,wind,precip,observedAt:stamp.toISOString()};
}
export function tournamentConditions(t){return {...reference,temp:t.temp,rh:t.rh,alt:t.alt,venue:t.venue};}
export function compareTournaments(a,b){
 const x=tournamentConditions(a),y=tournamentConditions(b);
 return {temperature:y.temp-x.temp,humidity:y.rh-x.rh,elevation:y.alt-x.alt,densityA:densityDifference(x),densityB:densityDifference(y),densityChange:100*(airDensity(y)/airDensity(x)-1)};
}
export const projectPoint=({lat,lon})=>({x:(lon+180)/360*100,y:(85-lat)/145*100});
export const mapPoint=(x,y)=>({lat:Math.round((85-y*145)*100)/100,lon:Math.round((x*360-180)*100)/100});
