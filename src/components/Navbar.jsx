import { useEffect, useState } from 'react'
import { useCartStore } from '../store/useCartStore'

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Menu', href: '#menu' },
  { label: 'Contact', href: '#contact' },
]

function CartIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <path d="M6 6h15l-1.5 8.5a2 2 0 0 1-2 1.5H9a2 2 0 0 1-2-1.6L5 3H2" />
      <path d="M9 20h.01" />
      <path d="M18 20h.01" />
    </svg>
  )
}

function MenuIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  )
}

function CloseIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </svg>
  )
}

function NavLink({ href, label, onClick }) {
  return (
    <a href={href} onClick={onClick} className="nav-link">
      {label}
    </a>
  )
}

function CartButton() {
  const itemCount = useCartStore((state) => state.itemCount)

  return (
    <button type="button" aria-label={`Open cart with ${itemCount} items`} className="cart-button">
      <CartIcon className="icon" />
      {itemCount > 0 && <span className="cart-badge">{itemCount > 99 ? '99+' : itemCount}</span>}
    </button>
  )
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className={`navbar ${isScrolled ? 'navbar-scrolled' : ''}`}>
      <nav className="navbar-inner">
        <a href="#home" className="brand" aria-label="Jeevan Bakery home">
          <span className="brand-mark">JB</span>
          <span className="brand-text">
            <span>Jeevan Bakery</span>
            <small>Fastfoods</small>
          </span>
        </a>

        <div className="desktop-links">
          {navLinks.map((link) => (
            <NavLink key={link.href} {...link} />
          ))}
        </div>

        <div className="nav-actions">
          <CartButton />
          <button
            type="button"
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((current) => !current)}
            className="menu-button"
          >
            {isOpen ? <CloseIcon className="icon" /> : <MenuIcon className="icon" />}
          </button>
        </div>
      </nav>

      <div className={`mobile-panel ${isOpen ? 'mobile-panel-open' : ''}`}>
        <div className="mobile-links">
          {navLinks.map((link) => (
            <NavLink key={link.href} {...link} onClick={() => setIsOpen(false)} />
          ))}
        </div>
      </div>
    </header>
  )
}
