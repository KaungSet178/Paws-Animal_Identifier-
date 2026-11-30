import { useLocale } from '../locale'
import { useEffect, useRef, useState } from 'react'
import { X, ExternalLink, Loader2, PawPrint } from 'lucide-react'
import ImageWithFallback from './ImageWithFallback'
import { groupName } from '../orderMeta'
import { getSpeciesDetail } from '../api'
import speciesImages from '../data/species-images.json'
import burmeseDescriptions from '../data/species-descriptions-my.json'

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0
}

export default function SpeciesDetailCard({ species, shouldLoad = true, onClose }) {
  const { t, language, speciesName, speciesTraitLabel, speciesTraitValue } = useLocale()
  const speciesKey = species.key
  const [enriched, setEnriched] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const requestRef = useRef(0)

  useEffect(() => {
    if (!shouldLoad) return undefined

    const requestId = requestRef.current + 1
    requestRef.current = requestId

    setEnriched(null)
    setLoading(true)
    setError('')

    getSpeciesDetail(speciesKey)
      .then((data) => {
        if (requestRef.current === requestId) setEnriched(data)
      })
      .catch((requestError) => {
        if (requestRef.current !== requestId) return
        setError(requestError.message)
      })
      .finally(() => {
        if (requestRef.current === requestId) {
          setLoading(false)
        }
      })

    return () => {
      if (requestRef.current === requestId) {
        requestRef.current += 1
      }
    }
  }, [speciesKey, shouldLoad])

  const commonName = speciesName(speciesKey, enriched?.commonName || species.commonName || species.key)
  const scientificName = enriched?.scientificName || species.scientificName
  const burmeseDescription = language === 'my' ? burmeseDescriptions[speciesKey] : null
  const description = burmeseDescription?.text || enriched?.description?.text
  const traits = Array.isArray(species.traits) ? species.traits : []

  const taxonomy = [
    ['Order', species.order],
    ['Family', species.family],
    ['Genus', species.genus],
  ].filter(([, value]) => hasText(value))

  const bundledImage = speciesImages[speciesKey] || null
  const primaryImage = enriched?.image?.url || bundledImage
  const primarySourceUrl =
    burmeseDescription?.source ||
    (Array.isArray(enriched?.sources) && enriched.sources[0]?.url) ||
    null

  return (
    <div className="detail-card" onClick={(event) => event.stopPropagation()}>
      {onClose && (
        <button type="button" className="detail-close" onClick={onClose} aria-label={t("Close")}>
          <X size={17} />
        </button>
      )}

      <div className="detail-media">
        <span className="detail-badge">
          <PawPrint size={13} strokeWidth={2.25} aria-hidden="true" />
          <span>{t(groupName(species.group))}</span>
        </span>

        {shouldLoad && loading && !primaryImage ? (
          <div className="detail-media-loading">
            <Loader2 className="spin" size={26} />
          </div>
        ) : (
          <ImageWithFallback
            src={primaryImage}
            fallbackSrc={bundledImage}
            alt={commonName}
            className="detail-media-img"
            fallbackIcon={PawPrint}
            fallbackLabel={t('Photo unavailable')}
          />
        )}
      </div>

      <div className="detail-body">
        <div className="detail-heading">
          <h2>{commonName}</h2>
          {hasText(scientificName) && (
            <p className="detail-scientific">
              <PawPrint size={13} strokeWidth={2.2} aria-hidden="true" />
              <span>{scientificName}</span>
            </p>
          )}
        </div>

        <div className="detail-content">
          {shouldLoad && (
            <div className="detail-description-block">
              <p className="detail-section-label">{t('Description')}</p>
              {hasText(description) ? (
                <p className="detail-description" lang={burmeseDescription ? 'my' : 'en'}>
                  {description}
                </p>
              ) : loading ? (
                <div className="detail-inline-loading">
                  <Loader2 className="spin" size={16} /> {t("Loading photo & description…")}
                </div>
              ) : error ? (
                <p className="detail-inline-note">{t("Photo and description are temporarily unavailable.")}</p>
              ) : (
                <p className="detail-inline-note">{t("No description available yet.")}</p>
              )}
            </div>
          )}

          {taxonomy.length > 0 && (
            <div className="detail-stats">
              {taxonomy.map(([label, value]) => (
                <div className="detail-stat" key={label}>
                  <span className="detail-stat-label">{t(label)}</span>
                  <span className="detail-stat-value">{value}</span>
                </div>
              ))}
            </div>
          )}

          {traits.length > 0 && (
            <div className="detail-traits">
              <p className="detail-traits-title">{t("How to recognise it")}</p>
              <dl className="detail-traits-grid">
                {traits.map((trait) => (
                  <div
                    className="detail-trait"
                    key={(trait.id || trait.label) + (trait.valueKey || trait.value)}
                  >
                    <dt>{trait.id ? speciesTraitLabel(trait.id, trait.label) : trait.label}</dt>
                    <dd>
                      {trait.id && trait.valueKey
                        ? speciesTraitValue(trait.id, trait.valueKey, trait.value)
                        : trait.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {shouldLoad && enriched?.image?.attribution && (
            <p className="detail-attribution">
              {t('Photo')}: {enriched.image.attribution}
              {enriched.image.source ? ` · ${enriched.image.source}` : ''}
              {enriched.image.license ? ` · ${enriched.image.license}` : ''}
            </p>
          )}
        </div>

        <div className="detail-footer">
          <div className="detail-footer-meta">
            <span className="detail-footer-label">{t(groupName(species.group))}</span>
            {shouldLoad && (burmeseDescription?.source || enriched?.sources?.length > 0) ? (
              <div className="detail-sources">
                {burmeseDescription?.source && (
                  <a href={burmeseDescription.source} target="_blank" rel="noreferrer">
                    {t(burmeseDescription.sourceType === 'checklist' ? 'Myanmar mammal checklist' : 'Translated from Wikipedia')}
                  </a>
                )}
                {burmeseDescription?.source && burmeseDescription.sourceType !== 'checklist' && (
                  <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
                    CC BY-SA 4.0
                  </a>
                )}
                {Array.isArray(enriched?.sources) && enriched.sources.map((source) => (
                  source.url !== burmeseDescription?.source && (
                    <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                      {source.name}
                    </a>
                  )
                ))}
              </div>
            ) : (
              <span className="detail-footer-value">{species.family || species.order}</span>
            )}
          </div>

          {primarySourceUrl ? (
            <a
              href={primarySourceUrl}
              target="_blank"
              rel="noreferrer"
              className="detail-action-circle"
              aria-label={t('Learn More')}
              title={t('Learn More')}
            >
              <ExternalLink size={16} />
            </a>
          ) : (
            <span className="detail-action-circle detail-action-static" aria-hidden="true">
              <PawPrint size={16} />
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
