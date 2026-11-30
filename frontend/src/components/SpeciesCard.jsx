import { useLocale } from '../locale'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Loader2, PawPrint } from 'lucide-react'
import ImageWithFallback from './ImageWithFallback'
import { groupName } from '../orderMeta'
import { getSpeciesCardImage } from '../api'
import speciesImages from '../data/species-images.json'

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0
}

// Photos come from a pre-generated map (scripts/enrich-images.mjs). Anything not
// in that map is resolved live once the card scrolls into view, through a
// concurrency-limited queue so the grid never bursts the enrichment endpoint.
export default function SpeciesCard({ species, onLearnMore, className }) {
  const { t, speciesName } = useLocale()
  const bundledImage = speciesImages[species.key] || null
  const [imageUrl, setImageUrl] = useState(bundledImage)
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [bundledImageFailed, setBundledImageFailed] = useState(false)
  const cardRef = useRef(null)

  useEffect(() => {
    const node = cardRef.current
    if (!node || visible || bundledImage) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [visible, bundledImage])

  useEffect(() => {
    if ((!visible && !bundledImageFailed) || (bundledImage && !bundledImageFailed)) return undefined
    let active = true
    setLoading(true)
    getSpeciesCardImage(species.key)
      .then((url) => {
        if (active) setImageUrl(url)
      })
      .catch(() => {
        if (active) setImageUrl(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [visible, bundledImage, bundledImageFailed, species.key])

  const displayName = speciesName(species.key, species.commonName || species.key)

  return (
    <article className={['species-card', className].filter(Boolean).join(' ')} ref={cardRef}>
      <div className="species-card-media">
        {hasText(species.group) && (
          <span className="species-card-badge">{t(groupName(species.group))}</span>
        )}
        {loading && !imageUrl ? (
          <div className="species-card-image species-card-image-loading">
            <Loader2 className="spin" size={22} />
          </div>
        ) : (
          <ImageWithFallback
            src={imageUrl}
            alt={displayName}
            className="species-card-image"
            fallbackIcon={PawPrint}
            fallbackLabel={t('Photo unavailable')}
            onImageError={() => {
              if (imageUrl === bundledImage) setBundledImageFailed(true)
            }}
          />
        )}
      </div>

      <div className="species-card-body">
        <h3>{displayName}</h3>
        {hasText(species.scientificName) && (
          <p className="species-scientific-name">{species.scientificName}</p>
        )}
      </div>

      <div className="species-card-footer">
        {hasText(species.family) && (
          <span className="species-card-family">{species.family}</span>
        )}
        <button
          type="button"
          className="species-card-button"
          onClick={() => onLearnMore(species.key)}
          aria-label={`${t('Learn More')}: ${displayName}`}
        >
          <span>{t('Learn More')}</span>
          <ArrowRight size={15} className="species-card-arrow" aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}
