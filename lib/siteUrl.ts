// Origen canónico del sitio para construir URLs de verificación (QR, enlaces).
// Prioriza NEXT_PUBLIC_APP_URL; si no está definido usa el origen de la petición
// (servidor) o del navegador. No hay dominio fijo en el código.

function clean(raw: string | undefined | null): string | null {
  if (!raw) return null
  try {
    const u = new URL(raw.trim())
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null
    return u.origin
  } catch {
    return null
  }
}

export function getSiteOrigin(fallbackOrigin?: string): string {
  const fromEnv = clean(process.env.NEXT_PUBLIC_APP_URL)
  if (fromEnv) return fromEnv
  const fallback = clean(fallbackOrigin)
  if (fallback) return fallback
  if (typeof window !== 'undefined') return window.location.origin
  return ''
}

export function certificateUrl(code: string, fallbackOrigin?: string): string {
  return `${getSiteOrigin(fallbackOrigin)}/certificate/${encodeURIComponent(code)}`
}
