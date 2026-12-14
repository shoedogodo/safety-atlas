const $ = id => document.getElementById(id);
const palette = ['#bcacff','#80e8bf','#ffd08e','#8ab9ff','#ffa3b9','#f3df87','#b0dd8e','#eeaced','#81dee8'];
const fields = FIELDS.map((field,index) => ({...field, color:palette[index], type:'field'}));
const hubLabels = {
  interp:['Interpretability'],
  align:['Alignment','& oversight'],
  eval:['Evaluations','& risk'],
  control:['Control &','monitoring'],
  secure:['Security','& misuse'],
  policy:['Governance','& policy'],
  product:['Robustness','& product','safety'],
  society:['Societal','harms'],
  training:['Training &','fellowships'],
};
const mapNames = new Map([
  ['redwood','Redwood'],['cais','CAIS'],['qingzhi','Qingzhi AI Hub'],['iasr','Int’l Safety Report']
]);
const fieldById = new Map(fields.map(field => [field.id, field]));
const items = [...fields, ...ENTRIES];
const byId = new Map(items.map(item => [item.id,item]));
const connectionCounts = new Map(items.map(item => {
  if (item.type === 'field') return [item.id,ENTRIES.filter(entry => entry.areas.includes(item.id)).length];
  const direct = new Set(RELATIONS.flatMap(link => {
    if (link.from === item.id) return [link.to];
    if (link.to === item.id) return [link.from];
    return [];
  }));
  return [item.id,item.areas.length + direct.size];
}));
const sizeBands = {field:[169,210],org:[60,100],person:[24,37]};
const scoreBands = new Map(Object.keys(sizeBands).map(type => {
  const scores = items.filter(item => item.type === type).map(item => connectionCounts.get(item.id));
  return [type,[Math.min(...scores),Math.max(...scores)]];
}));

function bubbleDiameter(item) {
  const [small,big] = sizeBands[item.type];
  const [least,most] = scoreBands.get(item.type);
  const fraction = (connectionCounts.get(item.id) - least) / Math.max(1,most - least);
  return Math.round(Math.sqrt(small ** 2 + fraction * (big ** 2 - small ** 2)));
}

function sizeLabel(item) {
  const count = connectionCounts.get(item.id);
  if (item.type === 'field') return count + (count === 1 ? ' entry tagged with this area' : ' entries tagged with this area');
  return count + (count === 1 ? ' map connection' : ' map connections');
}

const world = $('world');
const map = $('map');
const details = $('details');
const canvas = $('connections');
const ctx = canvas.getContext('2d');
const worldWidth = 2220;
const worldHeight = 1680;
const center = {x:worldWidth/2,y:worldHeight/2};
const coreDiameter = 246;
const wide = matchMedia('(min-width:781px)');
const state = {question:null,field:'all',selected:null,previous:[]};
const depthLabels = ['Fields','Fields + organizations','Fields + organizations + people'];
const layerSaveKey = 'ai-safety-map.layers';
const layers = loadLayers();

function loadLayers() {
  const saved = {depth:1,links:false};
  try {
    const values = JSON.parse(localStorage.getItem(layerSaveKey));
    if (Number.isInteger(values?.depth) && values.depth >= 0 && values.depth <= 2) saved.depth = values.depth;
    else if (values?.person === true) saved.depth = 2;
    else if (values?.org === false) saved.depth = 0;
    if (typeof values?.links === 'boolean') saved.links = values.links;
  } catch { /* A downloaded file can be opened with storage disabled. */ }
  return saved;
}
function saveLayers() {
  try { localStorage.setItem(layerSaveKey,JSON.stringify(layers)); }
  catch { /* The layer settings still work for the current session. */ }
}
function renderLayers() {
  const slider = $('layerDepth');
  slider.value = layers.depth;
  slider.setAttribute('aria-valuetext',depthLabels[layers.depth]);
  for (const button of $('layerMenu').querySelectorAll('[data-depth]')) {
    button.setAttribute('aria-pressed',String(Number(button.dataset.depth) === layers.depth));
  }
}
function changeDepth(depth) {
  layers.depth = Math.max(0,Math.min(2,depth));
  renderLayers();
  saveLayers();
  refresh();
}
const LOCATION_GROUPS = [
  {id:'asia',name:'Asia',codes:['CN','IN','JP','SG','KR']},
  {id:'north-america',name:'North America',codes:['CA','US']},
  {id:'europe',name:'Europe',codes:['BE','FR','DE','IE','CH','GB']},
  {id:'oceania',name:'Oceania',codes:['AU']},
  {id:'international',name:'International / remote',codes:['INT']},
];
const selectedCountries = new Set();
const countryChecks = new Map();
const regionChecks = new Map();
let worldCheck;

function locationOption(name,flag) {
  const row = node('label','location-option');
  const input = node('input');
  input.type = 'checkbox';
  row.append(input);
  if (flag) {
    const icon = node('span','flag',flag);
    icon.setAttribute('aria-hidden','true');
    row.append(icon);
  }
  row.append(node('span','',name));
  return {row,input};
}

function buildLocationFilters() {
  const options = $('locationOptions');
  const worldOption = locationOption('World','🌐');
  worldCheck = worldOption.input;
  worldCheck.addEventListener('change',() => {
    selectedCountries.clear();
    refresh();
  });
  options.append(worldOption.row);

  for (const group of LOCATION_GROUPS) {
    const section = node('div','location-group');
    const header = node('div','location-group-head');
    const {row,input} = locationOption(group.name,group.codes.length === 1 ? COUNTRIES[group.codes[0]].flag : undefined);
    regionChecks.set(group.id,input);
    input.addEventListener('change',() => {
      for (const code of group.codes) {
        if (input.checked) selectedCountries.add(code);
        else selectedCountries.delete(code);
      }
      refresh();
    });
    header.append(row);
    section.append(header);
    if (group.codes.length > 1) {
      const list = node('div','location-countries');
      list.id = 'countries-' + group.id;
      list.hidden = true;
      const toggle = action('','location-disclosure');
      toggle.setAttribute('aria-label','Show countries in ' + group.name);
      toggle.setAttribute('aria-expanded','false');
      toggle.setAttribute('aria-controls',list.id);
      toggle.addEventListener('click',() => {
        list.hidden = !list.hidden;
        toggle.setAttribute('aria-expanded',String(!list.hidden));
        toggle.setAttribute('aria-label',(list.hidden ? 'Show' : 'Hide') + ' countries in ' + group.name);
      });
      header.append(toggle);
      for (const code of group.codes) {
        const country = COUNTRIES[code];
        const option = locationOption(country.name,country.flag);
        countryChecks.set(code,option.input);
        option.input.addEventListener('change',() => {
          if (option.input.checked) selectedCountries.add(code);
          else selectedCountries.delete(code);
          refresh();
        });
        list.append(option.row);
      }
      section.append(list);
    }
    options.append(section);
  }
}

function renderLocations() {
  worldCheck.checked = selectedCountries.size === 0;
  $('locationButton').textContent = worldCheck.checked ? 'Locations' : 'Locations · ' + selectedCountries.size;
  for (const [code,input] of countryChecks) input.checked = selectedCountries.has(code);
  for (const group of LOCATION_GROUPS) {
    const input = regionChecks.get(group.id);
    const selected = group.codes.filter(code => selectedCountries.has(code)).length;
    input.checked = selected === group.codes.length;
    input.indeterminate = selected > 0 && !input.checked;
  }
}

function countryNames(item) {
  return item.countries?.map(code => COUNTRIES[code].name).join(' / ') || '';
}

const camera = {x:0,y:0,scale:1,fitted:true};
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let cameraFrame = 0;
let cameraGoal = null;
const points = new Map();
const areaBoxes = new Map();
let matching = new Set();
let rankedMatches = [];
let press;
let ignoreClick = false;
const relationNames = {affiliation:'Current affiliation', secondary:'Additional affiliation', collaboration:'Collaboration', mentorship:'Mentorship', previous:'Former affiliation'};

function node(tag, className = '', value = '') {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value) element.textContent = value;
  return element;
}
function action(label, className, data, value) {
  const element = node('button',className,label);
  element.type = 'button';
  if (data) element.dataset[data] = value;
  return element;
}
function applyColor(element, field) {
  if (!field) return;
  element.style.setProperty('--field',field.color);
}
function mark(type) {
  const element = node('span','mark ' + type);
  element.setAttribute('aria-hidden','true');
  return element;
}
function typeLabel(item) {
  if (item.type === 'field') return item.id === 'training' ? 'Field guide' : 'Research area';
  return item.type === 'person' ? 'Person' : item.subtype;
}
function tagsFor(item) {
  return item.type === 'field' ? [item.id] : item.areas;
}
function entryImage(item) {
  const asset = MAP_IMAGES[item.id];
  if (!asset) return null;
  const frame = node('span','node-image' + (item.type === 'org' ? ' logo-chip' : ''));
  if (asset.dark) frame.style.setProperty('--logo-bg','#141b2c');
  const img = node('img','avatar-img');
  img.src = asset.data;
  img.alt = '';
  img.decoding = 'async';
  frame.append(img);
  return frame;
}

function entryMark(item) {
  const art = entryImage(item);
  if (!art) return mark(item.type);
  const frame = node('span','entry-art');
  frame.setAttribute('aria-hidden','true');
  frame.append(art);
  return frame;
}

function relatedCard(item, descriptor) {
  const card = action('','related','open',item.id);
  applyColor(card,fieldById.get(tagsFor(item)[0]));
  const content = node('span','related-copy');
  const name = node('strong','',item.name);
  const sub = node('small','',descriptor);
  content.append(name,sub);
  const arrow = node('span','arrow','›');
  arrow.setAttribute('aria-hidden','true');
  card.append(entryMark(item),content,arrow);
  return card;
}
function displayDescriptor(item) {
  if (item.type === 'field') return item.question;
  if (item.type === 'person') return byId.get(item.orgId).name + ' · ' + item.role;
  return OFFICE_FOOTPRINTS[item.id] ? item.subtype + ' · ' + item.countries.length + ' mapped locations' : item.subtype + ' · ' + (item.location || countryNames(item) || item.region);
}
function section(panel,title) {
  const element = node('section','section');
  element.append(node('h3','',title));
  panel.append(element);
  return element;
}
function addSources(panel, list) {
  const area = section(panel,'Sources');
  const group = node('ul','sources');
  for (const reference of list) {
    const li = node('li');
    const a = node('a','',reference.title + ' ↗');
    a.href = reference.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    li.append(a);
    group.append(li);
  }
  area.append(group);
}

function labelLines(label, limit) {
  if (label.length <= limit || !label.includes(' ')) return [label];
  const words = label.split(' ');
  const parts = [];
  let line = '';
  for (const word of words) {
    if (line && (line + ' ' + word).length > limit) {
      parts.push(line);
      line = word;
    } else line = line ? line + ' ' + word : word;
  }
  parts.push(line);
  if (parts.length === 2) {
    const split = words.slice(0,-1).map((word,i) => [words.slice(0,i + 1).join(' '),words.slice(i + 1).join(' ')]);
    return split.reduce((best,option) => Math.max(...option.map(s => s.length)) < Math.max(...best.map(s => s.length)) ? option : best,parts);
  }
  return parts;
}

function textLines(element, lines) {
  for (const line of lines) element.append(node('span','',line));
}

function positionButton(button, x, y) {
  button.style.left = x + 'px';
  button.style.top = y + 'px';
  $('mapItems').append(button);
}

function leafMetrics(lines,diameter,portrait) {
  const font = portrait ? '630 15px' : '690 20px';
  ctx.font = font + ' system-ui, sans-serif';
  const width = Math.max(...lines.map(line => ctx.measureText(line).width));
  const padding = portrait ? 13 : 17;
  const radius = diameter/2;
  return {
    radius,
    halfWidth:Math.max(radius,width/2)+padding,
    above:radius+padding,
    below:radius+padding+6+lines.length*(portrait ? 18 : 23),
  };
}

function leafBounds(x,y,metrics) {
  return {left:x-metrics.halfWidth,right:x+metrics.halfWidth,top:y-metrics.above,bottom:y+metrics.below};
}

function fits(bounds, taken) {
  return bounds.left >= 14 && bounds.right <= worldWidth-14 && bounds.top >= 13 && bounds.bottom <= worldHeight-12 &&
    taken.every(box => bounds.left >= box.right || bounds.right <= box.left || bounds.top >= box.bottom || bounds.bottom <= box.top);
}

function placeOrganization(hub,item,metrics,taken,index) {
  const step = Math.PI*2 / hub.members.length;
  const angle = hub.angle + (index+(hub.offset || .47))*step;
  const radius = hub.radius + 110;
  const roomForTeam = ENTRIES.filter(person => person.orgId === item.id).length >= 4 ? 168 : 0;
  const core = {...center,radius:coreDiameter/2};
  const visibleHubs = [...areaBoxes.values()];
  const earlierOrgs = [...points.values()];
  const obstacles = [...visibleHubs,...earlierOrgs,core].filter(point => point !== hub);
  function crossingCost(x,y) {
    const spot = {x,y,radius:metrics.radius};
    const crossesBubble = obstacles.some(obstacle => !segmentClears(hub,spot,obstacle,4));
    const crossesSpoke = visibleHubs.some(field => !segmentClears(center,field,spot,5));
    const crossesLink = earlierOrgs.some(org => !segmentClears(org.hub,org,spot,5));
    return (crossesBubble ? 105 : 0) + (crossesSpoke ? 92 : 0) + (crossesLink ? 85 : 0);
  }
  let best;
  for (let shift = -8; shift <= 8; shift++) {
    const direction = angle + shift*step/32;
    for (let distance = radius-(roomForTeam ? 51 : 25); distance <= radius+91; distance += 9) {
      const x = hub.x + Math.cos(direction)*distance;
      const y = hub.y + Math.sin(direction)*distance;
      const bounds = leafBounds(x,y,metrics);
      if (!fits(bounds,taken)) continue;
      const edge = Math.min(x,y,worldWidth-x,worldHeight-y);
      const proximity = Math.abs(distance-radius) + Math.abs(shift)*4 + Math.max(0,roomForTeam-edge)*1.5;
      if (best && proximity >= best.cost) continue;
      const cost = crossingCost(x,y) + proximity;
      if (!best || cost < best.cost) best = {x,y,bounds,cost};
    }
  }
  if (best) return best;

  // Keep the slot's direction when a larger cluster needs more room.
  const targetX = hub.x + Math.cos(angle)*radius;
  const targetY = hub.y + Math.sin(angle)*radius;
  for (let y = 30; y < worldHeight-30; y += 17) {
    for (let x = 30; x < worldWidth-30; x += 17) {
      const range = Math.hypot(x-targetX,y-targetY);
      if (best && range >= best.cost) continue;
      const bounds = leafBounds(x,y,metrics);
      if (!fits(bounds,taken)) continue;
      const cost = range + crossingCost(x,y);
      if (!best || cost < best.cost) best = {x,y,bounds,cost};
    }
  }
  return best;
}

function segmentClears(start, end, obstacle, padding) {
  const dx = end.x-start.x;
  const dy = end.y-start.y;
  const lengthSquared = dx*dx + dy*dy;
  const offsetX = obstacle.x-start.x;
  const offsetY = obstacle.y-start.y;
  const t = Math.min(1,Math.max(0,(offsetX*dx + offsetY*dy)/lengthSquared));
  return Math.hypot(offsetX-t*dx,offsetY-t*dy) >= obstacle.radius+padding;
}

function placePerson(hub,parent,metrics,taken) {
  const obstacles = [...areaBoxes.values(),...points.values(),{...center,radius:coreDiameter/2}]
    .filter(point => point !== parent);
  const existingLinks = [...points.values()].filter(point => point.orgId);
  const origin = Math.atan2(parent.y-hub.y,parent.x-hub.x);
  const minRadius = Math.ceil(parent.radius+metrics.radius+17);
  let best;
  for (let radius = minRadius; radius <= worldWidth; radius += 6) {
    if (best && radius > best.cost) break;
    for (let step = 0; step < 64; step++) {
      const angle = origin + step*Math.PI/32;
      const x = parent.x + radius*Math.cos(angle);
      const y = parent.y + radius*Math.sin(angle);
      const cost = radius + (1-Math.cos(angle-origin))*10;
      if (best && cost >= best.cost) continue;
      const bounds = leafBounds(x,y,metrics);
      const point = {x,y,radius:metrics.radius};
      if (!fits(bounds,taken) || obstacles.some(obstacle => !segmentClears(parent,point,obstacle,8))) continue;
      if (existingLinks.some(person => !segmentClears(points.get(person.orgId),person,point,5))) continue;
      best = {x,y,bounds,cost};
    }
  }
  return best;
}

function buildLeaf(item,field,hub,reserved,index) {
  const name = mapNames.get(item.id) || item.label || item.name;
  const label = labelLines(name,18);
  const parent = points.get(item.orgId);
  const diameter = bubbleDiameter(item);
  const metrics = leafMetrics(label,diameter,item.type === 'person');
  const {x,y,bounds} = (parent && placePerson(hub,parent,metrics,reserved)) || placeOrganization(hub,item,metrics,reserved,index);
  reserved.push(bounds);
  const button = action('','map-node ' + item.type,'open',item.id);
  button.setAttribute('aria-label',item.name + ', ' + displayDescriptor(item));
  button.title = item.name + ' · ' + sizeLabel(item) + ' · ' + displayDescriptor(item);
  applyColor(button,field);
  button.style.setProperty('--diameter',diameter + 'px');
  const orb = node('span','orb');
  const words = name.split(/\s+/);
  const initials = words.length > 1 ? words[0][0] + words[1][0] : name.slice(0,2).toUpperCase();
  orb.append(entryImage(item) || node('span','orb-initials',initials));
  const caption = node('span','node-title');
  textLines(caption,label);
  button.append(orb,caption);
  positionButton(button,x,y);
  points.set(item.id,{x,y,bounds,button,radius:metrics.radius,orgId:item.orgId,hub:{x:hub.x,y:hub.y}});
}

const FIELD_LAYOUT = [
  ['secure',-147],['control',-115],['interp',-83],['align',-51],['eval',-19],['product',19],
  ['policy',67],['society',108],['training',164],
];
const fieldOrbit = {x:713,y:551};
const MAP_SECTORS = [
  {name:'Technical research',x:center.x+120,y:center.y-223,width:240,start:-171,end:33,outer:1.44,fill:'#4d81c337'},
  {name:'Governance & society',x:center.x+12,y:center.y+341,width:262,start:46,end:133,outer:1.45,fill:'#956cb23a'},
];
const sectorLabels = [];
const sectorCanvas = $('groupZones');

function buildSectors(reserved) {
  sectorCanvas.width = worldWidth;
  sectorCanvas.height = worldHeight;
  const guide = sectorCanvas.getContext('2d');
  for (const sector of MAP_SECTORS) {
    if (guide) {
      const start = sector.start*Math.PI/180;
      const end = sector.end*Math.PI/180;
      guide.beginPath();
      guide.ellipse(center.x,center.y,fieldOrbit.x*sector.outer,fieldOrbit.y*sector.outer,0,start,end);
      guide.ellipse(center.x,center.y,fieldOrbit.x*.44,fieldOrbit.y*.44,0,end,start,true);
      guide.closePath();
      guide.fillStyle = sector.fill;
      guide.fill();
    }

    const label = node('div','sector-label',sector.name);
    label.style.left = sector.x+'px';
    label.style.top = sector.y+'px';
    label.setAttribute('aria-hidden','true');
    world.append(label);
    sectorLabels.push(label);
    reserved.push({left:sector.x-sector.width/2,right:sector.x+sector.width/2,top:sector.y-25,bottom:sector.y+25});
  }
}


function buildMap() {
  const core = action('','map-node core','home','atlas');
  core.setAttribute('aria-label','Reset to the AI Safety Map overview');
  core.style.setProperty('--diameter',coreDiameter + 'px');
  const title = node('span','orb');
  const lineGroup = node('span');
  textLines(lineGroup,['AI','Safety']);
  title.append(lineGroup);
  core.append(title);
  positionButton(core,center.x,center.y);

  const coreClearance = coreDiameter/2 + 21;
  const reserved = [{left:center.x-coreClearance,right:center.x+coreClearance,top:center.y-coreClearance,bottom:center.y+coreClearance}];
  buildSectors(reserved);
  for (const [fieldId,degrees] of FIELD_LAYOUT) {
    const field = fieldById.get(fieldId);
    const angle = degrees * Math.PI / 180;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const x = center.x + fieldOrbit.x*dx;
    const y = center.y + fieldOrbit.y*dy;
    const button = action('','map-node hub','filter',field.id);
    button.title = field.name + ' · ' + sizeLabel(field) + ' · ' + field.question;
    const diameter = bubbleDiameter(field);
    button.style.setProperty('--diameter',diameter + 'px');
    button.setAttribute('aria-label',field.name);
    const orb = node('span','orb');
    const hubTitle = node('span');
    textLines(hubTitle,hubLabels[field.id]);
    orb.append(hubTitle);
    button.append(orb);
    applyColor(button,field);
    positionButton(button,x,y);
    const clearance = diameter/2 + 14;
    reserved.push({left:x-clearance,right:x+clearance,top:y-clearance,bottom:y+clearance});
    areaBoxes.set(field.id,{x,y,angle,offset:['eval','product'].includes(field.id) ? .67 : .47,button,color:field.color,radius:diameter/2, members:ENTRIES.filter(item => item.type === 'org' && item.areas[0] === field.id)});
  }

  // Give organizations space around their field hubs before placing their people.
  const clusters = [...areaBoxes.entries()];
  const organizations = [];
  for (let index = 0; index < Math.max(...clusters.map(([,hub]) => hub.members.length)); index++) {
    for (const [fieldId,hub] of clusters) {
      const item = hub.members[index];
      if (!item) continue;
      buildLeaf(item,fieldById.get(fieldId),hub,reserved,index);
      organizations.push({fieldId,hub,people:ENTRIES.filter(person => person.orgId === item.id)});
    }
  }
  organizations.sort((a,b) => b.people.length-a.people.length);
  for (const {fieldId,hub,people} of organizations) {
    const roster = people.length >= 4 ? [...people].sort((a,b) => b.name.length-a.name.length) : people;
    for (const person of roster) buildLeaf(person,fieldById.get(fieldId),hub,reserved);
  }
  world.style.width = worldWidth + 'px';
  world.style.height = worldHeight + 'px';
  canvas.width = worldWidth * 2;
  canvas.height = worldHeight * 2;
  canvas.style.width = worldWidth + 'px';
  canvas.style.height = worldHeight + 'px';
}

function normalize(value) {
  return value.normalize('NFKD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase().trim();
}
function searchScore(item, words) {
  if (!words.length) return 1;
  const name = normalize([item.name,item.label,item.aliases].filter(Boolean).join(' '));
  const affiliation = item.orgId ? byId.get(item.orgId) : undefined;
  const content = normalize([
    ...tagsFor(item).map(id => fieldById.get(id).name),
    item.detail,item.role,item.subtype,item.region,item.location,countryNames(item),affiliation?.name,affiliation?.aliases,item.examples,
    item.id === 'interp' ? 'mech interp mechinterp mechanistic interpretation' : '',
    item.areas?.includes('interp') ? 'mech interp mechinterp mechanistic interpretation' : '',
  ].filter(Boolean).join(' '));
  let score = 0;
  for (const word of words) {
    if (name.includes(word)) score += 5;
    else if (content.includes(word)) score += 1;
    else return 0;
  }
  return score;
}
function countryMatches(item) {
  return !selectedCountries.size || Boolean(item.countries?.some(code => selectedCountries.has(code)));
}
function baseHits() {
  const words = normalize($('search').value).split(/\s+/).filter(Boolean);
  return items.flatMap(item => {
    if (!countryMatches(item)) return [];
    const score = searchScore(item,words);
    return score ? [{item,score}] : [];
  }).sort((a,b) => b.score - a.score);
}
function refresh() {
  const hits = baseHits();
  rankedMatches = hits.filter(hit => state.field === 'all' || tagsFor(hit.item).includes(state.field)).map(hit => hit.item);
  matching = new Set(rankedMatches.map(item => item.id));

  $('fitMap').textContent = organizationId(byId.get(state.selected)) ? 'Fit team' : state.field === 'all' ? 'Fit' : 'Fit branch';
  $('searchKey').hidden = Boolean($('search').value);
  $('mapEmpty').hidden = matching.size > 0;
  renderLocations();
  refreshMap();
}
function refreshMap() {
  const adjacent = new Set();
  const selectedItem = byId.get(state.selected);
  const searching = Boolean($('search').value.trim());
  const visiblePoints = new Set(rankedMatches.filter(item => {
    if (item.type === 'org') return searching || layers.depth >= 1 || item.areas[0] === state.field;
    return item.type === 'person' && (searching || layers.depth === 2);
  }).map(item => item.id));

  const orgId = organizationId(selectedItem);
  const unfiltered = !selectedCountries.size && !searching;
  if (orgId && (matching.has(state.selected) || unfiltered)) {
    visiblePoints.add(state.selected);
    adjacent.add(orgId);
    for (const person of ENTRIES) {
      if (person.orgId === orgId) adjacent.add(person.id);
    }
    if (layers.links) {
      for (const relation of RELATIONS) {
        if (relation.from === state.selected) adjacent.add(relation.to);
        if (relation.to === state.selected) adjacent.add(relation.from);
      }
    }
    for (const id of adjacent) visiblePoints.add(id);
  }

  const focusIds = new Set();
  if (state.question && state.question !== 'index' && !searching && !selectedCountries.size) {
    for (const [id] of questionById.get(state.question).connections) {
      visiblePoints.add(id);
      focusIds.add(id);
      focusIds.add(organizationId(byId.get(id)));
    }
  }
  // A visible person always keeps their current organization on the map.
  for (const id of visiblePoints) {
    const affiliation = byId.get(id).orgId;
    if (affiliation) visiblePoints.add(affiliation);
  }
  sectorCanvas.classList.toggle('quiet',Boolean(state.selected));
  for (const label of sectorLabels) label.hidden = Boolean(state.selected);
  const areaCount = rankedMatches.filter(item => item.type === 'field').length;
  const visiblePeople = [...visiblePoints].filter(id => byId.get(id).type === 'person').length;
  const visibleOrgs = visiblePoints.size - visiblePeople;
  const labels = [
    areaCount && areaCount + (areaCount === 1 ? ' area' : ' areas'),
    visibleOrgs && visibleOrgs + (visibleOrgs === 1 ? ' organization' : ' organizations'),
    visiblePeople && visiblePeople + (visiblePeople === 1 ? ' person' : ' people'),
  ].filter(Boolean);
  $('resultCount').textContent = labels.join(' · ') || 'No visible matches';
  for (const [id,position] of points) {
    const visible = visiblePoints.has(id);
    position.button.classList.toggle('q-match',focusIds.has(id));
    position.button.classList.toggle('q-muted',focusIds.size>0 && !focusIds.has(id));
    const context = visible && !matching.has(id);
    position.button.classList.toggle('context',context);
    position.button.classList.toggle('faded',!visible);
    position.button.classList.toggle('dim',Boolean(selectedItem && selectedItem.type !== 'field' && id !== state.selected && !adjacent.has(id)));
    position.button.classList.toggle('connected',adjacent.has(id));
    position.button.setAttribute('aria-pressed',String(state.selected === id));
    position.button.tabIndex = visible ? 0 : -1;
  }
  for (const [id,hub] of areaBoxes) {
    const shown = hub.members.some(item => visiblePoints.has(item.id));
    const active = state.field === id || state.selected === id;
    hub.button.classList.toggle('muted',!shown && !matching.has(id) && !active);
    hub.button.setAttribute('aria-pressed',String(active));
  }
  drawLinks(visiblePoints);
}

function curve(a,b,color,opacity,width,dash = [],bend = .11) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const midX = (a.x + b.x)/2;
  const midY = (a.y + b.y)/2;
  ctx.strokeStyle = color;
  ctx.globalAlpha = opacity;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(a.x,a.y);
  ctx.quadraticCurveTo(midX + dy*bend,midY - dx*bend,b.x,b.y);
  ctx.stroke();
}

let paintedLinks = null;
let linkFrame = 0;

function paintLinks(links) {
  ctx.setTransform(2,0,0,2,0,0);
  ctx.clearRect(0,0,worldWidth,worldHeight);
  for (const edge of links.values()) {
    if (edge.opacity <= .001) continue;
    curve(edge.a,edge.b,edge.color,edge.opacity,edge.width,edge.dash,edge.bend);
  }
  ctx.globalAlpha = 1;
  paintedLinks = links;
}

function fadeLinks(target) {
  if (linkFrame) {
    cancelAnimationFrame(linkFrame);
    linkFrame = 0;
  }
  const previous = paintedLinks;
  if (!previous || reducedMotion.matches) {
    paintLinks(target);
    return;
  }
  const keys = new Set([...target.keys(),...previous.keys()]);
  const transitions = [...keys].map(key => {
    const from = previous.get(key);
    const to = target.get(key);
    return {key,edge:to || from,start:from?.opacity || 0,end:to?.opacity || 0};
  });
  if (transitions.every(link => Math.abs(link.start-link.end) < .002)) {
    paintLinks(target);
    return;
  }
  const began = performance.now();
  function frame(now) {
    const progress = Math.max(0,Math.min(1,(now-began)/230));
    if (progress === 1) {
      linkFrame = 0;
      paintLinks(target);
      return;
    }
    const eased = progress*(2-progress);
    const blended = new Map(transitions.map(({key,edge,start,end}) =>
      [key,{...edge,opacity:start+(end-start)*eased}]
    ));
    paintLinks(blended);
    linkFrame = requestAnimationFrame(frame);
  }
  linkFrame = requestAnimationFrame(frame);
}

function drawLinks(visiblePoints) {
  const target = new Map();
  const link = (key,a,b,color,opacity,width,dash = [],bend = .11) =>
    target.set(key,{a,b,color,opacity,width,dash,bend});
  const item = byId.get(state.selected);
  const activeField = state.field === 'all' ? undefined : areaBoxes.get(state.field);
  for (const [id,hub] of areaBoxes) {
    const active = hub === activeField || item?.id === id || hub.members.some(member => member.id === item?.id || member.id === item?.orgId);
    const relevant = active || matching.has(id) || hub.members.some(member => visiblePoints.has(member.id));
    link('root:'+id,center,hub,hub.color,active ? .78 : relevant ? .42 : .1,active ? 2.4 : 1.65,[],0);
    for (const member of hub.members) {
      if (!visiblePoints.has(member.id)) continue;
      const leaf = points.get(member.id);
      const selected = item?.id === member.id || item?.orgId === member.id;
      link('field:'+id+':'+member.id,hub,leaf,hub.color,selected ? .86 : item?.type === 'field' ? .58 : item ? .21 : .42,selected ? 2.45 : 1.45,[],0);
      if (layers.links && activeField && activeField !== hub && matching.has(member.id)) link('tag:'+state.field+':'+member.id,activeField,leaf,activeField.color,.56,1.45,[4,5]);
    }
  }
  for (const [index,relation] of RELATIONS.entries()) {
    const active = relation.from === state.selected || relation.to === state.selected;
    const bothVisible = visiblePoints.has(relation.from) && visiblePoints.has(relation.to);
    const current = relation.type === 'affiliation';
    const extra = layers.links && (active || (matching.has(relation.from) && matching.has(relation.to)));
    if (!bothVisible || (!current && !extra)) continue;
    const org = byId.get(relation.to);
    const color = current ? fieldById.get(org.areas[0]).color : '#f4ba89';
    link('relation:'+index,points.get(relation.to),points.get(relation.from),color,active ? .96 : current && item?.type !== 'field' && item ? .29 : .64,active ? 2.7 : 1.6,current ? [] : [6,6],current ? 0 : .11);
  }
  fadeLinks(target);
}

function renderDetails(moveFocus = false) {
  const item = byId.get(state.selected);
  details.hidden = !item && !state.question;
  details.classList.toggle('exploring',!!state.question);
  if (state.question) return renderQuestions(moveFocus);
  if (!item) {
    details.replaceChildren();
    return;
  }
  const panel = node('div','panel');
  const top = node('div','panel-top');
  const controls = node('div','panel-actions');
  const close = action(state.previous.length > 1 || state.previous.at(-1)?.question ? '← Back' : 'Close','tool-button','detail','close');
  controls.append(close);
  top.append(controls);
  panel.append(top);
  buildDetail(panel,item);
  details.replaceChildren(panel);
  details.scrollTop = 0;
  if (moveFocus) {
    const heading = panel.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
  }
}
function detailLink(text,url,className) {
  const link = node('a',className,text);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function addSelectedWork(panel,item) {
  const work = SELECTED_WORK[item.id];
  if (!work) return;
  const block = section(panel,'Selected work');
  const link = detailLink('',work.url,'work-card');
  link.append(
    node('span','work-type',work.type),
    node('strong','work-title',work.title + ' ↗'),
    node('span','work-note',work.note),
  );
  block.append(link);
}

function addLocations(panel,item) {
  if (!item.countries?.length) return;
  const office = OFFICE_FOOTPRINTS[item.id];
  const tags = node('div','country-tags');
  for (const code of item.countries) {
    const country = COUNTRIES[code];
    const chip = node('span','country-chip');
    const flag = node('span','flag',country.flag);
    flag.setAttribute('aria-hidden','true');
    chip.append(flag,node('span','',country.name));
    tags.append(chip);
  }

  if (office) {
    const group = node('details','location-card');
    group.append(node('summary','','Offices and teams · '+item.countries.length),tags);
    group.append(node('p','scope','Country tags reflect documented offices or teams.'));
    const sources = node('div','office-sources');
    for (const reference of office.sources) sources.append(detailLink(reference.title + ' ↗',reference.url,''));
    group.append(sources);
    panel.append(group);
  } else {
    section(panel,item.type === 'person' ? 'Affiliation locations' : 'Mapped locations').append(tags);
  }
}

function buildDetail(panel,item) {
  const mainField = fieldById.get(tagsFor(item)[0]);
  applyColor(panel,mainField);
  const type = node('p','detail-type');
  type.append(mark(item.type),node('span','',typeLabel(item)));
  const heading = node('div','detail-head');
  if (MAP_IMAGES[item.id]) heading.append(entryMark(item));
  const copy = node('div','detail-heading-copy');
  copy.append(type,node('h2','',item.name));
  heading.append(copy);
  panel.append(heading);
  if (item.type === 'field') panel.append(node('p','detail-meta',item.question));
  else if (item.type === 'person') panel.append(node('p','detail-meta',item.role));
  else if (item.location) panel.append(node('p','detail-meta',item.location));
  panel.append(node('p','detail-body',item.detail));
  relatedQuestions(panel,item);
  attachLinks(panel,item);
  addSelectedWork(panel,item);
  addLocations(panel,item);
  if (item.type !== 'field') {
    const area = section(panel,'Focus areas');
    const pills = node('div','pills');
    for (const id of item.areas) {
      const field = fieldById.get(id);
      const pill = action(field.name,'pill','filter',id);
      applyColor(pill,field);
      pills.append(pill);
    }
    area.append(pills);
  } else section(panel,'Example topics').append(node('p','scope',item.examples));

  const currentOrg = item.orgId && byId.get(item.orgId);
  if (currentOrg) section(panel,'Current affiliation').append(relatedCard(currentOrg,item.role));
  if (item.type === 'org') {
    const people = ENTRIES.filter(person => person.orgId === item.id);
    if (people.length) {
      const list = node('div','related-list');
      for (const person of people) list.append(relatedCard(person,person.role));
      section(panel,'People at ' + (item.label || item.name)).append(list);
    }
  }
  if (item.type === 'field') {
    for (const [type,heading] of [['org','Organizations & programs'], ['person','People']]) {
      const tagged = ENTRIES.filter(entry => entry.type === type && entry.areas.includes(item.id));
      if (!tagged.length) continue;
      const list = node('div','related-list');
      tagged.sort((a,b) => a.areas.indexOf(item.id) - b.areas.indexOf(item.id));
      for (const entry of tagged) list.append(relatedCard(entry,displayDescriptor(entry)));
      section(panel,heading).append(list);
    }
  }
  const links = RELATIONS.filter(r => r.type !== 'affiliation' && [r.from,r.to].includes(item.id));
  if (links.length) {
    const list = node('div','related-list');
    for (const relation of links) {
      const target = byId.get(relation.from === item.id ? relation.to : relation.from);
      list.append(relatedCard(target,relationNames[relation.type] + ' · ' + relation.title));
    }
    section(panel,'Other relationships').append(list);
  }
  const asset = MAP_IMAGES[item.id];
  const credit = asset ? [{title:item.type === 'person' ? 'Portrait source' : 'Logo source',url:asset.source}] : [];
  const sources = [...new Map([...credit,...item.sources,...links.map(link => link.source)].map(reference => [reference.url,reference])).values()];
  panel.append(node('p','map-measure',sizeLabel(item)));
  addSources(panel,sources);
}

function resetFilters() {
  state.field = 'all';
  $('search').value = '';
  selectedCountries.clear();
}
function updateHash(id) {
  if (location.hash.slice(1) === (id || '')) return;
  try { history.replaceState(null,'',id ? '#' + id : location.href.split('#')[0]); }
  catch { /* The map also works when URL changes are restricted by an embed. */ }
}
let lastTrigger;
function captureVisit() {
  return {question:state.question,selected:state.selected,field:state.field,query:$('search').value,countries:[...selectedCountries]};
}
function renderVisit(animate,moveFocus = false) {
  updateHash(mapAddress());
  refresh();
  renderDetails(moveFocus);
  fit(animate);
}
function restoreVisit(visit,animate = true) {
  state.question = visit.question;
  state.selected = visit.selected;
  state.field = visit.field;
  $('search').value = visit.query;
  selectedCountries.clear();
  for (const code of visit.countries) selectedCountries.add(code);
  renderVisit(animate);
  const previousDot = points.get(state.selected) || areaBoxes.get(state.selected);
  const target = previousDot?.button;
  (target || lastTrigger)?.focus({preventScroll:true});
}
function select(id,{animate = true,focus = true} = {}) {
  const item = byId.get(id);
  if (!item || id === state.selected) return;
  const ancestor = state.previous.findIndex(visit => visit.selected === id);
  if (ancestor !== -1) {
    const visit = state.previous[ancestor];
    state.previous.length = ancestor;
    restoreVisit(visit,animate);
    return;
  }

  // Back follows the affiliation hierarchy the visitor actually opened.
  const company = item.orgId ? byId.get(item.orgId) : item;
  const primaryField = company.areas?.[0];
  const ancestors = new Set(item.type === 'field' ? [] : [primaryField,...(item.orgId ? [item.orgId] : [])]);
  const trail = [...state.previous,captureVisit()];
  state.previous = trail.filter(visit => !visit.selected || ancestors.has(visit.selected));
  state.field = item.type === 'field' ? id : state.previous.some(visit => visit.selected === primaryField) ? primaryField : 'all';
  if (item.type !== 'field' && !matching.has(id)) {
    $('search').value = '';
    selectedCountries.clear();
  }
  state.question = null;
  state.selected = id;
  renderVisit(animate,focus);
}
function closeDetail() {
  const parent = state.previous.pop();
  if (parent) restoreVisit(parent);
  else showOverview();
}
function showOverview() {
  state.question = null;
  state.field = 'all';
  state.selected = null;
  state.previous = [];
  renderVisit(true);
}
function activateEntry(id) {
  if (state.selected === id) closeDetail();
  else select(id);
}
function useFilter(id) {
  if (id === 'all') showOverview();
  else activateEntry(id);
}
function organizationId(item) {
  return item?.type === 'org' ? item.id : item?.orgId;
}
function fit(animate = false) {
  if (!map.clientWidth || !map.clientHeight) return;
  const selected = byId.get(state.selected);
  const orgId = organizationId(selected);
  const hub = areaBoxes.get(state.field);
  if (orgId) {
    const team = ENTRIES.filter(person => person.orgId === orgId).map(person => points.get(person.id).bounds);
    fitBounds([points.get(orgId).bounds,...team],wide.matches ? 135 : 65,2.1,animate);
  } else if (hub) {
    const allowance = hub.radius+18;
    const bounds = hub.members.filter(member => matching.has(member.id)).map(member => points.get(member.id).bounds);
    bounds.push({left:hub.x-allowance,top:hub.y-allowance,right:hub.x+allowance,bottom:hub.y+allowance});
    fitBounds(bounds,wide.matches ? 94 : 45,1.56,animate);
  } else {
    fitBounds([{left:0,top:0,right:worldWidth,bottom:worldHeight}],12,1.18,animate);
  }
}

function fitBounds(bounds,margin,maxScale,animate) {
  const left = Math.min(...bounds.map(box => box.left));
  const top = Math.min(...bounds.map(box => box.top));
  const right = Math.max(...bounds.map(box => box.right));
  const bottom = Math.max(...bounds.map(box => box.bottom));
  const viewport = cameraViewport();
  const width = viewport.right-viewport.left;
  const height = viewport.bottom-viewport.top;
  const pad = Math.min(margin,width*.25,height*.25);
  const scale = Math.min((width-pad)/(right-left),(height-pad)/(bottom-top),maxScale);
  moveCamera({
    scale,x:(viewport.left+viewport.right-(left+right)*scale)/2,
    y:(viewport.top+viewport.bottom-(top+bottom)*scale)/2,
    fitted:true,
  },animate ? 445 : 0);
}

function cameraViewport() {
  const origin = map.getBoundingClientRect();
  const top = $('mapHeading').getBoundingClientRect().bottom-origin.top+12;
  const toolbarTop = $('toolbar').getBoundingClientRect().top-origin.top-8;
  const pane = details.hidden ? null : details.getBoundingClientRect();
  const right = pane && wide.matches ? pane.left-origin.left-8 : map.clientWidth;
  const bottom = pane && !wide.matches ? Math.min(toolbarTop,pane.top-origin.top-8) : toolbarTop;
  return {left:0,top:Math.min(top,map.clientHeight*.24),right:Math.max(right,map.clientWidth*.5),bottom:Math.max(bottom,top+70)};
}

function stopCamera() {
  if (cameraFrame) cancelAnimationFrame(cameraFrame);
  cameraFrame = 0;
  cameraGoal = null;
}
function moveCamera(target,duration) {
  stopCamera();
  const from = {...camera};
  const moving = Math.abs(from.x-target.x) + Math.abs(from.y-target.y) > .35 || Math.abs(from.scale-target.scale) > .001;
  if (!duration || !moving || reducedMotion.matches) {
    Object.assign(camera,target);
    paintCamera();
    return;
  }
  cameraGoal = target;
  camera.fitted = target.fitted;
  const began = performance.now();
  function step(now) {
    const progress = Math.max(0,Math.min(1,(now-began)/duration));
    if (progress === 1) {
      stopCamera();
      Object.assign(camera,target);
    } else {
      const t = progress*progress*(3-2*progress);
      const scale = from.scale*Math.pow(target.scale/from.scale,t);
      const fraction = target.scale === from.scale ? t : (scale-from.scale)/(target.scale-from.scale);
      camera.scale = scale;
      camera.x = from.x + (target.x-from.x)*fraction;
      camera.y = from.y + (target.y-from.y)*fraction;
      cameraFrame = requestAnimationFrame(step);
    }
    paintCamera();
  }
  cameraFrame = requestAnimationFrame(step);
}

function paintCamera() {
  world.style.transform = 'translate(' + camera.x + 'px,' + camera.y + 'px) scale(' + camera.scale + ')';
  world.style.visibility = 'visible';
  paintOverview();
}
function paintOverview() {
  const button = $('overview');
  button.hidden = !state.selected && state.field === 'all' && camera.fitted && !cameraFrame;
  if (button.hidden) return;
  const inset = $('miniMap');
  const mini = inset.getContext('2d');
  mini.clearRect(0,0,inset.width,inset.height);
  const scale = Math.min((inset.width-16)/worldWidth,(inset.height-16)/worldHeight);
  const offsetX = (inset.width-worldWidth*scale)/2;
  const offsetY = (inset.height-worldHeight*scale)/2;
  const dot = (point,radius,color) => {
    mini.fillStyle = color;
    mini.beginPath();
    mini.arc(offsetX+point.x*scale,offsetY+point.y*scale,radius,0,Math.PI*2);
    mini.fill();
  };

  dot(center,8,'#bfd2fa');
  for (const [id,hub] of areaBoxes) {
    dot(hub,id === state.field ? 9 : 6,hub.color);
    const focusedOrg = organizationId(byId.get(state.selected));
    for (const member of hub.members) dot(points.get(member.id),member.id === focusedOrg ? 6 : 2.8,hub.color);
  }
  const left = Math.max(0,-camera.x/camera.scale);
  const top = Math.max(0,-camera.y/camera.scale);
  const right = Math.min(worldWidth,(map.clientWidth-camera.x)/camera.scale);
  const bottom = Math.min(worldHeight,(map.clientHeight-camera.y)/camera.scale);
  if (right <= left || bottom <= top) return;
  mini.fillStyle = '#e5efff1c';
  mini.strokeStyle = '#e5efff';
  mini.lineWidth = 2;
  const viewport = [offsetX+left*scale,offsetY+top*scale,(right-left)*scale,(bottom-top)*scale];
  mini.fillRect(...viewport);
  mini.strokeRect(...viewport);
}
function zoom(factor,x = map.clientWidth/2,y = map.clientHeight/2,duration = 220) {
  const from = cameraGoal && !cameraGoal.fitted ? cameraGoal : camera;
  const viewport = cameraViewport();
  const min = Math.min((viewport.right-viewport.left-12)/worldWidth,(viewport.bottom-viewport.top-12)/worldHeight);
  const scale = Math.max(min,Math.min(2.55,from.scale*factor));
  const ratio = scale/from.scale;
  moveCamera({scale,x:x-(x-from.x)*ratio,y:y-(y-from.y)*ratio,fitted:false},duration);
}
document.addEventListener('click',event => {
  const button = event.target.closest('button');
  for (const menu of [$('layerMenu'),$('locationMenu')]) {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  }
  if (!button) return;
  if (ignoreClick && map.contains(button) && !button.dataset.zoom) return;
  if (button.dataset.depth) changeDepth(Number(button.dataset.depth));
  if (button.dataset.open) {
    if (!details.contains(button)) lastTrigger = button;
    activateEntry(button.dataset.open);
  }
  if (button.dataset.filter) {
    if (!details.contains(button)) lastTrigger = button;
    useFilter(button.dataset.filter);
  }
  if (button.dataset.home) {
    resetFilters();
    showOverview();
  }
  if (button.dataset.detail === 'close') closeDetail();
  if (button.dataset.zoom === 'fit') fit(true);
  if (button.dataset.zoom === 'in') zoom(1.27);
  if (button.dataset.zoom === 'out') zoom(1/1.27);
});
$('overview').addEventListener('click',showOverview);
renderLayers();
$('layerLinks').checked = layers.links;
$('layerDepth').addEventListener('input',event => changeDepth(Number(event.target.value)));
$('layerDepth').addEventListener('wheel',event => {
  if (!event.deltaY) return;
  event.preventDefault();
  changeDepth(layers.depth + (event.deltaY > 0 ? 1 : -1));
},{passive:false});
$('layerLinks').addEventListener('change',event => {
  layers.links = event.target.checked;
  saveLayers();
  refresh();
});
$('search').addEventListener('input',refresh);
$('search').addEventListener('keydown',event => {
  if (event.key === 'Enter' && rankedMatches.length) select(rankedMatches[0].id);
});
document.addEventListener('keydown',event => {
  if(!$('desk').hidden){if(event.key==='/'&&event.target.tagName!=='INPUT'){event.preventDefault();showFilters(true)}return}
  if (event.key === '/' && !event.metaKey && !event.ctrlKey && !['INPUT','SELECT','TEXTAREA'].includes(event.target.tagName)) {
    event.preventDefault();
    $('search').focus();
  }
  if (event.key === 'Escape' && $('locationMenu').open) $('locationMenu').open = false;
  else if (event.key === 'Escape' && $('layerMenu').open) $('layerMenu').open = false;
  else if (event.key === 'Escape' && state.question) {
    if (state.question==='index') showOverview();
    else openQuestions();
  }
  else if (event.key === 'Escape' && state.selected) closeDetail();
  else if (event.key === 'Escape' && state.field !== 'all') showOverview();
});

map.addEventListener('wheel',event => {
  event.preventDefault();
  const box = map.getBoundingClientRect();
  const step = event.deltaMode === 1 ? event.deltaY * 14 : event.deltaY;
  zoom(Math.exp(-Math.max(-130,Math.min(130,step)) * .0026),event.clientX - box.left,event.clientY - box.top,145);
},{passive:false});
map.addEventListener('pointerdown',event => {
  if (event.button !== 0 || !event.isPrimary || event.target.closest('.zoom,.overview')) return;
  ignoreClick = false;
  press = {id:event.pointerId,x:event.clientX,y:event.clientY,cameraX:camera.x,cameraY:camera.y};
});
map.addEventListener('pointermove',event => {
  if (press?.id !== event.pointerId) return;
  const dx = event.clientX - press.x;
  const dy = event.clientY - press.y;
  if (!ignoreClick && Math.hypot(dx,dy) < 7) return;
  if (!ignoreClick) {
    map.setPointerCapture(event.pointerId);
    stopCamera();
    press.cameraX = camera.x;
    press.cameraY = camera.y;
  }
  ignoreClick = true;
  map.classList.add('dragging');
  camera.x = press.cameraX + dx;
  camera.y = press.cameraY + dy;
  camera.fitted = false;
  paintCamera();
});
function endPress(event) {
  if (press?.id !== event.pointerId) return;
  press = undefined;
  map.classList.remove('dragging');
  if (ignoreClick) setTimeout(() => { ignoreClick = false; },0);
}
map.addEventListener('pointerup',endPress);
map.addEventListener('pointercancel',endPress);
map.addEventListener('lostpointercapture',endPress);

buildLocationFilters();
buildMap();
refresh();
const hash = location.hash.slice(1);

renderDetails();
fit();
new ResizeObserver(() => { if (camera.fitted) fit(); }).observe(map);
