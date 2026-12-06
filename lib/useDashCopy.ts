'use client'

import { useDashboardLocale } from './useDashboardLocale'
import type { Locale } from './locale'

/**
 * Textos del panel por idioma. Cada pantalla declara su objeto { es, en, pt } y
 * recibe el del idioma activo (cookie NEXT_LOCALE, igual que el selector del shell).
 * `dateLocale` sirve para toLocaleDateString / toLocaleString.
 */
export function useDashCopy<T>(copy: Record<Locale, T>) {
  const { locale } = useDashboardLocale()
  const dateLocale = locale === 'es' ? 'es-ES' : locale === 'pt' ? 'pt-BR' : 'en-GB'
  return { c: copy[locale], locale, dateLocale }
}
