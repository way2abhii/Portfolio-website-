// All copy and project data. Images are generated `art` specs (see lib/art-core.js):
// styles  web · skyline · burst · sense      palettes  spidey · suit · comic · noir

const gh = (repo) => ({ label: 'GitHub', href: `https://github.com/way2abhii/${repo}` })

export const profile = [
  { k: 'Alias', v: 'The Code Slinger' },
  { k: 'Role', v: 'AI/ML Engineer' },
  { k: 'Base', v: 'Chandausi, UP' },
  { k: 'Status', v: '🟢 Active & Available' },
  { k: 'Spider-sense', v: 'Tingling for hard AI problems' },
  { k: 'Threat Level', v: 'MAXIMUM CREATIVITY' },
]

// `sfx` is the comic sound-effect sticker slapped on each mission panel
export const projects = [
  {
    slug: 'try-on-studio',
    title: 'TryOn Studio',
    category: 'Generative AI · Vision',
    sfx: 'SNAP!',
    text: 'A clothing shop with AI virtual try-on: take or upload a photo, pick a garment, and an AI model (FASHN VTON or Leffa) renders you wearing it. Adds a live camera preview with body tracking, a size recommender and a tool-calling shopping assistant.',
    tags: ['FastAPI', 'Hugging Face', 'FASHN VTON', 'Gradio Client', 'JavaScript'],
    links: [gh('try-on-studio')],
    art: { style: 'burst', palette: 'spidey', seed: 21 },
  },
  {
    slug: 'research-agent',
    title: 'Multi-Source Research Agent',
    category: 'Agentic AI',
    sfx: 'ZIP!',
    text: 'A LangGraph agent that researches a question across Google, Bing, Reddit and LinkedIn, picks the Reddit threads worth reading, analyses every source on its own, then synthesises one final answer. Runs on Groq with Bright Data scraping.',
    tags: ['LangGraph', 'Groq', 'Bright Data', 'Pydantic', 'Python'],
    links: [gh('multi-source-research-agent')],
    art: { style: 'web', palette: 'suit', seed: 14 },
  },
  {
    slug: 'safespace',
    title: 'SafeSpace AI Therapist',
    category: 'Agentic AI · Health',
    sfx: 'PHEW!',
    text: 'A mental-health support agent running MedGemma locally through Ollama. A LangGraph tool-calling agent decides when to answer with empathy, find nearby therapists, or place an emergency call through Twilio. FastAPI backend, Streamlit chat.',
    tags: ['LangGraph', 'MedGemma', 'Ollama', 'Twilio', 'FastAPI', 'Streamlit'],
    links: [gh('AI-therapist-agent')],
    art: { style: 'sense', palette: 'spidey', seed: 5 },
  },
  {
    slug: 'mcp-docs',
    title: 'MCP Docs Server',
    category: 'MCP · Dev Tools',
    sfx: 'BZZT!',
    text: 'A Model Context Protocol server that hands AI assistants fresh library docs. It finds documentation with Serper search, cleans pages into text with trafilatura and answers with Groq, all exposed as one get_docs tool through FastMCP.',
    tags: ['FastMCP', 'MCP', 'Serper', 'trafilatura', 'Groq'],
    links: [gh('MCP-server')],
    art: { style: 'web', palette: 'noir', seed: 33 },
  },
  {
    slug: 'visa-automation',
    title: 'AI Visa Processing Automation',
    category: 'Automation',
    sfx: 'WHAM!',
    text: 'An event-driven WhatsApp chatbot built in n8n. It onboards applicants, collects passport documents, extracts their data with LlamaParse and Groq LLM, and tracks cases and payments in Google Sheets, with Twilio status updates.',
    tags: ['n8n', 'Twilio', 'Groq LLM', 'LlamaParse', 'Google Sheets'],
    links: [gh('visa-processing-automation')],
    art: { style: 'skyline', palette: 'spidey', seed: 9 },
  },
  {
    slug: 'curenest',
    title: 'CureNest Global',
    category: 'Web · Live',
    sfx: 'BAM!',
    text: 'A live production website for Cure Nest Global, an exporter and trader of pharmaceutical tablets, capsules and injections. Built with Next.js and TypeScript and deployed on Vercel.',
    tags: ['Next.js', 'TypeScript', 'React', 'Vercel'],
    links: [{ label: 'Live site', href: 'https://curenestglobal.vercel.app' }, gh('CureNest')],
    art: { style: 'burst', palette: 'comic', seed: 17 },
  },
  {
    slug: 'water-tracker',
    title: 'AI Water Tracker',
    category: 'AI · Health',
    sfx: 'SPLASH!',
    text: 'A personal hydration tracker with sign-up and login, quick-log buttons, a 7-day dashboard and AI hydration tips from Llama 3.3 70B through OpenRouter. Streamlit UI, SQLite storage and a FastAPI REST layer.',
    tags: ['Streamlit', 'SQLite', 'FastAPI', 'OpenRouter', 'Llama 3.3'],
    links: [gh('AI-Water-Tracker')],
    art: { style: 'sense', palette: 'suit', seed: 28 },
  },
  {
    slug: 'dam-crack-detection',
    title: 'Underwater Dam Crack Detection',
    category: 'Computer Vision',
    sfx: 'KRAK!',
    text: 'A deep learning model built with TensorFlow and CNNs for high-precision structural anomaly detection, trained with a synthetic data framework in OpenCV that simulates turbid underwater conditions.',
    tags: ['TensorFlow', 'CNNs', 'OpenCV', 'Deep Learning', 'Python'],
    links: [],
    art: { style: 'skyline', palette: 'suit', seed: 5 },
  },
  {
    slug: 'agentic-assistant',
    title: 'Agentic AI Assistant',
    category: 'Agentic AI · Hackathon',
    sfx: 'POW!',
    text: 'A conversational AI assistant built with LangChain and LangGraph for multi-agent coordination and contextual reasoning, on a FastAPI backend with persistent memory across conversations.',
    tags: ['LangChain', 'LangGraph', 'FastAPI', 'Groq LLM', 'Streamlit'],
    links: [],
    art: { style: 'web', palette: 'spidey', seed: 41 },
  },
  {
    slug: 'fetal-health',
    title: 'Fetal Health Classifier',
    category: 'Machine Learning',
    sfx: 'BEEP!',
    text: 'Classifies fetal health from cardiotocography (CTG) readings with Logistic Regression, Random Forest and SVM models, in a Streamlit app where you can switch between models and compare their predictions.',
    tags: ['scikit-learn', 'Random Forest', 'SVM', 'Streamlit', 'Pandas'],
    links: [gh('fetal-health-app')],
    art: { style: 'burst', palette: 'noir', seed: 12 },
  },
]

// The skill percentages are self-assessed: tune them to taste.
export const services = [
  {
    title: 'Languages & Backend',
    items: [['Python', 92], ['FastAPI', 88], ['Flask', 85], ['Streamlit', 85], ['SQL (MySQL / SQLite)', 80]],
    art: { style: 'web', palette: 'noir', seed: 31 },
  },
  {
    title: 'AI & Machine Learning',
    items: [['Deep Learning / CNNs', 90], ['TensorFlow', 87], ['PyTorch', 78], ['OpenCV', 85], ['Generative AI / LLMs', 88]],
    art: { style: 'burst', palette: 'spidey', seed: 12 },
  },
  {
    title: 'Agentic AI & Automation',
    items: [['LangChain', 90], ['LangGraph', 88], ['MCP / FastMCP', 82], ['n8n Automation', 82], ['Ollama / Hugging Face', 80]],
    art: { style: 'sense', palette: 'suit', seed: 33 },
  },
  {
    title: 'Web & Shipping',
    items: [['React / Next.js', 78], ['TypeScript', 75], ['Tailwind CSS', 78], ['Docker', 70], ['Vercel', 82]],
    art: { style: 'skyline', palette: 'spidey', seed: 44 },
  },
  {
    title: 'Tools & Engineering',
    items: [['Data Preprocessing', 90], ['Data Visualization', 85], ['Git / GitHub', 88], ['Twilio / WhatsApp API', 80], ['Linux', 75]],
    art: { style: 'web', palette: 'suit', seed: 41 },
  },
]

// Newspaper clippings + education records, shown as one stacked deck
export const process = [
  {
    no: '01',
    kind: 'Newspaper clipping',
    masthead: ['The Daily Byte', 'Late city edition · Gurugram'],
    stamp: 'Hired!',
    title: 'Machine Learning Intern Joins Adgama Digital',
    sub: 'Adgama Digital – Gurugram, India',
    duration: 'MAR 2026 – JUN 2026',
    bullets: [
      'Architected robust data preprocessing and feature engineering pipelines to cleanse, scale, and transform high-dimensional datasets for predictive models.',
      'Collaborated on building and training machine learning algorithms for production-level analytics, substantially enhancing model prediction accuracy.',
      'Drafted thorough technical documentation outlining system architecture changes and presented analytical metrics to engineering leads.',
    ],
    art: { style: 'skyline', palette: 'comic', seed: 51, w: 1400, h: 1000 },
  },
  {
    no: '02',
    kind: 'Education record 🎓',
    masthead: ['Academy Records', 'Dossier AV-2027 · Classified'],
    stamp: 'In training',
    title: 'Bachelor of Technology (B.Tech) in Computer Science',
    sub: 'Moradabad Institute of Technology (MIT) – AKTU',
    duration: 'Expected: 2027',
    art: { style: 'web', palette: 'comic', seed: 52, w: 1400, h: 1000 },
  },
  {
    no: '03',
    kind: 'Education record 📚',
    masthead: ['Academy Records', 'Dossier AV-2022 · Origin story'],
    stamp: 'Cleared',
    title: 'Jr. High School Diploma – Computer Science Focus',
    sub: 'Sacred Heart Convent School – Chandausi, UP',
    duration: 'Completed: 2022',
    art: { style: 'burst', palette: 'comic', seed: 54, w: 1400, h: 1000 },
  },
]

export const stats = [
  { value: 10, suffix: '+', label: 'Missions completed' },
  { value: 18, suffix: '', label: 'Public repos on GitHub' },
  { value: 25, suffix: '+', label: 'Web powers (tools & frameworks)' },
  { value: 1, suffix: '', label: 'ML internship' },
]

export const achievements = [
  { icon: '📄', text: 'IEEE published researcher' },
  { icon: '🏆', text: 'Core Technical Mentorship Program – Active Participant' },
  { icon: '🚀', text: 'Hackathon Project – Agentic AI Assistant' },
  { icon: '💡', text: 'Production-ready AI Solutions for Real-world Problems' },
  { icon: '🎯', text: 'ML Internship at Adgama Digital, Gurugram' },
]

export const marquee = ['Python', 'FastAPI', 'TensorFlow', 'LangChain', 'LangGraph', 'MCP', 'n8n Automation', 'Groq LLM', 'Ollama', 'Hugging Face', 'OpenCV', 'Generative AI', 'Next.js', 'CNN Models', 'Twilio', 'Production AI']
