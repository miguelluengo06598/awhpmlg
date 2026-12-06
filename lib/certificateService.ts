import QRCode from 'qrcode'
import { createServiceClient } from './supabaseServer'
import { getCertificationName, getCertificateStatus } from './qrGenerator'
import { randomAlphanumeric } from './secureRandom'
import { certificateUrl } from './siteUrl'

export interface CreateCertificateInput {
  certification_type: 'IDM' | 'BDM' | 'BCM'
  email: string
  full_name: string
  organization?: string
  exam_score?: number
  expiry_date?: string
  issued_by_admin_id: string
}

function generateCertificationCode(type: string): string {
  const year = new Date().getFullYear()
  // 8 símbolos alfanuméricos con CSPRNG → ~41 bits de entropía (36^8 ≈ 2.8e12),
  // frente a los 4 dígitos (10 000 valores) predecibles del generador anterior.
  // Los códigos antiguos de 4 dígitos siguen validando (validateQRCode acepta
  // [A-Z0-9]+), por lo que no requiere migración de datos.
  const random = randomAlphanumeric(8)
  return `${type}-${year}-${random}`
}

// QR vectorial (SVG) generado al vuelo: nítido a cualquier tamaño y sin guardar
// ninguna URL ni imagen en base de datos (el dominio puede cambiar sin reemitir).
export async function buildQRImage(url: string): Promise<string> {
  const svg = await QRCode.toString(url, {
    errorCorrectionLevel: 'H',
    type: 'svg',
    margin: 2,
    width: 512,
    color: { dark: '#000000', light: '#FFFFFF' },
  })
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}

export async function createCertificate(input: CreateCertificateInput, origin?: string) {
  const id = crypto.randomUUID()
  const certification_code = generateCertificationCode(input.certification_type)

  const svc = createServiceClient()
  const { data: cert, error } = await svc
    .from('certificates')
    .insert({
      id,
      certification_type: input.certification_type,
      email: input.email.toLowerCase().trim(),
      full_name: input.full_name.trim(),
      certification_code,
      // Solo la ruta relativa: el origen se resuelve al mostrar/generar el QR.
      qr_code: `/certificate/${certification_code}`,
      qr_data: null,
      organization: input.organization?.trim() || null,
      exam_score: input.exam_score ?? null,
      expiry_date: input.expiry_date || null,
      issued_by_admin: input.issued_by_admin_id,
      status: 'active',
    })
    .select('id, certification_code')
    .single()

  if (error) throw error
  const verifyUrl = certificateUrl(cert.certification_code, origin)
  return {
    id: cert.id as string,
    certification_code: cert.certification_code as string,
    qr_code: verifyUrl,
    qr_data: await buildQRImage(verifyUrl),
  }
}

/** Código público de un certificado a partir de su UUID (para redirecciones). */
export async function getCertificateCodeById(id: string): Promise<string | null> {
  const svc = createServiceClient()
  const { data } = await svc.from('certificates').select('certification_code').eq('id', id).single()
  return data?.certification_code ?? null
}

export async function getCertificate(certificateId: string) {
  const svc = createServiceClient()
  const { data: cert, error } = await svc
    .from('certificates')
    .select('id, certification_type, certification_code, full_name, issue_date, expiry_date, status')
    .eq('id', certificateId)
    .single()

  if (error || !cert) throw new Error('Certificate not found')

  const status = getCertificateStatus(cert.expiry_date, cert.status)

  return { ...cert, status, isValid: status === 'active' || status === 'due' }
}

export async function getCertificatesByEmail(email: string) {
  const svc = createServiceClient()
  const { data, error } = await svc
    .from('certificates')
    .select('id, certification_type, certification_code')
    .eq('email', email.toLowerCase().trim())
    .eq('status', 'active')
    .is('user_id', null)

  if (error) throw error
  return data ?? []
}

export async function assignCertificatesToUser(email: string, userId: string) {
  const pending = await getCertificatesByEmail(email)
  if (pending.length === 0) return 0

  const svc = createServiceClient()
  const { error } = await svc
    .from('certificates')
    .update({ user_id: userId })
    .in('id', pending.map((c) => c.id))

  if (error) throw error
  return pending.length
}

export { getCertificationName }
