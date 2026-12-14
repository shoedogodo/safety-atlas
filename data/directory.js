const source = (title, url) => ({title, url});

const FIELDS = [
  {id:'interp', name:'Interpretability', short:'Interpretability', color:'#5349ad', tint:'#efedfc', question:'What is the model doing internally?', detail:'Mechanistic interpretability traces features, circuits, or computations inside a model. Applied interpretability asks whether those findings help diagnose, predict, or change behavior.', examples:'Feature discovery · circuit tracing · activation interventions', sources:[source('Anthropic · Interpretability research','https://www.anthropic.com/research/team/interpretability'),source('Goodfire · Research','https://www.goodfire.com/research')]},
  {id:'align', name:'Alignment & oversight', short:'Alignment & oversight', color:'#226854', tint:'#e7f3eb', question:'How do we teach and check behavior?', detail:'Alignment develops training and feedback methods for intended behavior. Scalable oversight studies how to supervise outputs when humans cannot easily judge quality or verify a result on their own.', examples:'Constitutional training · AI-assisted oversight · debate', sources:[source('Anthropic · Alignment research','https://www.anthropic.com/research/team/alignment'),source('OpenAI · Safety & alignment','https://openai.com/safety-alignment/')]},
  {id:'eval', name:'Evaluations & risk', short:'Evaluations & risk', color:'#8d501f', tint:'#fbefe1', question:'What can this system do, and where does it fail?', detail:'Evaluations measure capabilities and failure modes using defined tasks, access conditions, and scoring. Risk assessment asks what those results imply for real deployments and tracks uncertainty.', examples:'Capability benchmarks · dangerous-capability evaluations · risk modeling', sources:[source('METR · Task-completion time horizons','https://metr.org/time-horizons/'),source('UK AISI · Research agenda','https://www.aisi.gov.uk/research-agenda')]},
  {id:'control', name:'Control & monitoring', short:'Control & monitoring', color:'#225c90', tint:'#e8f0f9', question:'Can we limit harm if a model misbehaves?', detail:'Control designs and tests deployment protocols that can constrain potentially misaligned systems. Monitoring looks for concerning actions or signals, and control evaluates the safety and usefulness of the overall setup.', examples:'Action monitoring · sandboxing · escalation to a human', sources:[source('Redwood Research · AI Control','https://www.redwoodresearch.org/research/ai-control'),source('AI Safety Atlas · Control evaluations','https://ai-safety-atlas.com/chapters/v1/evaluations/control-evaluations/')]},
  {id:'secure', name:'Security & misuse', short:'Security & misuse', color:'#903b58', tint:'#f8e9ef', question:'How can we prevent misuse and protect systems?', detail:'This area covers preventing harmful use of AI and protecting the systems themselves. It includes defensive security, controls on access to sensitive assets, and institutional safeguards around high-risk capabilities.', examples:'Defensive security · model-weight protection · misuse prevention', sources:[source('Google DeepMind · Frontier safety','https://deepmind.google/frontier-safety/'),source('Anthropic · Responsible Scaling Policy','https://www.anthropic.com/responsible-scaling-policy')]},
  {id:'policy', name:'Governance & policy', short:'Governance & policy', color:'#795824', tint:'#f5efdc', question:'Who sets and enforces safety rules?', detail:'Governance studies how institutions set incentives, standards, and rules for AI development and deployment. It spans company policies, government regulation, and international coordination.', examples:'Deployment thresholds · standards · international coordination', sources:[source('GovAI · Research','https://www.governance.ai/research'),source('European Commission · General-Purpose AI Code of Practice','https://digital-strategy.ec.europa.eu/en/policies/contents-code-gpai')]},
  {id:'product', name:'Robustness & product safety', short:'Robustness & product safety', color:'#356955', tint:'#e7f1e9', question:'Does AI behave reliably in real use?', detail:'This area tests and improves reliability under distribution shifts, adversarial inputs, and varied user contexts. Product safety also includes practical safeguards, guardrails, and pre-launch testing.', examples:'Input and output safeguards · robustness tests · red teaming', sources:[source('NIST · AI Risk Management Framework','https://www.nist.gov/itl/ai-risk-management-framework'),source('Meta · Llama protections','https://ai.meta.com/llama/purple-llama')]},
  {id:'society', name:'Societal harms & accountability', short:'Societal harms', color:'#865077', tint:'#f6eaf4', question:'Who gets harmed, and who can seek recourse?', detail:'This area examines how AI affects people and institutions, including discrimination, privacy, concentration of power, and whether affected people can challenge decisions.', examples:'Algorithmic accountability · fairness · privacy · public participation', sources:[source('Ada Lovelace Institute · How we work','https://www.adalovelaceinstitute.org/our-work/how-we-work/'),source('AI Now Institute · About','https://ainowinstitute.org/about')]},
  {id:'training', name:'Training & fellowships', short:'Training & fellowships', color:'#3c6482', tint:'#e8f1f5', question:'Where can I learn or join a project?', detail:'Courses, fellowships, and residencies are entry points into multiple safety areas. They can offer structured learning, a research mentor, or a project with collaborators.', examples:'Hands-on curricula · remote research projects · mentored fellowships', sources:[source('MATS · Research tracks','https://www.matsprogram.org/tracks'),source('BlueDot Impact · Programs','https://bluedot.org/')]},
];

const ENTRIES = [];
function org(id, name, region, subtype, areas, detail, links, options = {}) {
  ENTRIES.push({id,name,region,subtype,areas,detail,sources:links,type:'org',...options});
}
function person(id, name, orgId, areas, role, detail, links, options = {}) {
  ENTRIES.push({id,name,orgId,areas,role,detail,sources:links,type:'person',...options});
}

// The first tag determines where a card sits on the map. Every tag is searchable and filterable.
org('anthropic','Anthropic','North America','Frontier lab',['interp','align','eval','control','secure','policy'], 'Developer of Claude. Its public safety work spans model internals, alignment science and training, frontier risk assessments, and deployment safeguards.',
 [source('Research teams','https://www.anthropic.com/research'),source('Responsible Scaling Policy','https://www.anthropic.com/responsible-scaling-policy')]);
org('deepmind','Google DeepMind','Europe','Frontier lab',['interp','align','eval','secure','policy'], 'Developer of Gemini. Its research includes mechanistic interpretability and AGI safety and alignment. Its Frontier Safety Framework describes how it assesses and mitigates severe risks.',
 [source('Frontier safety','https://deepmind.google/frontier-safety/'),source('Neel Nanda · Interpretability team','https://www.neelnanda.io/about'),source('Rohin Shah · AGI Safety & Alignment','https://rohinshah.com/')],{aliases:'GDM Google Gemini UK US',location:'UK / global'});
org('goodfire','Goodfire','North America','Safety company',['interp','eval'], 'An interpretability lab that develops ways to inspect, debug, and improve models using signals from their internals. It is also an assessor in OpenAI’s first embedded assessment phase.',
 [source('Research and writings','https://www.goodfire.com/research'),source('What Goodfire does','https://www.goodfire.com/what-we-do')]);
org('transluce','Transluce','North America','Nonprofit lab',['interp','eval','control','policy'], 'Research nonprofit building tools for public understanding and oversight of AI, including model-behavior investigations, independent evaluations, and observability tools.',
 [source('Research','https://transluce.org/research'),source('Observability interface','https://transluce.org/observability-interface')]);
org('arc','Alignment Research Center','North America','Nonprofit lab',['interp','align'], 'ARC develops methods for white-box analysis of neural networks, including work on formal explanations of model behavior.',
 [source('Research overview','https://www.alignment.org/'),source('Team','https://www.alignment.org/team/')],{label:'ARC',aliases:'ARC theory'});
org('openai','OpenAI','North America','Frontier lab',['align','eval','control','interp','secure','policy','product'], 'Developer of ChatGPT. Its public work includes deliberative alignment, monitoring models’ chains of thought, evaluations for misalignment, and frontier risk management.',
 [source('Safety & alignment research','https://openai.com/safety-alignment/'),source('Frontier Governance Framework','https://openai.com/index/openai-frontier-governance-framework/'),source('Embedded assessments','https://openai.com/index/our-first-phase-of-embedded-assessments/')],{aliases:'ChatGPT GPT'});
org('lawzero','LawZero','North America','Nonprofit lab',['align','control'], 'Yoshua Bengio’s research nonprofit pursues “Scientist AI,” an approach that aims to answer questions and reason about the world without pursuing goals in it.',
 [source('Research','https://lawzero.org/en/research'),source('Scientist AI','https://lawzero.org/en/publication/scientist-ai-safe-design-not-desiring')],{location:'Montréal, Canada'});
org('chai','Berkeley CHAI','North America','Academic center',['align'], 'UC Berkeley’s Center for Human-Compatible AI studies approaches for making AI systems beneficial to humans, including learning what humans want.',
 [source('CHAI team','https://chai.berkeley.edu/people/'),source('Stuart Russell · UC Berkeley','https://people.eecs.berkeley.edu/~russell/')],{aliases:'Center for Human-Compatible Artificial Intelligence'});
org('metr','METR','North America','Nonprofit lab',['eval','control'], 'Independent evaluator studying frontier models’ capabilities and risks. Its time-horizon research measures success on benchmark tasks of different human completion times.',
 [source('Task-completion time horizons','https://metr.org/time-horizons/'),source('METR team','https://metr.org/team/')],{aliases:'Model Evaluation and Threat Research ARC Evals'});
org('fangcun','Fangcun AI','China','Safety company',['eval','secure','policy','control'], 'Tsinghua-incubated company working on frontier model assessments, AI-system safeguards, and governance. It publishes Chinese-language safety evaluations of frontier models and contributes to standards discussions.',
 [source('方寸跃迁 · About','https://fangcunleap.com/en/about'),source('Frontier model evaluation reports','https://fangcunleap.com/en/research')],{aliases:'方寸 方寸跃迁 Fangcun Leap',location:'Beijing, China'});
org('epoch','Epoch AI','Global','Research institute',['eval','policy'], 'Tracks AI progress through benchmark results and research on scaling, compute, and capability trends. Its data can inform risk assessment and policy.',
 [source('Benchmarks & capabilities','https://epoch.ai/benchmarks'),source('Team','https://epoch.ai/about/team')]);
org('baai','BAAI','China','Research institute',['eval','product'], 'The Beijing Academy of Artificial Intelligence develops FlagEval, an open model evaluation platform that includes evaluations relevant to model safety.',
 [source('FlagEval · Evaluation overview','https://flageval.baai.ac.cn/docs/en/rules/evaluation-overview.html')],{aliases:'北京智源人工智能研究院 智源 FlagEval',location:'Beijing, China'});
org('shanghai','Shanghai AI Lab','China','Research institute',['eval','product'], 'A broad AI lab whose work relevant here includes OpenCompass, an evaluation platform, and published safety benchmarking work such as SALAD-Bench.',
 [source('OpenCompass · Evaluation rules','https://opencompass.org.cn/rules/en/'),source('SALAD-Bench paper','https://aclanthology.org/2024.findings-acl.235/')],{aliases:'上海人工智能实验室 OpenCompass SALAD-Bench',location:'Shanghai, China'});
org('redwood','Redwood Research','North America','Nonprofit lab',['control','align','eval'], 'Research nonprofit that develops and tests ways to use highly capable AI systems safely even if the systems cannot be trusted to follow instructions.',
 [source('AI control research','https://www.redwoodresearch.org/research/ai-control'),source('Team','https://www.redwoodresearch.org/team/')],{label:'Redwood Research'});
org('apollo','Apollo Research','Europe','Safety company',['control','eval','align'], 'Independent safety lab focused on scheming, where a model may pursue an objective covertly, and on evaluating, monitoring, and mitigating such behavior.',
 [source('About Apollo','https://www.apolloresearch.ai/about'),source('Team','https://www.apolloresearch.ai/team')],{location:'UK'});
org('far','FAR.AI','North America','Nonprofit lab',['control','eval','product','align','training','secure'], 'Research nonprofit that incubates technical safety work across areas such as AI control, evaluation, and adversarial robustness, while also supporting adoption and community programs.',
 [source('Research','https://www.far.ai/research'),source('About FAR.AI','https://www.far.ai/about')],{aliases:'Frontier Alignment Research'});
org('aisi','UK AI Security Institute','Europe','Public institute',['secure','eval','align','control','policy'], 'UK government research institute investigating serious risks from advanced AI. It conducts model evaluations and develops research tools including Inspect.',
 [source('About AISI','https://www.aisi.gov.uk/about'),source('Research agenda','https://www.aisi.gov.uk/research-agenda')],{label:'UK AISI',aliases:'UK AI Safety Institute Inspect',location:'United Kingdom'});
org('caissi','NIST CAISSI','North America','Public institute',['secure','eval','policy'], 'U.S. NIST research unit working on evaluations and voluntary guidelines for advanced AI systems and agents.',
 [source('CAISSI guidelines','https://www.nist.gov/caissi/guidelines'),source('About CAISSI','https://www.nist.gov/caissi/careers-caissi')],{aliases:'CAISI US AISI National Institute of Standards and Technology Center for Advancing Innovation and Standards for Super Intelligence',location:'United States'});
org('deepseek','DeepSeek','China','Frontier lab',['secure','eval','policy','product'], 'Chinese model developer whose public systemic risk management policy describes how it assesses and mitigates risks. Its API documentation also describes content-safety handling.',
 [source('Systemic Risk Management Policy Summary','https://fe-static.deepseek.com/chat/transparency/b1175a43248a48eecf814aea5f31a97ee12a229b3f11fc782d68e3d89424752e.pdf'),source('API content safety','https://api-docs.deepseek.com/guides/safety/')],{aliases:'深度求索',location:'China'});
org('sgaisi','Singapore AI Safety Institute','Asia-Pacific','Public institute',['secure','eval','product'], 'Singapore’s national AI safety institute is housed at NTU’s Digital Trust Centre, which develops research and testing capabilities for trusted AI.',
 [source('NTU · Digital Trust Centre','https://www.ntu.edu.sg/dtc'),source('About the centre','https://www.ntu.edu.sg/dtc/about-us')],{label:'Singapore AISI',aliases:'NTU DTC',location:'Singapore'});
org('concordia','Concordia AI','China / Singapore','Independent organization',['policy','eval','secure'], 'Independent AI safety organization with Beijing and Singapore offices. It works on public policy, international coordination, and technical frontier risk research, including evaluations and risk management.',
 [source('FAQ · Policy and technical work','https://concordia-ai.com/about-us/faqs/'),source('Policy','https://concordia-ai.com/policy/'),source('Technical research role','https://concordia-ai.com/career/ai-safety-researcher/')],{aliases:'安远 安远AI',location:'Beijing / Singapore'});
org('govai','GovAI','Europe','Think tank',['policy'], 'The Centre for the Governance of AI researches policies and institutions for advanced AI, including frontier lab governance, international coordination, and compute governance.',
 [source('Research','https://www.governance.ai/research'),source('People','https://www.governance.ai/people')],{aliases:'Centre for the Governance of AI'});
org('eu','European AI Office','Europe','Public institute',['policy','eval'], 'European Commission office involved in implementing the EU AI Act. It facilitated the General-Purpose AI Code of Practice covering safety and security, transparency, and copyright.',
 [source('General-Purpose AI Code of Practice','https://digital-strategy.ec.europa.eu/en/policies/contents-code-gpai')],{label:'European AI Office',aliases:'EU AI Act GPAI Brussels'});
org('cset','Georgetown CSET','North America','Think tank',['policy','secure'], 'The Center for Security and Emerging Technology produces policy research on AI governance and national security, among other emerging technology topics.',
 [source('AI governance research','https://cset.georgetown.edu/research-area/ai-governance/'),source('Leadership profile','https://cset.georgetown.edu/staff/helen-toner/')],{aliases:'Center for Security and Emerging Technology'});
org('iaiig','Tsinghua I-AIIG','China','Academic center',['policy','society'], 'Tsinghua’s Institute for AI International Governance studies international governance and the societal impacts of AI. It is a university research institute led by Xue Lan.',
 [source('Institute overview','https://aiig.tsinghua.edu.cn/en/About/Overview.htm'),source('Leadership','https://aiig.tsinghua.edu.cn/en/Team/Leadership.htm')],{aliases:'I-AIIG 人工智能国际治理研究院',location:'Beijing, China'});
org('safer','SaferAI','Europe','Research nonprofit',['policy','eval'], 'Independent nonprofit studying frontier AI risk management. Its tracker compares how developers publicly describe their safety frameworks.',
 [source('Research','https://www.safer-ai.org/research'),source('Risk management tracker methodology','https://tracker.safer-ai.org/methodology/')]);
org('meta','Meta · Llama safety','North America','Frontier lab',['product','secure','eval'], 'Meta develops Llama safeguards and Purple Llama resources, including input/output classification and tools for safer deployment.',
 [source('Llama protections','https://ai.meta.com/llama/purple-llama'),source('Purple Llama announcement','https://ai.meta.com/blog/purple-llama-open-trust-safety-generative-ai/')],{label:'Meta · Llama safety'});
org('aivf','AI Verify Foundation','Asia-Pacific','Assurance nonprofit',['product','eval','policy'], 'Singapore-based AI assurance nonprofit associated with IMDA. It supports testing tools such as Project Moonshot and works with industry on practical assurance methods.',
 [source('AI assurance pilot','https://aiverifyfoundation.sg/ai-assurance/2025-main-report/introduction/'),source('Foundation FAQ','https://aiverifyfoundation.sg/about-aivf/faq/')],{location:'Singapore',aliases:'IMDA Moonshot'});
org('cais','Center for AI Safety','North America','Research nonprofit',['product','eval','policy'], 'CAIS conducts technical AI safety work and supports field development. Its work has included robustness benchmarks, model evaluations, and policy outreach.',
 [source('CAIS overview','https://safe.ai/'),source('Organization and teams','https://safe.ai/about')],{label:'Center for AI Safety',aliases:'CAIS'});
org('adanow','Ada Lovelace Institute','Europe','Research institute',['society','policy'], 'Independent research institute investigating how AI and data affect people and society, with work on public-interest governance and power imbalances.',
 [source('How the institute works','https://www.adalovelaceinstitute.org/our-work/how-we-work/')],{label:'Ada Lovelace Inst.'});
org('ainow','AI Now Institute','North America','Research institute',['society','policy'], 'Policy research institute studying how AI concentrates power, what harms follow, and how public institutions and civil society can hold AI companies accountable.',
 [source('About AI Now','https://ainowinstitute.org/about')]);
org('iasr','International AI Safety Report','Global','Scientific initiative',['society','eval','policy'], 'International scientific synthesis of general-purpose AI risks and mitigations. Its coverage includes societal harms, misuse, and loss of control, with findings intended to inform policymakers.',
 [source('2026 report','https://internationalaisafetyreport.org/publication/international-ai-safety-report-2026'),source('About the initiative','https://internationalaisafetyreport.org/about')],{label:'Int’l AI Safety Report',aliases:'IASR'});
org('mats','MATS','North America','Research fellowship',['training','interp','align','eval','control','secure','policy'], 'Mentored research fellowship with tracks covering technical AI safety, governance, security, theory, and field-building; research topics depend on the mentor and cohort.',
 [source('Research tracks','https://www.matsprogram.org/tracks'),source('About MATS','https://www.matsprogram.org/about')],{aliases:'ML Alignment & Theory Scholars'});
org('spar','SPAR','Global','Research fellowship',['training','align','eval','policy'], 'Flexible remote fellowship pairing students and professionals with mentors for AI risk, policy, and field-building projects.',
 [source('SPAR program','https://www.sparai.org/')],{aliases:'Supervised Program for Alignment Research',location:'Remote'});
org('bluedot','BlueDot Impact','Europe','Training program',['training','align','policy','eval'], 'Runs AI safety courses, in-person programs, and project sprints. Technical AI Safety is designed for learners with an existing technical background.',
 [source('Programs and courses','https://bluedot.org/'),source('Technical AI Safety','https://bluedot.org/courses/technical-ai-safety')],{aliases:'Blue Dot Technical Week',location:'UK / online'});
org('arena','ARENA','Global','Training program',['training','interp','align','eval'], 'An applied curriculum for AI safety research engineering, with exercises spanning transformers, interpretability, and other technical topics.',
 [source('Program','https://www.arena.education/'),source('Open curriculum','https://learn.arena.education/')],{aliases:'Alignment Research Engineer Accelerator'});
org('qingzhi','Qingzhi AI Safety Hub','China','Academic hub',['training','eval','align','policy'], 'Tsinghua initiative based in Haidian, with research collaboration, academic exchange, and workspace for AI safety researchers. Tsinghua also calls it the Beijing AI Safety Hub.',
 [source('Tsinghua · Beijing AI Safety Hub','https://collegeai.tsinghua.edu.cn/en/Research/BASH.htm'),source('Tsinghua · Qingzhi scholars','https://aiig.tsinghua.edu.cn/en/info/1025/1733.htm')],{label:'Qingzhi AI Safety Hub',aliases:'BASH Beijing AI Safety Hub Tsinghua AI Safety Hub 清智 清华 清智人工智能安全枢纽',location:'Haidian, Beijing'});

person('neel','Neel Nanda','deepmind',['interp','control','training'],'Mechanistic interpretability team lead','Leads Google DeepMind’s mechanistic interpretability team. His public research interests include applying model internals to monitoring and other practical safety problems.',
 [source('Personal bio','https://www.neelnanda.io/about'),source('MATS mentor profile','https://www.matsprogram.org/mentor/neel')]);
person('olah','Chris Olah','anthropic',['interp'],'Co-founder · interpretability lead','Co-founder of Anthropic who leads its interpretability research, including work tracing the computations inside language models.',
 [source('Anthropic leadership','https://www.anthropic.com/company/leadership'),source('Interpretability team','https://www.anthropic.com/research/team/interpretability')]);
person('tom','Tom McGrath','goodfire',['interp'],'Co-founder · chief scientist','Develops methods for making neural networks easier to understand and engineer, and leads scientific work at Goodfire.',
 [source('Personal research profile','https://tommcgrath.github.io/')]);
person('jacob','Jacob Steinhardt','transluce',['interp','eval','control'],'Co-founder · CEO','Co-founded Transluce and works on tools for inspecting and evaluating AI systems. Also listed as a UC Berkeley faculty member.',
 [source('Transluce team','https://transluce.org/about'),source('Observability interface','https://transluce.org/observability-interface')]);
person('paul','Paul Christiano','arc',['align','interp'],'Executive director','Runs ARC and works on white-box analysis of neural networks. His earlier research helped establish approaches to scalable oversight and learning from human feedback.',
 [source('Personal research profile','https://paulfchristiano.com/'),source('ARC team','https://www.alignment.org/team/')]);
person('jan','Jan Leike','anthropic',['align'],'Researcher','Previously led Anthropic’s Alignment team. His work there has included scalable oversight, character training, and constitutional classifiers.',
 [source('Personal bio','https://jan.leike.name/')]);
person('amanda','Amanda Askell','anthropic',['align','product'],'Claude Character research','Leads Claude Character work and is the primary author of Claude’s published constitution.',
 [source('Claude’s Constitution','https://www.anthropic.com/constitution')]);
person('rohin','Rohin Shah','deepmind',['align','policy'],'AGI Safety & Alignment team lead','Leads Google DeepMind’s AGI Safety & Alignment team, spanning research and implementation of safety policy.',
 [source('Personal research profile','https://rohinshah.com/')]);
person('yoshua','Yoshua Bengio','lawzero',['align','control','policy'],'Founder · scientific lead','Founded LawZero and leads the International AI Safety Report. His Scientist AI work explores systems designed to reason about the world without acting as agents.',
 [source('LawZero profile','https://lawzero.org/en/team/yoshua-bengio'),source('2026 International AI Safety Report','https://internationalaisafetyreport.org/publication/international-ai-safety-report-2026')]);
person('stuart','Stuart Russell','chai',['align'],'Professor · CHAI founder','UC Berkeley professor who helped establish human-compatible AI as a research area, including AI that learns about human preferences.',
 [source('CHAI profile','https://chai.berkeley.edu/people/stuart-russell/')]);
person('beth','Beth Barnes','metr',['eval'],'Founder · CEO','Oversees METR’s independent evaluations of generative AI and research on measuring the capabilities of advanced models.',
 [source('METR profile','https://metr.org/team/beth-barnes/')],{aliases:'Elizabeth Barnes'});
person('jaime','Jaime Sevilla','epoch',['eval'],'CEO','Leads Epoch AI’s research organization, which tracks AI capabilities and the resources used to train advanced models.',
 [source('Epoch AI profile','https://epoch.ai/about/team/jaime-sevilla')]);
person('buck','Buck Shlegeris','redwood',['control','eval'],'CEO','Leads Redwood Research and helped develop its AI control agenda for deploying potentially misaligned models under safeguards.',
 [source('Redwood team','https://www.redwoodresearch.org/team'),source('AI control research','https://www.redwoodresearch.org/research/ai-control')]);
person('ryan','Ryan Greenblatt','metr',['control','align','eval'],'Researcher · investigations and risk assessment','Works on investigations and risk assessment at METR. He previously served as Redwood Research’s chief scientist and co-authored foundational work on AI control and alignment faking.',
 [source('METR profile','https://metr.org/team/ryan-greenblatt/')]);
person('marius','Marius Hobbhahn','apollo',['control','eval'],'Co-founder · CEO','Works on detecting and mitigating model scheming, including behavioral evaluations, monitoring, and control.',
 [source('Apollo team','https://www.apolloresearch.ai/team'),source('Research bio','https://www.mariushobbhahn.com/')]);
person('sam','Samuel Marks','anthropic',['control','interp','align'],'Cognitive Oversight lead','Leads Anthropic’s Cognitive Oversight subteam. His interests span interpretability, misalignment science, and AI monitoring.',
 [source('MATS mentor profile','https://www.matsprogram.org/mentor/marks')]);
person('adam','Adam Gleave','far',['control','product','eval'],'Co-founder · CEO','Leads FAR.AI. His research has included robustness in reinforcement learning and detecting unexpected model behavior.',
 [source('FAR.AI profile','https://www.far.ai/author/adam-gleave')]);
person('andy','Andy Jones','anthropic',['secure','align'],'Engineer-researcher','Works across Anthropic engineering and research. His previous projects include reinforcement learning infrastructure, sandboxing, and scaling experiments on board games.',
 [source('Personal research and engineering profile','https://andyljones.com/')],{aliases:'Andy L. Jones scaling on board games'});
person('jade','Jade Leung','aisi',['secure','policy'],'Vice-chair','UK government appointee as AISI vice-chair and security adviser to the AI Taskforce.',
 [source('Government appointment','https://www.gov.uk/government/news/dr-jade-leung-appointed-vice-chair-of-the-ai-security-institute-and-security-advisor-to-the-ai-taskforce')]);
person('brian','Brian Tse','concordia',['policy','secure'],'Founder · CEO','Leads Concordia AI’s work bridging frontier AI safety and governance in China and internationally.',
 [source('Concordia team','https://concordia-ai.com/about-us/our-team/'),source('Singapore Conference on AI bio','https://www.scai.gov.sg/2025/participants-of-scai-2025/brian-tse/')],{aliases:'谢旻希 謝旻希'});
person('ben','Ben Garfinkel','govai',['policy'],'Executive director','Leads GovAI. His research has covered long-run AI governance and the strategic implications of AI progress.',
 [source('GovAI team','https://www.governance.ai/people')]);
person('helen','Helen Toner','cset',['policy','eval'],'Executive director','Leads Georgetown CSET, with work on AI policy, frontier evaluation, and AI developments in China.',
 [source('CSET profile','https://cset.georgetown.edu/staff/helen-toner/')]);
person('xue','Xue Lan','iaiig',['policy','society'],'Dean','Leads Tsinghua’s Institute for AI International Governance and researches science, technology, and public policy.',
 [source('Tsinghua profile','https://aiig.tsinghua.edu.cn/en/info/1017/1005.htm')],{aliases:'薛澜 薛瀾'});
person('dan','Dan Hendrycks','cais',['product','eval','policy'],'Executive & research director','Leads CAIS and has worked on model robustness, capabilities evaluation, and the risks of advanced AI.',
 [source('CAIS profile','https://safe.ai/team/dan-hendrycks')]);
person('micah','Micah Carroll','openai',['align','control','eval'],'Safety Systems researcher','Works on deception, scalable oversight, and monitorability at OpenAI.',
 [source('MATS · OpenAI Safety Team mentors','https://www.matsprogram.org/stream/openai-11')]);
person('dylan','Dylan Sam','openai',['product','align','control'],'Safety researcher','Works on safer training data and monitoring models for harmful behavior at OpenAI.',
 [source('MATS · OpenAI Safety Team mentors','https://www.matsprogram.org/stream/openai-11')]);
person('yao','Andrew Yao','qingzhi',['training','eval'],'Chief scientist','Chief scientist of the Beijing AI Safety Hub and dean of Tsinghua’s College of AI. The map shows his role at the hub.',
 [source('Tsinghua · Hub leadership','https://collegeai.tsinghua.edu.cn/en/Research/BASH.htm'),source('College leadership','https://collegeai.tsinghua.edu.cn/en/About_Us/Current_Leadership.htm')],{aliases:'姚期智 Andrew Chi-Chih Yao'});

org('casp','Cambridge Programme on AI Science & Policy','Europe','Academic research programme',['policy','eval','control'],
  'A University of Cambridge programme bringing together technical research and policy on advanced AI. Its work includes frontier risk assessment and the implications of AI accelerating research and development.',
  [source('CASP · About','https://casp.ac/about'),source('CASP · Sören Mindermann','https://casp.ac/people/soeren-mindermann')],{label:'Cambridge CASP',aliases:'Cambridge Programme on AI Science and Policy',location:'Cambridge, UK'});
org('inesia','INESIA','Europe','Public institute',['eval','secure','policy'],
  'France’s national institute for AI evaluation and security. Its evaluation roadmap, run through a programme at Inria, develops scientific methods for assessing AI systems.',
  [source('French Ministry of Economy · INESIA roadmap','https://presse.economie.gouv.fr/linstitut-national-pour-levaluation-et-la-securite-de-lia-adopte-sa-feuille-de-route-2026-2027/'),source('Inria · AI Evaluation Research Programme','https://evalia.inria.fr/en/')],{aliases:'France AISI Institut national pour l’évaluation et la sécurité de l’intelligence artificielle',location:'France'});
org('jaisi','Japan AI Safety Institute','Asia-Pacific','Public institute',['secure','eval','policy'],
  'Japan’s AI Safety Institute develops evaluation methods and guidance to help organizations assess the safety and trustworthiness of AI systems. Its public outputs include a guide to AI safety evaluation perspectives.',
  [source('Japan AISI · About','https://aisi.go.jp/about/'),source('Japan AISI · Evaluation guide','https://aisi.go.jp/output/output_framework/guide_to_evaluation_perspective_on_ai_safety/')],{label:'Japan AISI',aliases:'J-AISI AISI Japan AIセーフティ・インスティテュート',location:'Japan'});
org('indiaaisi','IndiaAI Safety Institute','Asia-Pacific','Public institute',['secure','eval','policy'],
  'An initiative being established under the Safe and Trusted AI pillar of the IndiaAI Mission to support technical research, development and evaluation for AI governance in India.',
  [source('Government of India · AI governance update','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2291062&lang=1&reg=48'),source('AI Safety India · Institute explainer','https://www.aisafetyindia.org/indiaai-safety-institute')],{label:'IndiaAI Safety Institute',aliases:'India AISI MeitY IndiaAI Mission',location:'India'});

person('soren','Sören Mindermann','casp',['control','eval','policy'],
  'Technical Research Lead',
  'Leads technical research at the Cambridge Programme on AI Science & Policy, including work on frontier loss-of-control risks. He also co-directs the Beijing AI Safety Hub and lists an incoming faculty appointment at Tsinghua.',
  [source('CASP · Profile','https://casp.ac/people/soeren-mindermann'),source('Personal site · Current roles and research','https://www.soren-mindermann.com/')],{aliases:'Soeren Soren Mindermann BASH Tsinghua',countries:['GB','CN']});

const assessors = source('OpenAI · Embedded assessments, 16 Nov 2026','https://openai.com/index/our-first-phase-of-embedded-assessments/');
const RELATIONS = [
  {from:'soren',to:'qingzhi',type:'secondary',title:'Co-director · Beijing AI Safety Hub',source:source('Sören Mindermann · Current roles','https://www.soren-mindermann.com/')},

  ...ENTRIES.filter(entry => entry.type === 'person').map(entry => ({from:entry.id,to:entry.orgId,type:'affiliation',title:entry.role})),
  ...['apollo','metr','transluce','goodfire'].map(id => ({from:'openai',to:id,type:'collaboration',title:'Embedded assessment agreement',source:assessors})),
  {from:'neel',to:'mats',type:'mentorship',title:'MATS mentor',source:source('MATS · Neel Nanda','https://www.matsprogram.org/mentor/neel')},
  ...['micah','dylan'].map(id => ({from:id,to:'mats',type:'mentorship',title:'OpenAI Safety Team mentor · Autumn 2026',source:source('MATS · OpenAI Safety Team','https://www.matsprogram.org/stream/openai-11')})),
  {from:'sam',to:'mats',type:'mentorship',title:'MATS mentor',source:source('MATS · Samuel Marks','https://www.matsprogram.org/mentor/marks')},
  {from:'ryan',to:'redwood',type:'previous',title:'Former chief scientist',source:source('METR · Ryan Greenblatt','https://metr.org/team/ryan-greenblatt/')},
  {from:'yoshua',to:'iasr',type:'collaboration',title:'Lead of the 2026 report',source:source('2026 International AI Safety Report','https://internationalaisafetyreport.org/publication/international-ai-safety-report-2026')},
  {from:'qingzhi',to:'iaiig',type:'collaboration',title:'Scholars’ research exchange · Oct 2026',source:source('Tsinghua · Qingzhi scholars visit I-AIIG','https://aiig.tsinghua.edu.cn/en/info/1025/1733.htm')},
];

for (const entry of ENTRIES) if (entry.orgId) entry.region = ENTRIES.find(org => org.id === entry.orgId).region;

const COUNTRIES = {
  AU:{name:'Australia', flag:'🇦🇺'},
  CH:{name:'Switzerland', flag:'🇨🇭'},
  DE:{name:'Germany', flag:'🇩🇪'},
  IE:{name:'Ireland', flag:'🇮🇪'},
  KR:{name:'South Korea', flag:'🇰🇷'},
  BE:{name:'Belgium', flag:'🇧🇪'},
  CA:{name:'Canada', flag:'🇨🇦'},
  CN:{name:'China', flag:'🇨🇳'},
  FR:{name:'France', flag:'🇫🇷'},
  IN:{name:'India', flag:'🇮🇳'},
  JP:{name:'Japan', flag:'🇯🇵'},
  SG:{name:'Singapore', flag:'🇸🇬'},
  GB:{name:'United Kingdom', flag:'🇬🇧'},
  US:{name:'United States', flag:'🇺🇸'},
  INT:{name:'International / remote', flag:'🌐'},
};
const ORGANIZATIONS_BY_COUNTRY = {
  BE:['eu'],
  CA:['lawzero'],
  CN:['fangcun','baai','shanghai','deepseek','concordia','iaiig','qingzhi'],
  FR:['safer','inesia'],
  IN:['indiaaisi'],
  JP:['jaisi'],
  SG:['sgaisi','concordia','aivf'],
  GB:['deepmind','apollo','aisi','govai','adanow','bluedot','casp'],
  US:['anthropic','goodfire','transluce','arc','openai','chai','metr','redwood','far','caissi','cset','meta','cais','ainow','mats'],
  INT:['epoch','iasr','spar','arena'],
};
for (const entry of ENTRIES) {
  if (entry.type === 'org') {
    entry.countries = Object.keys(ORGANIZATIONS_BY_COUNTRY).filter(country => ORGANIZATIONS_BY_COUNTRY[country].includes(entry.id));
  }
}
for (const entry of ENTRIES) {
  if (entry.orgId && !entry.countries) entry.countries = ENTRIES.find(org => org.id === entry.orgId).countries;
}

const OFFICE_FOOTPRINTS = {
  anthropic:{
    countries:['US','GB','IE','FR','DE','CH','JP','KR','IN','AU','SG'],
    sources:[
      source('Anthropic · US office and work policy','https://www.anthropic.com/careers'),
      source('Anthropic · European offices','https://www.anthropic.com/news/milan-office-opening'),
      source('Anthropic · Sydney office opening','https://www.anthropic.com/news/theo-hourmouzis-general-manager-australia-new-zealand'),
      source('Anthropic · Bengaluru office opening','https://www.anthropic.com/news/bengaluru-office-partnerships-across-india'),
      source('Anthropic · Tokyo office opening','https://www.anthropic.com/news/opening-our-tokyo-office'),
      source('Anthropic · Seoul office','https://www.anthropic.com/news/seoul-becomes-third-anthropic-office-in-asia-pacific'),
      source('Anthropic · Singapore office','https://www.anthropic.com/news/singapore-office-opening'),
    ],
  },
  deepmind:{
    countries:['GB','US','CA','FR','SG','CH','IN'],
    sources:[
      source('Google Careers · DeepMind’s London research team','https://www.google.com/about/careers/applications/jobs/results/95551382492193478-research-engineer/'),
      source('Google Careers · DeepMind US and Switzerland','https://www.google.com/about/careers/applications/jobs/results/123047855462982342-research-scientist-gemini-vision-deepmind'),
      source('Google Careers · DeepMind Montréal','https://www.google.com/about/careers/applications/jobs/results/115400405273191110-research-developer-frontier-ai-incubation-deepmind'),
      source('Google DeepMind · Paris lab','https://deepmind.google/blog/a-return-to-paris/'),
      source('Google DeepMind · Singapore lab','https://deepmind.google/blog/were-expanding-our-presence-in-singapore-to-advance-ai-in-the-asia-pacific-region/'),
      source('Google Careers · DeepMind team in Bengaluru','https://www.google.com/about/careers/applications/jobs/results/82988974666064582-research-scientist-agents-deepmind'),
    ],
  },
  openai:{
    countries:['US','GB','IE','FR','DE','BE','JP','SG','KR','AU','CH','IN'],
    sources:[
      source('OpenAI · Careers and team locations','https://openai.com/careers/search/'),
      source('OpenAI · European office footprint','https://openai.com/global-affairs/openais-eu-economic-blueprint/'),
      source('OpenAI · London office','https://openai.com/index/introducing-openai-london/'),
      source('OpenAI · Tokyo office','https://openai.com/index/introducing-openai-japan/'),
      source('OpenAI · Singapore team and office','https://openai.com/index/introducing-openai-for-singapore/'),
      source('OpenAI · Seoul office role','https://openai.com/careers/applied-ai-engineer-startups-%28korean-speaking%29-seoul-south-korea/'),
      source('OpenAI · Sydney office role','https://openai.com/careers/forward-deployed-engineer-sydney-sydney-australia/'),
      source('TechCrunch · New Delhi office confirmation','https://techcrunch.com/2026/06/26/openai-poaches-uber-india-chief-to-lead-its-biggest-market-outside-the-u-s/'),
    ],
  },
};

OFFICE_FOOTPRINTS.apollo = {
  countries:['GB','US'],
  sources:[
    source('Apollo Research · London and San Francisco teams','https://www.apolloresearch.ai/careers'),
    source('Apollo Research · San Francisco office confirmation','https://www.apolloresearch.ai/blog/apollo-update-may-2026'),
  ],
};

const SELECTED_WORK = {
  anthropic:{title:'Tracing the thoughts of a large language model',type:'Research article',
    url:'https://www.anthropic.com/research/tracing-thoughts-language-model',
    note:'Follows the internal computations of Claude 3.5 Haiku on tasks like multilingual reasoning and planning ahead in poetry.'},
  deepmind:{title:'Frontier Safety Framework',type:'Safety framework',
    url:'https://deepmind.google/frontier-safety/',
    note:'Defines capability thresholds and describes the evaluations and mitigations that inform decisions about frontier models.'},
  openai:{title:'Detecting and reducing scheming in AI models',type:'Research with Apollo',
    url:'https://openai.com/index/detecting-and-reducing-scheming-in-ai-models/',
    note:'Tests for covert behavior in reasoning models and studies how deliberative alignment changes what the models do.'},
  apollo:{title:'Detecting and reducing scheming in AI models',type:'Research with OpenAI',
    url:'https://openai.com/index/detecting-and-reducing-scheming-in-ai-models/',
    note:'A concrete example of Apollo’s evaluations for covert behavior, paired with experiments on a training intervention.'},
  metr:{title:'Task-Completion Time Horizons',type:'Benchmark',
    url:'https://metr.org/time-horizons/',
    note:'Estimates how long a task would take a human expert at the point where a model reaches a given success rate on the benchmark.'},
  redwood:{title:'AI Control',type:'Research programme',
    url:'https://www.redwoodresearch.org/research/ai-control',
    note:'Studies ways to use capable AI systems while constraining the harm they could cause if they were actively trying to misbehave.'},
  transluce:{title:'Monitor',type:'Research tool',
    url:'https://transluce.org/observability-interface',
    note:'An observability interface for investigating language models through descriptions of their internal features.'},
  aisi:{title:'Inspect',type:'Evaluation framework',
    url:'https://inspect.aisi.org.uk/',
    note:'An open-source framework for building, running, and analyzing evaluations of frontier AI systems.'},
  concordia:{title:'State of AI Safety in China',type:'Research report',
    url:'https://concordia-ai.com/research-topics/state-of-ai-safety-in-china/',
    note:'Surveys Chinese technical AI safety research, model developer practices, and governance developments.'},
  fangcun:{title:'DeepSeek V4.1 loss-of-control and manipulation assessment',type:'Model evaluation',
    url:'https://fangcunleap.com/en/research',
    note:'An example of Fangcun’s external model assessments, using public and internally developed tests.'},
  safer:{title:'Frontier Risk Management Tracker',type:'Public tracker',
    url:'https://tracker.safer-ai.org/',
    note:'Compares the publicly documented risk-management practices of frontier AI developers.'},
};

// Researcher tags describe the mapped affiliation anchors, while company tags include verified sites.
for (const entry of ENTRIES) {
  if (OFFICE_FOOTPRINTS[entry.id]) {
    entry.countries = OFFICE_FOOTPRINTS[entry.id].countries;
    entry.location = '';
  }
}
