import { createContext, useContext, useEffect, useState } from 'react'
import messages from './data/my.json'
import questions from './data/questions-my.json'
import speciesNames from './data/species-my.json'
import speciesTraits from './data/species-traits-my.json'

const Locale = createContext(null)

export function LocaleProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('paws-language') === 'my' ? 'my' : 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem('paws-language', language)
    } catch {
      // The current selection works even when storage is unavailable.
    }
  }, [language])

  const t = (english) => language === 'my' ? messages[english] ?? english : english
  const questionText = (question) => language === 'my' ? questions[question.id]?.text ?? question.text : question.text
  const traitLabel = (id, fallback) => language === 'my' ? questions[id]?.label ?? fallback : fallback
  const optionText = (id, value, fallback) => language === 'my'
    ? questions[id]?.options?.[value] ?? (value === 'unknown' ? t('Not sure') : fallback)
    : fallback
  const speciesName = (key, fallback) => language === 'my' ? speciesNames[key] ?? fallback : fallback
  const speciesTraitLabel = (id, fallback) => language === 'my'
    ? speciesTraits[id]?.label ?? questions[id]?.label ?? fallback
    : fallback
  const speciesTraitValue = (id, value, fallback) => language === 'my'
    ? speciesTraits[id]?.values?.[value] ?? questions[id]?.options?.[value] ?? fallback
    : fallback

  return (
    <Locale.Provider value={{
      language,
      setLanguage,
      t,
      questionText,
      traitLabel,
      optionText,
      speciesName,
      speciesTraitLabel,
      speciesTraitValue,
    }}>
      {children}
    </Locale.Provider>
  )
}

export function useLocale() {
  return useContext(Locale)
}

export function getBurmeseName(key) {
  return speciesNames[key] ?? ''
}
