import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import { useLocale } from '../locale'

export default function ImageWithFallback({
  src,
  alt,
  className,
  fallbackIcon: FallbackIcon = ImageOff,
  fallbackLabel,
  fallbackSrc,
  onImageError,
}) {
  const { t } = useLocale()
  const [failedSrc, setFailedSrc] = useState(null)
  const [failedFallbackSrc, setFailedFallbackSrc] = useState(null)
  const primary = src && failedSrc !== src ? src : null
  const backup = fallbackSrc !== src && fallbackSrc !== failedFallbackSrc ? fallbackSrc : null
  const imageSrc = primary || backup

  if (!imageSrc) {
    return (
      <div className={[className, 'image-fallback'].filter(Boolean).join(' ')}>
        <FallbackIcon size={28} strokeWidth={1.6} aria-hidden="true" />
        <span>{fallbackLabel ?? t('Image unavailable')}</span>
      </div>
    )
  }

  return (
    <img src={imageSrc} alt={alt} className={className} onError={() => {
      if (primary) setFailedSrc(primary)
      else setFailedFallbackSrc(backup)
      onImageError?.()
    }} />
  )
}
