// All copy and project data. Images are generated `art` specs.

export const profile = [
  { k: 'Alias', v: 'The Code Slinger' },
  { k: 'Role', v: 'AI/ML Engineer' },
  { k: 'Base', v: 'Chandausi, UP' },
  { k: 'Status', v: '🟢 Active & Available' },
  { k: 'Threat Level', v: 'MAXIMUM CREATIVITY' },
]

export const projects = [
  {
    slug: 'visa-automation',
    title: 'AI Visa Processing Automation System',
    category: 'Automation',
    text: 'Designed an end-to-end intelligent automation pipeline using n8n and Twilio to streamline client document collection. Integrated Groq LLM and LlamaParse to automate complex unstructured information extraction and multi-step agentic case management.',
    tags: ['n8n', 'Twilio', 'Groq LLM', 'LlamaParse', 'Google Sheets'],
    links: [{ label: 'GitHub', href: '#' }, { label: 'Demo', href: '#' }],
    art: { style: 'flow', palette: 'ember', seed: 9 },
  },
  {
    slug: 'agentic-assistant',
    title: 'Agentic AI Assistant',
    category: 'Agentic AI',
    text: 'Built an advanced conversational AI assistant leveraging LangChain and LangGraph to enable multi-agent coordination and contextual reasoning. Responsive backend using FastAPI with persistent memory-based user interactions.',
    tags: ['LangChain', 'LangGraph', 'FastAPI', 'Groq LLM', 'Streamlit'],
    links: [{ label: 'GitHub', href: '#' }, { label: 'Demo', href: '#' }],
    art: { style: 'rings', palette: 'violet', seed: 14 },
  },
  {
    slug: 'dam-crack-detection',
    title: 'Underwater Dam Crack Detection',
    category: 'Computer Vision',
    text: 'Implemented a specialized deep learning model using TensorFlow and CNNs for high-precision structural anomaly detection. Built a synthetic data generation framework using OpenCV to simulate turbid underwater conditions.',
    tags: ['TensorFlow', 'CNNs', 'OpenCV', 'Deep Learning', 'Python'],
    links: [{ label: 'GitHub', href: '#' }, { label: 'Details', href: '#' }],
    art: { style: 'ridges', palette: 'bone', seed: 5 },
  },
]

export const services = [
  {
    title: 'Languages & Frameworks',
    items: [['Python', 92], ['FastAPI', 88], ['Flask', 85], ['Streamlit', 82]],
    art: { style: 'rings', palette: 'ink', seed: 31 },
  },
  {
    title: 'AI & Machine Learning',
    items: [['Deep Learning / CNNs', 90], ['TensorFlow', 87], ['OpenCV', 85], ['Generative AI / LLMs', 88]],
    art: { style: 'bauhaus', palette: 'ember', seed: 12 },
  },
  {
    title: 'Agentic AI & Automation',
    items: [['LangChain', 90], ['LangGraph', 85], ['n8n Automation', 82], ['LlamaParse', 80]],
    art: { style: 'flow', palette: 'violet', seed: 33 },
  },
  {
    title: 'Tools & Engineering',
    items: [['Data Preprocessing', 90], ['Data Visualization', 85], ['Git / GitHub', 88], ['WhatsApp API', 78]],
    art: { style: 'spectral', palette: 'ember', seed: 41 },
  },
]

// Newspaper clippings + education records, shown as one stacked deck
export const process = [
  {
    no: '01',
    kind: 'Newspaper clipping',
    title: 'Machine Learning Intern Joins Adgama Digital',
    sub: 'Adgama Digital – Gurugram, India',
    duration: 'MAR 2026 – JUN 2026',
    bullets: [
      'Architected robust data preprocessing and feature engineering pipelines to cleanse, scale, and transform high-dimensional datasets for predictive models.',
      'Collaborated on building and training machine learning algorithms for production-level analytics, substantially enhancing model prediction accuracy.',
      'Drafted thorough technical documentation outlining system architecture changes and presented analytical metrics to engineering leads.',
    ],
    art: { style: 'rings', palette: 'ember', seed: 51, w: 1400, h: 1000 },
  },
  {
    no: '02',
    kind: 'Education record 🎓',
    title: 'Bachelor of Technology (B.Tech) in Computer Science',
    sub: 'Moradabad Institute of Technology (MIT) – AKTU',
    duration: 'Expected: 2027',
    art: { style: 'ridges', palette: 'ember', seed: 52, w: 1400, h: 1000 },
  },
  {
    no: '03',
    kind: 'Education record 📚',
    title: 'Jr. High School Diploma – Computer Science Focus',
    sub: 'Sacred Heart Convent School – Chandausi, UP',
    duration: 'Completed: 2022',
    art: { style: 'eclipse', palette: 'ember', seed: 54, w: 1400, h: 1000 },
  },
]

export const stats = [
  { value: 3, suffix: '+', label: 'Missions' },
  { value: 10, suffix: '+', label: 'Web Powers' },
  { value: 1, suffix: '+', label: 'Internships' },
]

export const achievements = [
  { icon: '🏆', text: 'Core Technical Mentorship Program – Active Participant' },
  { icon: '🚀', text: 'Hackathon Project – Agentic AI Assistant' },
  { icon: '💡', text: 'Production-ready AI Solutions for Real-world Problems' },
  { icon: '🎯', text: 'ML Internship at Adgama Digital, Gurugram' },
]

export const marquee = ['Python', 'FastAPI', 'TensorFlow', 'LangChain', 'LangGraph', 'n8n Automation', 'Groq LLM', 'OpenCV', 'Generative AI', 'CNN Models', 'Data Pipelines', 'Production AI']
