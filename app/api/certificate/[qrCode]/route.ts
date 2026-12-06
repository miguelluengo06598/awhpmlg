import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabaseServer'
import { validateQRCode, getCertificateStatus } from '@/lib/qrGenerator'
import { rateLimit, getClientIp } from '@/lib/rateLimit'

// Datos personales: nunca cachear en CDN/navegador compartido ni indexar.
const PRIVATE_HEADERS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }

const CERT_NAMES: Record<string, string> = {
  IDM: 'Information Delivery Manager',
  BDM: 'BIM Design Manager',
  BCM: 'BIM Construction Manager',
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ qrCode: string }> }
) {
  const ip = getClientIp(req)
  if (!(await rateLimit(`cert-verify:${ip}`, 60, 60_000))) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429, headers: PRIVATE_HEADERS })
  }

  try {
    const { qrCode } = await params
    const normalized = qrCode.trim().toUpperCase()

    // Mismo error para formato inválido e inexistente: no revela qué códigos existen.
    const notFound = async () => {
      // Los fallos consumen un cupo más estricto contra enumeración de códigos.
      if (!(await rateLimit(`cert-miss:${ip}`, 20, 60_000))) {
        return NextResponse.json({ error: 'Too many requests.' }, { status: 429, headers: PRIVATE_HEADERS })
      }
      return NextResponse.json({ error: 'Certificate not found.' }, { status: 404, headers: PRIVATE_HEADERS })
    }

    if (!normalized || normalized.length > 40 || !validateQRCode(normalized)) return notFound()

    // Verificación pública: consulta server-side con service_role (RLS activa).
    // Solo campos mínimos: sin email, organización ni puntuación (PII).
    const svc = createServiceClient()
    const { data: cert, error } = await svc
      .from('certificates')
      .select('certification_type, certification_code, full_name, issue_date, expiry_date, status')
      .eq('certification_code', normalized)
      .single()

    if (error || !cert) return notFound()

    const certStatus = getCertificateStatus(cert.expiry_date, cert.status)
    const isActive = certStatus === 'active' || certStatus === 'due'

    return NextResponse.json(
      {
        valid: isActive,
        certificate: {
          fullName: cert.full_name,
          certificationCode: cert.certification_code,
          certificationType: cert.certification_type,
          certificationName: CERT_NAMES[cert.certification_type] ?? cert.certification_type,
          issueDate: cert.issue_date,
          expiryDate: cert.expiry_date ?? null,
          status: certStatus,
          isActive,
        },
      },
      { headers: PRIVATE_HEADERS },
    )
  } catch (error) {
    console.error('[/api/certificate] Error:', error)
    return NextResponse.json({ error: 'Error verificando certificado.' }, { status: 500, headers: PRIVATE_HEADERS })
  }
}
