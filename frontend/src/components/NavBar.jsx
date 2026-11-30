import { useLocale } from '../locale'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { PawPrint } from 'lucide-react'
import Wordmark from './Wordmark'

export default function NavBar() {
  const { t, language, setLanguage } = useLocale()
  const { pathname } = useLocation()

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="navbar-logo">
          <PawPrint size={22} strokeWidth={2.25} />
        </span>
        <Wordmark />
      </Link>
      <div className="navbar-links">
        <Link to="/identify" className={pathname.startsWith('/identify') ? 'nav-link active' : 'nav-link'}>{t("Identify")}</Link>
        <NavLink to="/explore" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>{t("Explore")}</NavLink>
        <select className="language-switch" aria-label={t('Language')} value={language}
          onChange={(event) => setLanguage(event.target.value)}>
          <option value="en" lang="en">English</option>
          <option value="my" lang="my">မြန်မာ</option>
        </select>
      </div>
    </nav>
  )
}
