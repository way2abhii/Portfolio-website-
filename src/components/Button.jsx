import Icon from './Icon'
import Magnetic from './Magnetic'
import { TLink } from './Transition'

/**
 * Pill button with: liquid fill that grows from the cursor's entry point,
 * rolling label, and a nested "button-in-button" icon island.
 */
export default function Button({ to, href, children, variant = 'solid', icon = 'arrowUpRight', onClick, type = 'button', className = '', magnetic = true, ...rest }) {
  const track = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  const cls = `btn btn--${variant} ${className}`
  const inner = (
    <>
      <span className="btn__fill" />
      <span className="btn__label">
        <span data-text={children}>{children}</span>
      </span>
      {icon && (
        <span className="btn__icon">
          <Icon name={icon} size={16} />
          <Icon name={icon} size={16} />
        </span>
      )}
    </>
  )

  let el
  if (to) el = (<TLink to={to} className={cls} onMouseEnter={track} onMouseLeave={track} {...rest}>{inner}</TLink>)
  else if (href) el = (<a href={href} className={cls} onMouseEnter={track} onMouseLeave={track} {...rest}>{inner}</a>)
  else el = (<button type={type} className={cls} onClick={onClick} onMouseEnter={track} onMouseLeave={track} {...rest}>{inner}</button>)

  return magnetic ? <Magnetic strength={0.22}>{el}</Magnetic> : el
}

export function RollText({ children, className = '' }) {
  return (
    <span className={`roll ${className}`}>
      <span data-text={children}>{children}</span>
    </span>
  )
}
