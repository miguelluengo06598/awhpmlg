import { notFound, redirect } from 'next/navigation'
import { getCertificateCodeById } from '@/lib/certificateService'

// Ruta heredada: los QR ya impresos apuntan a /verify-certificate/{uuid}.
// Redirige a la página pública unificada /certificate/{código}.
export const metadata = { robots: { index: false, follow: false } }

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function VerifyCertificateRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!UUID_RE.test(id)) notFound()
  const code = await getCertificateCodeById(id)
  if (!code) notFound()
  redirect(`/certificate/${encodeURIComponent(code)}`)
}
