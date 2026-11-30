import { useLocale } from '../locale'
const EVIDENCE_LABEL = {
  strong: 'Strong evidence',
  moderate: 'Moderate evidence',
  weak: 'Weak evidence',
  conflicting: 'Conflicting evidence',
  none: 'Minimal evidence',
}

export default function EvidenceBadge({ evidence }) {
  const { t } = useLocale()
  const level = EVIDENCE_LABEL[evidence] ? evidence : 'none'
  return <span className={`evidence-badge evidence-${level}`}>{t(EVIDENCE_LABEL[level])}</span>
}
