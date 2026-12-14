const scene=document.querySelector('.scene'),desk=$('desk'),nav=document.querySelector('#mast nav');
const reads=[...bulletin.stories,...Object.entries(SELECTED_WORK).filter(([id])=>byId.has(id)).map(([org,w])=>({...w,org,field:tagsFor(byId.get(org))[0]}))];
let view='',data={pins:[],read:[]},volatile=false;
const key='safetyAtlas.v1';
try{const prev=JSON.parse(localStorage.getItem(key));if(Array.isArray(prev?.pins)&&Array.isArray(prev.read)) data=prev;localStorage.setItem(key,JSON.stringify(data))}catch{volatile=true}
const has=(k,id)=>data[k].includes(id);
function toggle(k,id){
 data[k]=has(k,id)?data[k].filter(v=>v!==id):[id,...data[k]];
 try{localStorage.setItem(key,JSON.stringify(data))}catch{volatile=true}
}
function btn(label,fn,c=''){const b=action(label,c);b.onclick=fn;return b}
function pin(id,c='bookmark'){
 const b=btn('',()=>{toggle('pins',id);sync();draw()},c);
 function sync(){let yes=has('pins',id);b.textContent=yes?'✓ Saved':'+ Save';b.classList.toggle('on',yes);b.setAttribute('aria-pressed',yes)}
 sync();return b
}
function attachLinks(panel,item){
 const linked=reads.filter(r=>r.org===item.id||r.field===item.id);
 panel.append(pin(item.id,'pin'));
 if(linked.length)panel.append(btn('Reading list ('+linked.length+')',()=>filterTo(item.type==='field'?item.id:'','All reading',item.type==='field'?'':item.name),'pin'))
}
function openMap(id){state.question=null;go('Map');resetFilters();state.selected=null;state.previous=[];select(id,{animate:false});fit()}
for(const v of ['Brief','Map']){
 const b=btn(v==='Brief'?'Daily brief':v,()=>go(v));
 b.dataset.page=v;
 nav.append(b);
}
function options(el,values){el.replaceChildren(...values.map(([v,t])=>new Option(t,v)))}
options($('topic'),[['','All fields'],...fields.map(f=>[f.id,f.name])]);
const fmt=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
$('kicker').textContent='Checked  /  '+fmt(bulletin.checked);
options($('kind'),['Updates','Saved','Unread','Read','Selected work','All reading'].map(k=>[k,k]));

function go(v){
 view=v;
 scene.hidden=v!=='Map';
 desk.hidden=v==='Map';
 for(const b of nav.children)b.setAttribute('aria-current',b.dataset.page===v);
 if(v==='Map'){
   updateHash(mapAddress());
   renderDetails();
   if(camera.fitted)fit();
   return;
 }
 updateHash(null);
 draw();
}

function showFilters(open){
 $('tools').hidden=!open;
 $('filterToggle').setAttribute('aria-expanded',open);
 if(open)$('find').focus();
}
function filterTo(topic='',kind='Updates',query=''){
 $('find').value=query;
 $('topic').value=topic;
 $('kind').value=kind;
 go('Brief');
 showFilters(!!topic||kind!=='Updates'||!!query);
 desk.scrollTop=0;
}
$('filterToggle').onclick=()=>{
 if($('tools').hidden)showFilters(true);
 else filterTo();
};
$('clear').onclick=()=>filterTo();

function card(x){
 const profile=!!x.id,entity=profile?x:byId.get(x.org),id=x.id||x.url;
 const a=node('article'),bar=node('div','rowbar'),foot=node('div','footbar');
 const owner=btn('',()=>openMap(entity.id));owner.append(entryMark(entity),profile?typeLabel(entity):entity.name);bar.append(owner);
 if(!profile)bar.append(node('span','',x.date?fmt(x.date):x.type));
 const f=fieldById.get(profile?tagsFor(x)[0]:x.field);
 const topic=btn(f.short,()=>openMap(f.id),'topic');topic.style.setProperty('--tone',f.color);
 bar.append(topic,pin(id));
 const title=node('h2');title.append(profile?x.name:detailLink(x.title,x.url,''));
 a.append(bar,title);
 if(profile){
 a.append(node('p','',displayDescriptor(x)),node('p','why',x.detail));
 foot.append(btn('Explore on map →',()=>openMap(id),'done'));
 if(x.sources?.length)foot.append(detailLink('Source ↗',x.sources[0].url,''))
 }else{
 a.append(node('p','',x.note));if(x.why)a.append(node('p','why',x.why));
 const done=has('read',id);
 foot.append(detailLink('Read original ↗',id,''),btn(done?'✓ Read':'○ Mark read',()=>{toggle('read',id);draw()},done?'done':''))
 }
 const question=questionById.get(x.question);
 if(question){
   const link=btn('',()=>openQuestions(question.id),'brief-question');
   link.append(node('span','','On the map'),node('strong','',question.title),node('span','','→'));
   a.append(link);
 }
 a.append(foot);return a
}
function draw(){
 if(view==='Map'||!view)return;
 const list=$('list'),side=$('side'),k=$('kind').value,t=$('topic').value,q=normalize($('find').value).split(/\s+/);
 const pool=k!=='Saved'?reads:data.pins.map(id=>byId.get(id)||reads.find(r=>r.url===id)).filter(Boolean);
 const hits=pool.filter(x=>{
 const tags=x.id?tagsFor(x):[x.field];
 if(t&&!tags.includes(t))return false;
 const hay=normalize([x.name,x.title,x.note,x.why,x.detail,x.id?displayDescriptor(x):byId.get(x.org)?.name,x.id?countryNames(x):'',...tags.map(i=>fieldById.get(i).name)].join(' '));
 if(!q.every(w=>hay.includes(w)))return false;
 return ({Unread:!!x.url&&!has('read',x.url),Read:!!x.url&&has('read',x.url),Updates:!!x.date,'Selected work':!x.date})[k]??true
 });
 list.replaceChildren(...hits.map(card));
 if(!hits.length){
   const empty=node('article');
   empty.append(node('h2','',k==='Saved'&&!pool.length?'Nothing saved yet':'No matches'),
     btn('Back to all updates',()=>filterTo(),'done'));
   list.append(empty);
 }
 const more=node('details');more.append(node('summary','','Reading data'),node('p','','Progress lives in this browser. Export before moving to another device or file.'));
 const input=node('input');input.type='file';input.accept='.json';input.hidden=true;
 input.onchange=async()=>{try{const d=JSON.parse(await input.files[0].text());for(const k of ['pins','read'])if(!Array.isArray(d[k])||!d[k].every(v=>typeof v==='string'))throw Error();for(const k of ['pins','read'])data[k]=[...new Set([...data[k],...d[k]])];try{localStorage.setItem(key,JSON.stringify(data))}catch{volatile=true}draw()}catch{alert('Choose an exported Safety Atlas JSON file.')}};
 more.append(btn('Export',()=>{const a=node('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='safety-atlas.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)},'pin'),btn('Import',()=>input.click(),'pin'),input);
 side.replaceChildren(more);if(volatile)side.prepend(node('p','','Storage unavailable. Export before closing.'));

}
for(const id of ['find','kind','topic'])$(id).oninput=draw;
const initialQuestion=hash.startsWith('question/') && hash.slice(9);
if(questionById.has(initialQuestion)) openQuestions(initialQuestion);
else if(byId.has(hash)) openMap(hash);
else {
 state.question=wide.matches?'index':null;
 go('Brief');
}
