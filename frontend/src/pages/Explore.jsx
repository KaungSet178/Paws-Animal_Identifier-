import { useLocale, getBurmeseName } from '../locale'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import SpeciesCard from '../components/SpeciesCard'
import SpeciesDetailModal from '../components/SpeciesDetailModal'
import BackToTop from '../components/BackToTop'
import { GROUP_META, GROUP_ORDER } from '../orderMeta'
import speciesData from '../data/species.json'
import useScrollReveal from '../useScrollReveal'

const GROUP_COUNTS = speciesData.reduce((acc, item) => {
  acc[item.group] = (acc[item.group] || 0) + 1
  return acc
}, {})

const TABS = GROUP_ORDER.filter((key) => GROUP_COUNTS[key])

function normalizeSearch(value = '') {
  return value.trim().normalize().toLowerCase().replace(/[’‘]/g, "'")
}

export default function Explore() {
  const { t } = useLocale()
  const [searchParams, setSearchParams] = useSearchParams()
  const paramGroup = searchParams.get('group') || 'all'
  const activeGroup = TABS.includes(paramGroup) ? paramGroup : 'all'

  const [searchText, setSearchText] = useState('')
  const [selectedKey, setSelectedKey] = useState(null)

  const handleGroupChange = (groupKey) => {
    const next = new URLSearchParams(searchParams)
    if (groupKey === 'all') {
      next.delete('group')
    } else {
      next.set('group', groupKey)
    }
    setSearchParams(next, { replace: true })
  }

  const handleClearFilters = () => {
    setSearchText('')
    if (activeGroup !== 'all') {
      handleGroupChange('all')
    }
  }

  const filteredSpecies = useMemo(() => {
    const query = normalizeSearch(searchText)
    return speciesData.filter((item) => {
      const matchesGroup = activeGroup === 'all' || item.group === activeGroup
      const matchesQuery =
        !query ||
        [getBurmeseName(item.key), item.commonName, item.scientificName, item.family]
          .some((name) => normalizeSearch(name).includes(query))
      return matchesGroup && matchesQuery
    })
  }, [activeGroup, searchText])

  useScrollReveal([])

  return (
    <div className="page explore-page">
      <header className="explore-hero reveal">
        <p className="explore-hero-greeting">
          <span>{t("Hello, Explorer")}</span>
          <span className="explore-hero-wave" aria-hidden="true">👋</span>
        </p>
        <h1 className="explore-hero-title">
          {t("Explore the")}{' '}
          <span className="explore-hero-accent">{t("Catalogue")}</span>
        </h1>
        <p className="explore-hero-sub">
          {t("Browse the Myanmar mammal identifier catalogue.")} ({speciesData.length} {t("species")})
        </p>
      </header>

      <div className="explore-toolbar">
        <div className="explore-search-row">
          <div className="explore-search-wrap">
            <div className="explore-search">
              <Search className="explore-search-icon" size={18} aria-hidden="true" />
              <input
                type="text"
                placeholder={t("Search by name...")}
                aria-label={t("Search by name...")}
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
              />
              {searchText && (
                <button
                  type="button"
                  className="explore-search-clear"
                  onClick={() => setSearchText('')}
                  aria-label={t("Clear search")}
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
          <p className="explore-result-count" aria-live="polite">
            <strong>{filteredSpecies.length}</strong> {t("species")}
          </p>
        </div>

        <div className="explore-tabs" role="tablist" aria-label={t("Mammals")}>
          <button
            type="button"
            role="tab"
            aria-selected={activeGroup === 'all'}
            className={activeGroup === 'all' ? 'explore-tab active' : 'explore-tab'}
            onClick={() => handleGroupChange('all')}
          >
            <span>{t('All')}</span>
            <span className="explore-tab-count">{speciesData.length}</span>
          </button>
          {TABS.map((key) => (
            <button
              type="button"
              role="tab"
              aria-selected={activeGroup === key}
              key={key}
              className={activeGroup === key ? 'explore-tab active' : 'explore-tab'}
              onClick={() => handleGroupChange(key)}
            >
              <span>{t(GROUP_META[key].name)}</span>
              <span className="explore-tab-count">{GROUP_COUNTS[key]}</span>
            </button>
          ))}
        </div>
      </div>

      {filteredSpecies.length > 0 ? (
        <div className="species-grid">
          {filteredSpecies.map((item) => (
            <SpeciesCard
              key={item.key}
              species={item}
              onLearnMore={setSelectedKey}
            />
          ))}
        </div>
      ) : (
        <div className="explore-empty">
          <Search size={28} strokeWidth={1.6} aria-hidden="true" />
          <p>{t("No species match the current filters.")}</p>
          <button type="button" className="secondary-button" onClick={handleClearFilters}>
            {t("Clear filters")}
          </button>
        </div>
      )}

      {selectedKey && (
        <SpeciesDetailModal
          speciesList={filteredSpecies}
          initialKey={selectedKey}
          onClose={() => setSelectedKey(null)}
        />
      )}

      <BackToTop />
    </div>
  )
}
