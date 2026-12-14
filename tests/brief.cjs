const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {bulletin, QUESTIONS, FIELDS, ENTRIES} = vm.runInNewContext(
  ['directory','brief','questions'].map(name => fs.readFileSync('data/'+name+'.js','utf8')).join('\n')+
  '\n;({bulletin,QUESTIONS,FIELDS,ENTRIES})');
const ids = new Set();
for(const q of QUESTIONS){
  assert.ok(!ids.has(q.id) && FIELDS.some(f=>f.id===q.field),q.id);
  ids.add(q.id);
  assert.ok(q.connections.length && q.sources.length);
  for(const [id] of q.connections) assert.ok(ENTRIES.some(x=>x.id===id),id);
  for(const ref of q.sources) assert.equal(new URL(ref.url).protocol,'https:');
}
console.log(ids.size,'questions validated');
const seen = new Set();
function date(value) {
  assert.equal(new Date(value).toISOString().slice(0,10),value);
  return value;
}
let latest = date(bulletin.checked);
for (const s of bulletin.stories) {
  assert.ok(date(s.date)<=latest,s.title);
  latest = s.date;
  if(s.question) assert.ok(ids.has(s.question),s.question);
  assert.ok(ENTRIES.some(x=>x.id===s.org),s.org);
  assert.ok(FIELDS.some(x=>x.id===s.field),s.field);
  assert.ok(s.title.trim() && s.note.trim());
  assert.equal(new URL(s.url).protocol,'https:');
  assert.ok(!seen.has(s.url),s.url);
  seen.add(s.url);
}
console.log(seen.size,'updates validated');
