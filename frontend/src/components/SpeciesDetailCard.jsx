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

  return (
    <div className="detail-card" onClick={(event) => event.stopPropagation()}>
      {onClose && (
        <button type="button" className="detail-close" onClick={onClose} aria-label={t("Close")}>
          <X size={18} />
        </button>
      )}

      <span className="detail-badge">
        <PawPrint size={15} strokeWidth={2.25} />
        {t(groupName(species.group))}
      </span>

      <div className="detail-media" aria-hidden="true">
        {shouldLoad && loading ? (
          <div className="detail-media-loading">
            <Loader2 className="spin" size={26} />
          </div>
        ) : (
          <ImageWithFallback
            src={enriched?.image?.url}
            fallbackSrc={speciesImages[speciesKey]}
            alt=""
            className="detail-media-img"
          />
        )}
      </div>

      <div className="detail-scroll">
        <div className="detail-glass">
          <div className="detail-heading">
            <h2>{commonName}</h2>
            {hasText(scientificName) && <p className="detail-scientific">{scientificName}</p>}
          </div>

          {shouldLoad && hasText(description) && (
            <div className="detail-description">
              <p lang={burmeseDescription ? 'my' : 'en'}>{description}</p>
              {burmeseDescription?.source && (
                <div className="detail-sources">
                  <a href={burmeseDescription.source} target="_blank" rel="noreferrer">
                    {t(burmeseDescription.sourceType === 'checklist' ? 'Myanmar mammal checklist' : 'Translated from Wikipedia')} <ExternalLink size={12} />
                  </a>
                  {burmeseDescription.sourceType !== 'checklist' && <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
                    CC BY-SA 4.0 <ExternalLink size={12} />
                  </a>}
                </div>
              )}
            </div>
          )}

          {taxonomy.length > 0 && (
            <div className="detail-stats">
              {taxonomy.map(([label, value]) => (
                <div className="detail-stat" key={label}>
                  <div>
                    <span className="detail-stat-label">{t(label)}</span>
                    <span className="detail-stat-value">{value}</span>
                  </div>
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

          {shouldLoad && loading && (
            <div className="detail-inline-loading">
              <Loader2 className="spin" size={18} /> {t("Loading photo & description…")}
            </div>
          )}

          {shouldLoad && !loading && error && !hasText(description) && (
            <p className="detail-inline-note">{t("Photo and description are temporarily unavailable.")}</p>
          )}

          {shouldLoad && !loading && !error && enriched && (
            <>
              {!hasText(description) && (
                <p className="detail-inline-note">{t("No description available yet.")}</p>
              )}

              {enriched.image?.attribution && (
                <p className="detail-attribution">
                  {t('Photo')}: {enriched.image.attribution}
                  {enriched.image.source ? ` · ${enriched.image.source}` : ''}
                  {enriched.image.license ? ` · ${enriched.image.license}` : ''}
                </p>
              )}

              {Array.isArray(enriched.sources) && enriched.sources.length > 0 && (
                <div className="detail-sources">
                  {enriched.sources.map((source) => (
                    source.url !== burmeseDescription?.source && <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                      {source.name} <ExternalLink size={12} />
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
