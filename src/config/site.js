// ─────────────────────────────────────────────────────────────
//  SITE CONFIG — personal details for the portfolio.
// ─────────────────────────────────────────────────────────────
export const site = {
  name: 'Abhinav Varshney',
  wordmark: 'ABHINAV.V',
  alias: 'The Code Slinger',
  catchphrase: 'Your friendly neighbourhood AI/ML engineer',
  tagline: 'AI/ML Engineer • Web Slinger • Code Avenger',
  heroWords: ['AI/ML Engineer', 'Web Slinger', 'Agent Builder', 'Code Avenger'],
  quote: 'With great code comes great responsibility',
  email: 'abhinavvarshney3005@gmail.com',
  phone: '+91 9528775774',
  location: 'Chandausi, Uttar Pradesh, India',
  timezone: 'Asia/Kolkata',
  // `repos` is shown on the Mission Files end card; update it when you publish more
  github: { label: 'github.com/way2abhii', href: 'https://github.com/way2abhii', repos: 18 },
  linkedin: { label: 'in/abhinav-varshney', href: 'https://www.linkedin.com/in/abhinav-varshney-b23370293/' },
  nav: [
    { label: 'Wall', to: '#hero', art: { style: 'skyline', palette: 'spidey', seed: 11 } },
    { label: 'Case File', to: '#about', art: { style: 'web', palette: 'noir', seed: 4 } },
    { label: 'Powers', to: '#skills', art: { style: 'sense', palette: 'suit', seed: 7 } },
    { label: 'Missions', to: '#projects', art: { style: 'burst', palette: 'spidey', seed: 9 } },
    { label: 'Clippings', to: '#experience', art: { style: 'skyline', palette: 'comic', seed: 71 } },
    { label: 'Signal', to: '#contact', art: { style: 'sense', palette: 'spidey', seed: 2 } },
  ],
}

export const socials = [
  { label: 'GitHub', href: site.github.href },
  { label: 'LinkedIn', href: site.linkedin.href },
]
