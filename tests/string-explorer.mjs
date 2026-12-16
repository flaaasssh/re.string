import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {matchesVariant,materialOrder,shortlist} from '../modules/strings/recommend.js';
const models=JSON.parse(readFileSync(new URL('../data/strings/models.json',import.meta.url)));
const photos=JSON.parse(readFileSync(new URL('../data/strings/packet-photos.json',import.meta.url)));
assert.equal(new Set(models.map(m=>m.id)).size,models.length);
for(const [id,p] of Object.entries(photos)){
 assert(models.some(m=>m.id===id),id);assert.equal(new URL(p.imageUrl).protocol,'https:');assert.equal(new URL(p.sourceUrl).protocol,'https:');assert.equal(p.format,'individual-set');assert.match(p.observedAt,/^\d{4}-\d{2}-\d{2}$/);
}
const yonex=models.find(m=>m.id==='yonex-polytour-pro');
assert.equal(matchesVariant(yonex,'Grey','1.15'),false);
assert.equal(matchesVariant(yonex,'Grey','1.25'),true);
assert.equal(matchesVariant(yonex,'Yellow','1.25'),true);
assert(!materialOrder({goal:'spin',level:'new'}).includes('Polyester'));
assert(!materialOrder({goal:'control',level:'advanced',feel:'firm'}).includes('Polyester'));
assert.equal(materialOrder({goal:'spin',level:'advanced'})[0],'Polyester');
const rec=shortlist(models,{goal:'comfort',level:'club',colour:'Natural',gauge:'1.3'},photos);
assert(rec.models.every(m=>matchesVariant(m,'Natural','1.3')));
assert.equal(shortlist(models,{goal:'comfort',colour:'Definitely-not-a-colour'},photos).models.length,0);
assert(shortlist(models,{goal:'control',level:'competitive'},photos).models.length>0);
console.log('Passed catalogue integrity and recommendation checks:',models.length,'models;',Object.keys(photos).length,'photo references');
