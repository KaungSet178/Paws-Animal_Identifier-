import { useLocale } from '../locale'
import { Link } from 'react-router-dom'
import { PawPrint } from 'lucide-react'
import Wordmark from './Wordmark'

const YEAR = new Date().getFullYear()

export default function Footer() {
  const { t } = useLocale()
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="footer-brand-mark">
            <span className="footer-logo">
              <PawPrint size={40} strokeWidth={2} />
            </span>
            <Wordmark className="footer-brand-name" />
          </div>
          <p className="footer-tagline">
            {t("A field guide that helps you identify Myanmar’s wild mammals from what you can safely observe, powered by an explainable Prolog reasoning engine.")}
          </p>
          <p className="footer-note">{t("Always keep a safe distance. Never approach, feed, or handle wild animals.")}</p>
        </div>

        <nav className="footer-columns" aria-label={t("Footer")}>
          <div className="footer-column">
            <h3>{t("Identify")}</h3>
            <Link to="/identify">{t("Start an identification")}</Link>
          </div>

          <div className="footer-column">
            <h3>{t("Data Sources")}</h3>
            <a href="https://www.inaturalist.org" target="_blank" rel="noreferrer">
              iNaturalist
            </a>
            <a href="https://www.wikipedia.org" target="_blank" rel="noreferrer">
              Wikipedia
            </a>
            <a href="https://www.gbif.org" target="_blank" rel="noreferrer">
              GBIF
            </a>
          </div>
        </nav>
      </div>

      <div className="footer-bottom">
        <span>&copy; {YEAR} <Wordmark /></span>
        <span>{t("For educational use. Not a substitute for professional wildlife advice.")}</span>
      </div>
    </footer>
  )
}
