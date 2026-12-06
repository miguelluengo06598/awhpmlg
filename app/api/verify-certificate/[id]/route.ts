import { NextRequest, NextResponse } from 'next/server'
import { getCertificate, getCertificationName } from '@/lib/certificateService'
import { rateLimit, getClientIp } from '@/lib/rateLimit'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const PRIVATE_HEADERS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const ip = getClientIp(req)
  if (!(await rateLimit(`cert-id:${ip}`, 60, 60_000))) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429, headers: PRIVATE_HEADERS })
  }

  try {
    const { id } = await params
    if (!UUID_RE.test(id?.trim() ?? '')) {
      return NextResponse.json({ error: 'ID de certificado requerido.' }, { status: 400, headers: PRIVATE_HEADERS })
    }

    const cert = await getCertificate(id.trim())

    return NextResponse.json({
      valid: cert.isValid,
      certificate: {
        fullName: cert.full_name,
        certificationCode: cert.certification_code,
        certificationType: cert.certification_type,
        certificationName: getCertificationName(cert.certification_type as 'IDM' | 'BDM' | 'BCM'),
        // organization y examScore omitidos: PII fuera de la verificación pública.
        issueDate: cert.issue_date,
        expiryDate: cert.expiry_date ?? null,
        status: cert.status,
        isActive: cert.isValid,
      },
    }, { headers: PRIVATE_HEADERS })
  } catch {
    return NextResponse.json({ error: 'Certificado no encontrado.' }, { status: 404, headers: PRIVATE_HEADERS })
  }
}
