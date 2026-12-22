import { useId } from 'react'
import { site, socials } from '../config/site'
import Button, { RollText } from './Button'
import { Clock } from './Header'
import Magnetic from './Magnetic'
import VariableWord from './VariableWord'
import Icon from './Icon'
import SpiderMark from './SpiderMark'
import WebCorner from './WebCorner'
import { scrollTo } from '../lib/lenis'

export function OrbLink({ href = `mailto:${site.email}`, text = 'Send a signal' }) {
  const ring = `${text} • ${text} • `
  const id = `orb${useId().replace(/:/g, '')}`
  return (
    <Magnetic strength={0.3}>
      <a href={href} className="orb" data-cursor="Let’s team up">
        <svg viewBox="0 0 200 200" className="orb__ring" aria-hidden="true">
          <defs>
            <path id={id} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
          </defs>
          <text>
            <textPath href={`#${id}`}>{ring}</textPath>
          </text>
        </svg>
        <span className="orb__core">
          <SpiderMark size={46} weight={4} />
        </span>
      </a>
    </Magnetic>
  )
}

// No backend: the form composes an email in the visitor's mail app.
function onSubmit(e) {
  e.preventDefault()
  const f = new FormData(e.currentTarget)
  const subject = f.get('brief') || 'Mission brief'
  const body = `${f.get('message')}\n\n— ${f.get('name')} (${f.get('email')})`
  window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export default function Footer() {
  return (
    <footer className="ftr" id="contact" data-theme="dark">
      <WebCorner corner="tr" seed={21} rings={9} />
      <section className="ftr__cta wrap">
        <span className="eyebrow">(07) Spider Signal — light the signal to reach me</span>
        <h2 className="ftr__title" data-split>
          Let's <em className="serif">team up!</em> 🕸
        </h2>
        <div className="ftr__cta-row">
          <p className="ftr__lede" data-reveal>
            I'm always excited to collaborate on AI/ML missions, discuss new opportunities, or just have a conversation about cutting-edge technology. Send a signal my way!
          </p>
          <OrbLink />
        </div>

        <form className="cf" onSubmit={onSubmit} data-reveal>
          <label><span>Your Name</span><input name="name" required autoComplete="name" /></label>
          <label><span>Your Email</span><input name="email" type="email" required autoComplete="email" /></label>
          <label className="cf__wide"><span>Mission Brief</span><input name="brief" /></label>
          <label className="cf__wide"><span>Message</span><textarea name="message" rows="4" required /></label>
          <Button type="submit" variant="solid">Shoot web 🕸</Button>
        </form>
      </section>

      <div className="ftr__grid wrap">
        <div className="ftr__col ftr__col--wide">
          <span className="ftr__label">📧 Email</span>
          <a className="ftr__mail" href={`mailto:${site.email}`}>
            <RollText>{site.email}</RollText>
          </a>
          <a className="ftr__phone" href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}>📱 {site.phone}</a>
        </div>
        <div className="ftr__col">
          <span className="ftr__label">📍 Location</span>
          <div className="ftr__office">
            <span>{site.location}</span>
            <Clock />
          </div>
        </div>
        <div className="ftr__col">
          <span className="ftr__label">Sitemap</span>
          {site.nav.map((n) => (
            <a key={n.to} href={n.to} className="ftr__link"><RollText>{n.label}</RollText></a>
          ))}
        </div>
        <div className="ftr__col">
          <span className="ftr__label">🕸 Web of links</span>
          {socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="ftr__link"><RollText>{s.label}</RollText></a>
          ))}
          <span className="ftr__handle">{site.github.label}</span>
        </div>
      </div>

      <VariableWord text={site.wordmark} className="ftr__word" />

      <div className="ftr__base wrap">
        <span>Designed & Built with 🕸 by {site.name} • {new Date().getFullYear()}</span>
        <span className="ftr__coords">“{site.quote}”</span>
        <button className="ftr__top" onClick={() => scrollTo(0, { duration: 2.2 })}>
          <RollText>Back to top</RollText>
          <Icon name="arrowUpRight" size={14} className="ftr__top-ico" />
        </button>
      </div>

      {/* 🕷 shh. A tiny spider in the very bottom corner keeps a secret. */}
      <p className="secret">
        <span className="secret__spider">
          <span className="secret__thread" />
          <SpiderMark size={9} weight={5} />
        </span>
        <span className="secret__msg">Special thanks to my Sharvari, who made me this ♥</span>
      </p>
    </footer>
  )
}
