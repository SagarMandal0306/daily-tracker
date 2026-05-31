import Link from 'next/link'

const navLinks = [
  { href: '/', label: 'Dashboard', icon: '⚡' },
  { href: '/trackers/new', label: 'New Tracker', icon: '+' },
]

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">◆</span>
        <span className="navbar-title">Solo Leveling</span>
      </div>
      <div className="navbar-links">
        {navLinks.map((link) => (
          <Link key={link.href} href={link.href} className="navbar-link">
            <span className="navbar-link-icon">{link.icon}</span>
            <span>{link.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}
