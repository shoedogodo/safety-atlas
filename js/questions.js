const questionById = new Map(QUESTIONS.map(q => [q.id,q]));

function mapAddress() {
  return state.selected || (state.question && state.question !== 'index' ? 'question/'+state.question : null);
}

function openQuestions(id='index') {
  resetFilters();
  state.selected = null;
  state.previous = [];
  state.question = id;
  if (view !== 'Map') go('Map');
  renderVisit(false,true);
}

function questionRow(q) {
  const row = btn('',()=>openQuestions(q.id),'question-row');
  const field = fieldById.get(q.field);
  applyColor(row,field);
  row.append(node('span','q-field',field.short),node('span','q-title',q.title));
  return row;
}

function relatedQuestions(panel,item) {
  const matches = QUESTIONS.filter(q=>q.field===item.id || q.connections.some(([id])=>id===item.id));
  if (matches.length) section(panel,'Related questions').append(...matches.map(questionRow));
}

function renderQuestions(moveFocus) {
  const q = questionById.get(state.question);
  const panel = node('div','panel questions');
  const controls = node('div','q-controls');
  if (q) controls.append(btn('← All questions',()=>openQuestions(),'q-back'));
  else controls.append(node('span','eyebrow','Research map'));
  controls.append(btn('Close ×',()=>{
    showOverview();
    $('questions').focus({preventScroll:true});
  },'q-back'));
  const heading = node('h2','',q ? q.title : 'Open questions');
  panel.append(controls);
  if (q) {
    applyColor(panel,fieldById.get(q.field));
    panel.append(node('span','q-field',fieldById.get(q.field).name),heading,
      node('p','detail-body',q.stakes));
    const group = section(panel,'People and teams to know');
    const list = node('div','related-list');
    for (const [id,reason] of q.connections) {
      const item = byId.get(id);
      const affiliation = item.orgId ? byId.get(item.orgId).name+' · ' : '';
      list.append(relatedCard(item,affiliation+reason));
    }
    group.append(list);
    section(panel,'What the sources show').append(node('p','q-note',q.evidence));
    addSources(panel,q.sources);
    section(panel,'What remains unclear').append(node('p','q-note',q.gap));
    const stories = bulletin.stories.filter(s=>s.question===q.id);
    if (stories.length) {
      const updates = section(panel,'From the brief');
      for (const story of stories) updates.append(detailLink(story.title+' ↗',story.url,'q-story'));
    }
  } else {
    panel.append(heading,node('p','q-note','Explore why each question matters and who works on it.'),
      ...QUESTIONS.map(questionRow));
  }
  details.replaceChildren(panel);
  details.scrollTop=0;
  heading.tabIndex=-1;
  if (moveFocus) heading.focus({preventScroll:true});
}

$('questions').onclick=()=>openQuestions();
