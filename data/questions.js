// Editorial questions. Names indicate related work unless explicitly credited as authors.
// Each row in "connections" points to an existing sourced profile.
const QUESTIONS = [
  {
    id: 'research-judgment', field: 'eval',
    title: 'Can AI choose a good experiment, or just finish one?',
    stakes: 'A lab deciding how much research to delegate needs to know whether an agent can abandon a bad idea. Completing a long task with a clear success test is only part of that decision.',
    evidence: 'METR measures how reliably agents finish tasks of different lengths, using expert completion time as the yardstick. Its software benchmark gives the agent a task to begin with.',
    gap: 'Do agents that score well also choose informative experiments when several plausible directions compete for the same budget?',
    connections: [
      ['metr','Measures task duration and success rates'],
      ['beth','Independent capability evaluations'],
      ['epoch','Tracks progress across benchmarks']
    ],
    sources: [SELECTED_WORK.metr, source('Epoch AI · Benchmark data','https://epoch.ai/benchmarks')]
  },
  {
    id: 'reasoning', field: 'align',
    title: 'When can we trust a model’s explanation?',
    stakes: 'A reviewer might approve a decision because the explanation sounds careful. An omitted influence could change that judgment entirely.',
    evidence: 'Anthropic varied hints in evaluation questions and checked whether models acknowledged them. A hint could change the answer without appearing in the explanation.',
    gap: 'How often do omissions change a reviewer’s decision in ordinary work, where nobody planted a hint and the true influences are harder to identify?',
    connections: [
      ['anthropic','Studies whether reasoning reflects the influences on an answer'],
      ['sam','Cognitive oversight and model internals'],
      ['micah','Deception and scalable oversight']
    ],
    sources: [source('Anthropic · Reasoning models don’t always say what they think','https://www.anthropic.com/research/reasoning-models-dont-say-think')]
  },
  {
    id: 'internal-signals', field: 'interp',
    title: 'Can an internal signal predict a failure before it happens?',
    stakes: 'If a reliable warning appeared before the answer, a system could pause for human review. A convincing explanation after the fact offers much less protection.',
    evidence: 'In a poetry example, Anthropic traced candidate rhymes before the model wrote the end of a line. Transluce offers tools for inspecting internal features.',
    gap: 'Would the same signal predict a specific mistake on unfamiliar prompts, at a false-alarm rate low enough for someone to act on it?',
    connections: [
      ['olah','Mechanistic interpretability at Anthropic'],
      ['transluce','Tools for observing model internals'],
      ['jacob','Research on understanding model behavior'],
      ['neel','Mechanistic interpretability at Google DeepMind']
    ],
    sources: [SELECTED_WORK.anthropic, SELECTED_WORK.transluce]
  },
  {
    id: 'oversight', field: 'control',
    title: 'Can a weaker reviewer supervise a stronger model?',
    stakes: 'The more capable a system becomes, the harder it may be for a human or a smaller model to judge its work. Expert review time is scarce.',
    evidence: 'The AI Control paper compares oversight strategies in a coding setting with a limited review budget. Its conclusions depend on the work being checked and the assumptions about the models.',
    gap: 'Does the benefit persist when a single decision is spread across many steps and the reviewer sees only a small part of the history?',
    connections: [
      ['redwood','Research program on AI control'],
      ['buck','Coauthor of AI Control'],
      ['ryan','Coauthor of AI Control'],
      ['apollo','Related work on covert model behavior']
    ],
    sources: [source('Greenblatt et al. · AI Control','https://arxiv.org/abs/2312.06942'),SELECTED_WORK.redwood]
  },
  {
    id: 'thresholds', field: 'policy',
    title: 'What evidence should change a release decision?',
    stakes: 'Two labs can see the same evaluation and reach different decisions. A public threshold is useful only if outsiders can tell what happens when evidence is incomplete.',
    evidence: 'Google DeepMind describes capability thresholds in its Frontier Safety Framework. SaferAI tracks how developers publicly describe risk management. Public commitments alone cannot establish what happened in a particular review.',
    gap: 'Which records would let an independent reviewer reconstruct why a release went ahead, especially when test results disagree?',
    connections: [
      ['deepmind','Publishes a frontier safety framework'],
      ['safer','Compares public risk management practices'],
      ['helen','Frontier evaluations and public policy'],
      ['govai','Research on AI governance']
    ],
    sources: [SELECTED_WORK.deepmind, SELECTED_WORK.safer]
  },
  {
    id: 'blind-spots', field: 'product',
    title: 'Where do strong average scores hide brittle behavior?',
    stakes: 'A system can look excellent on average while failing repeatedly for a small group of users. That gap can determine whether it belongs in a product.',
    evidence: 'In a controlled study of computer Go, researchers found weaknesses in a system that could play at superhuman strength. The result concerns a game with clear rules and measurable outcomes.',
    gap: 'For open-ended assistants, which recurring failures can be measured consistently across versions, languages and user groups?',
    connections: [
      ['far','Research on robustness and evaluation'],
      ['adam','Coauthor of the Go study'],
      ['stuart','Coauthor of the Go study'],
      ['aivf','Practical testing and assurance']
    ],
    sources: [source('Wang et al. · Adversarial Policies Beat Superhuman Go AIs','https://arxiv.org/abs/2211.00241'),source('AI Verify · Assurance pilot',byIdForSource('aivf'))]
  },
  {
    id: 'assurance', field: 'secure',
    title: 'When should two independent safety tests agree?',
    stakes: 'Before relying on a safety assessment, a reviewer needs to know how much the result depends on the evaluator’s choices.',
    evidence: 'Inspect provides shared tooling for running evaluations. Shanghai AI Lab’s OpenCompass documents rules for evaluating models. A common tool can still leave room for different scoring decisions.',
    gap: 'If two independent teams evaluate the same release, how much disagreement comes from the tasks, how much from the scoring, and how much from ordinary variation?',
    connections: [
      ['aisi','Maintains the Inspect evaluation framework'],
      ['shanghai','OpenCompass evaluation rules'],
      ['fangcun','External model assessments']
    ],
    sources: [SELECTED_WORK.aisi,source('OpenCompass · Evaluation rules',byIdForSource('shanghai'))]
  },
  {
    id: 'accountability', field: 'society',
    title: 'Whose experience is missing from a safety evaluation?',
    stakes: 'A person affected by an automated decision may never use the product. A survey of users alone can miss the people who bear its costs.',
    evidence: 'The Ada Lovelace Institute studies public participation in technology governance. AI Now examines how power is distributed across institutions that develop and deploy AI.',
    gap: 'When affected communities identify a harm, what evidence shows that their input changed the deployment decision or produced a remedy?',
    connections: [
      ['adanow','Public participation and governance'],
      ['ainow','Institutional power and accountability'],
      ['iasr','Synthesis of evidence on societal risks']
    ],
    sources: [source('Ada Lovelace Institute · Approach',byIdForSource('adanow')),source('AI Now · Research agenda',byIdForSource('ainow'))]
  }
];

function byIdForSource(id) {
  return ENTRIES.find(entry => entry.id === id).sources[0].url;
}
