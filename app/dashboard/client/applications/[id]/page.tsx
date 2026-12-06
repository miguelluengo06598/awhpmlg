'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Loader2, AlertCircle, FileText, Award,
  Clock, CheckCircle2, XCircle, Calendar, Download,
  RefreshCw, Info,
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/hooks/useAuth'
import { Badge, Button } from '@/components/ui'
import { useDashCopy } from '@/lib/useDashCopy'

const COPY = {
  es: {
    notFound: 'Solicitud no encontrada.', unknown: 'Error desconocido', dlError: 'No se pudo generar el enlace de descarga. Inténtalo de nuevo.', back: 'Volver a mis solicitudes', errorLabel: 'Error:', application: 'Solicitud', reload: 'Recargar', downloadCert: 'Descargar certificado',
    info: ['Fecha solicitud', 'Última actualiz.', 'Fecha examen', 'Años experiencia'], years: 'años', myInfo: 'Mi información', experience: 'Experiencia profesional', education: 'Educación', myDocs: 'Mis documentos', file: 'archivo', files: 'archivos', noDocs: 'No hay documentos adjuntos a esta solicitud.', download: 'Descargar', rejectReason: 'Motivo del rechazo',
    docTypes: { cv: 'CV / Currículum', portfolio: 'Portafolio', id_document: 'Documento de identidad', payment_proof: 'Justificante de pago', education: 'Certificado de estudios', experience: 'Carta de experiencia', other: 'Otros' } as Record<string, string>,
    b: {
      pendingTitle: 'Tu solicitud está siendo revisada', pendingBody: 'Hemos recibido tu solicitud. El equipo AECOMI la revisará en los próximos días laborables y recibirás una notificación con el resultado.',
      reviewTitle: 'Tu solicitud está en revisión activa', reviewBody: 'El equipo AECOMI está evaluando tu candidatura y documentación. Te contactaremos pronto.',
      approvedTitle: '¡Solicitud aprobada!', approvedBody: 'Tu candidatura ha sido aprobada. El siguiente paso es inscribirte al examen. Nos pondremos en contacto para programar la fecha.',
      rejectedTitle: 'Solicitud rechazada', reason: 'Motivo:', rejectedBody: 'Tu solicitud no ha sido aprobada en esta ocasión. Contacta con AECOMI para más información.',
      examTitle: 'Tu examen está programado', examBody: (d: string, m: number) => `Fecha: ${d}. Duración: ${m} minutos. Prepárate revisando los requisitos de la certificación.`, examBodyNoDate: 'Tu examen ha sido programado. Recibirás los detalles por email.',
      passedTitle: '¡Has superado el examen!', passedBody: 'Enhorabuena. Tu certificado está siendo emitido. Te notificaremos cuando esté disponible para descargar.',
      certifiedTitle: '¡Certificado emitido!', certifiedBody: 'Tu certificación AECOMI está disponible. Puedes descargarlo a continuación.',
      statusPrefix: 'Estado:', unknownBody: 'Contacta con AECOMI para más información sobre tu solicitud.',
    },
  },
  en: {
    notFound: 'Application not found.', unknown: 'Unknown error', dlError: 'Could not generate the download link. Please try again.', back: 'Back to my applications', errorLabel: 'Error:', application: 'Application', reload: 'Reload', downloadCert: 'Download certificate',
    info: ['Application date', 'Last updated', 'Exam date', 'Years of experience'], years: 'years', myInfo: 'My information', experience: 'Professional experience', education: 'Education', myDocs: 'My documents', file: 'file', files: 'files', noDocs: 'There are no documents attached to this application.', download: 'Download', rejectReason: 'Reason for rejection',
    docTypes: { cv: 'CV / Résumé', portfolio: 'Portfolio', id_document: 'ID document', payment_proof: 'Proof of payment', education: 'Education certificate', experience: 'Experience letter', other: 'Other' } as Record<string, string>,
    b: {
      pendingTitle: 'Your application is being reviewed', pendingBody: 'We have received your application. The AECOMI team will review it within the next business days and you will receive a notification with the result.',
      reviewTitle: 'Your application is under active review', reviewBody: 'The AECOMI team is evaluating your candidacy and documentation. We will contact you soon.',
      approvedTitle: 'Application approved!', approvedBody: 'Your application has been approved. The next step is to register for the exam. We will contact you to schedule the date.',
      rejectedTitle: 'Application rejected', reason: 'Reason:', rejectedBody: 'Your application has not been approved on this occasion. Contact AECOMI for more information.',
      examTitle: 'Your exam is scheduled', examBody: (d: string, m: number) => `Date: ${d}. Duration: ${m} minutes. Get ready by reviewing the certification requirements.`, examBodyNoDate: 'Your exam has been scheduled. You will receive the details by email.',
      passedTitle: 'You passed the exam!', passedBody: 'Congratulations. Your certificate is being issued. We will notify you when it is available to download.',
      certifiedTitle: 'Certificate issued!', certifiedBody: 'Your AECOMI certification is available. You can download it below.',
      statusPrefix: 'Status:', unknownBody: 'Contact AECOMI for more information about your application.',
    },
  },
  pt: {
    notFound: 'Solicitação não encontrada.', unknown: 'Erro desconhecido', dlError: 'Não foi possível gerar o link de download. Tente novamente.', back: 'Voltar às minhas solicitações', errorLabel: 'Erro:', application: 'Solicitação', reload: 'Recarregar', downloadCert: 'Baixar certificado',
    info: ['Data da solicitação', 'Última atualização', 'Data do exame', 'Anos de experiência'], years: 'anos', myInfo: 'Minhas informações', experience: 'Experiência profissional', education: 'Formação', myDocs: 'Meus documentos', file: 'arquivo', files: 'arquivos', noDocs: 'Não há documentos anexados a esta solicitação.', download: 'Baixar', rejectReason: 'Motivo da rejeição',
    docTypes: { cv: 'CV / Currículo', portfolio: 'Portfólio', id_document: 'Documento de identidade', payment_proof: 'Comprovante de pagamento', education: 'Certificado de estudos', experience: 'Carta de experiência', other: 'Outros' } as Record<string, string>,
    b: {
      pendingTitle: 'Sua solicitação está sendo analisada', pendingBody: 'Recebemos sua solicitação. A equipe AECOMI a analisará nos próximos dias úteis e você receberá uma notificação com o resultado.',
      reviewTitle: 'Sua solicitação está em análise ativa', reviewBody: 'A equipe AECOMI está avaliando sua candidatura e documentação. Entraremos em contato em breve.',
      approvedTitle: 'Solicitação aprovada!', approvedBody: 'Sua candidatura foi aprovada. O próximo passo é se inscrever no exame. Entraremos em contato para agendar a data.',
      rejectedTitle: 'Solicitação rejeitada', reason: 'Motivo:', rejectedBody: 'Sua solicitação não foi aprovada desta vez. Entre em contato com a AECOMI para mais informações.',
      examTitle: 'Seu exame está agendado', examBody: (d: string, m: number) => `Data: ${d}. Duração: ${m} minutos. Prepare-se revisando os requisitos da certificação.`, examBodyNoDate: 'Seu exame foi agendado. Você receberá os detalhes por email.',
      passedTitle: 'Você foi aprovado no exame!', passedBody: 'Parabéns. Seu certificado está sendo emitido. Avisaremos quando estiver disponível para download.',
      certifiedTitle: 'Certificado emitido!', certifiedBody: 'Sua certificação AECOMI está disponível. Você pode baixá-la abaixo.',
      statusPrefix: 'Status:', unknownBody: 'Entre em contato com a AECOMI para mais informações sobre sua solicitação.',
    },
  },
}

type Copy = (typeof COPY)['es']



// ─── Types ────────────────────────────────────────────────────────────────────

interface ApplicationDetail {
  id: string
  status: string
  submitted_at: string
  updated_at: string
  reviewed_at: string | null
  exam_date: string | null
  notes: string | null
  years_of_experience: number | null
  professional_experience: string | null
  education_details: string | null
  certificate_url: string | null
  certifications_catalog: {
    display_name: string
    fee: number
    currency: string
    exam_duration_minutes: number
  } | null
}

interface Document {
  id: string
  document_type: string
  file_name: string
  file_path: string
  file_size: number | null
  status: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

// ─── Status banner config ─────────────────────────────────────────────────────

function getStatusBanner(app: ApplicationDetail, c: Copy, dateLocale: string): {
  icon: React.ReactNode
  title: string
  body: string
  bg: string
  border: string
} {
  const examStr = app.exam_date
    ? new Date(app.exam_date).toLocaleDateString(dateLocale, {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      })
    : ''

  const maps: Record<string, ReturnType<typeof getStatusBanner>> = {
    pending: {
      icon: <Clock className="w-5 h-5 text-orange-500" />,
      title: c.b.pendingTitle,
      body: c.b.pendingBody,
      bg: 'bg-orange-50', border: 'border-orange-100',
    },
    in_review: {
      icon: <Info className="w-5 h-5 text-blue-500" />,
      title: c.b.reviewTitle,
      body: c.b.reviewBody,
      bg: 'bg-blue-50', border: 'border-blue-100',
    },
    approved: {
      icon: <CheckCircle2 className="w-5 h-5 text-green-600" />,
      title: c.b.approvedTitle,
      body: c.b.approvedBody,
      bg: 'bg-green-50', border: 'border-green-100',
    },
    rejected: {
      icon: <XCircle className="w-5 h-5 text-red-500" />,
      title: c.b.rejectedTitle,
      body: app.notes ? `${c.b.reason} ${app.notes}` : c.b.rejectedBody,
      bg: 'bg-red-50', border: 'border-red-100',
    },
    exam_scheduled: {
      icon: <Calendar className="w-5 h-5 text-violet-600" />,
      title: c.b.examTitle,
      body: examStr
        ? c.b.examBody(examStr, app.certifications_catalog?.exam_duration_minutes ?? 90)
        : c.b.examBodyNoDate,
      bg: 'bg-violet-50', border: 'border-violet-100',
    },
    exam_passed: {
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
      title: c.b.passedTitle,
      body: c.b.passedBody,
      bg: 'bg-emerald-50', border: 'border-emerald-100',
    },
    certified: {
      icon: <Award className="w-5 h-5 text-teal-600" />,
      title: c.b.certifiedTitle,
      body: c.b.certifiedBody,
      bg: 'bg-teal-50', border: 'border-teal-100',
    },
  }

  return maps[app.status] ?? {
    icon: <Info className="w-5 h-5 text-gray-500" />,
    title: `${c.b.statusPrefix} ${app.status}`,
    body: c.b.unknownBody,
    bg: 'bg-gray-50', border: 'border-gray-200',
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ClientApplicationDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const { c, dateLocale } = useDashCopy(COPY)

  const { user, loading: authLoading } = useAuth()

  const [app, setApp] = useState<ApplicationDetail | null>(null)
  const [docs, setDocs] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloadError, setDownloadError] = useState('')

  // ── Auth guard ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (authLoading) return
    if (!user) { router.replace('/auth/signin'); return }
    if (user.role === 'admin') { router.replace('/dashboard/admin'); return }
  }, [user, authLoading, router])

  // ── Load data ───────────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    if (!user || !id) return
    setLoading(true)
    setError('')

    try {
      const [appRes, docsRes] = await Promise.all([
        supabase
          .from('certifications_applications')
          .select(`
            id, status, submitted_at, updated_at, reviewed_at, exam_date,
            notes, years_of_experience, professional_experience, education_details,
            certificate_url,
            certifications_catalog ( display_name, fee, currency, exam_duration_minutes )
          `)
          .eq('id', id)
          .eq('user_id', user.id)   // security: only own data
          .single(),

        supabase
          .from('documents')
          .select('id, document_type, file_name, file_path, file_size, status')
          .eq('application_id', id)
          .is('deleted_at', null)
          .order('created_at', { ascending: true }),
      ])

      if (appRes.error) {
        if (appRes.error.code === 'PGRST116') {
          setError(c.notFound)
        } else {
          throw new Error(appRes.error.message)
        }
        return
      }

      setApp(appRes.data as unknown as ApplicationDetail)
      setDocs((docsRes.data as unknown as Document[]) || [])
    } catch (err: any) {
      setError(err.message || c.unknown)
    } finally {
      setLoading(false)
    }
  }, [user, id, c.notFound, c.unknown])

  useEffect(() => {
    if (!authLoading && user && user.role !== 'admin') loadData()
  }, [authLoading, user, loadData])

  // ── Download ────────────────────────────────────────────────────────────────
  const downloadDoc = async (doc: Document) => {
    setDownloadError('')
    const { data, error } = await supabase.storage
      .from('application-documents')
      .createSignedUrl(doc.file_path, 60)

    if (error || !data) {
      setDownloadError(c.dlError)
      return
    }
    window.open(data.signedUrl, '_blank')
  }

  // ── Guards ──────────────────────────────────────────────────────────────────
  if (authLoading || loading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-pmi-blue animate-spin" />
      </div>
    )
  }
  if (!user || user.role === 'admin') return null

  if (error) {
    return (
      <div className="space-y-6">
        <Link
          href="/dashboard/client/applications"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-pmi-dark transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> {c.back}
        </Link>
        <div className="flex items-start gap-3 p-5 rounded-2xl bg-red-50 border border-red-100 text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <strong>{c.errorLabel}</strong> {error}
          </div>
        </div>
      </div>
    )
  }

  if (!app) return null

  const banner = getStatusBanner(app, c, dateLocale)

  const formatDate = (iso: string | null) =>
    iso
      ? new Date(iso).toLocaleDateString(dateLocale, { day: '2-digit', month: 'long', year: 'numeric' })
      : '—'

  const formatBytes = (n: number | null) => {
    if (!n) return ''
    if (n < 1024) return `${n} B`
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
    return `${(n / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="space-y-8 max-w-3xl">

      {/* Back + header */}
      <div>
        <Link
          href="/dashboard/client/applications"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-pmi-dark transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> {c.back}
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-pmi-dark">
              {app.certifications_catalog?.display_name ?? c.application}
            </h1>
            <p className="text-sm text-gray-400 mt-1 font-mono">{app.id}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge status={app.status} />
            <button
              onClick={loadData}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title={c.reload}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Download error */}
      {downloadError && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-100 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {downloadError}
        </div>
      )}

      {/* A) STATUS / NEXT STEPS */}
      <section className={`rounded-2xl border p-6 ${banner.bg} ${banner.border}`}>
        <div className="flex items-start gap-3">
          <div className="shrink-0 mt-0.5">{banner.icon}</div>
          <div>
            <h2 className="text-base font-bold text-pmi-dark mb-1">{banner.title}</h2>
            <p className="text-sm text-gray-700 leading-relaxed">{banner.body}</p>
          </div>
        </div>

        {/* Certificate download if certified */}
        {app.status === 'certified' && app.certificate_url && (
          <a
            href={app.certificate_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white text-sm font-semibold rounded-xl hover:bg-teal-700 transition-colors"
          >
            <Download className="w-4 h-4" /> {c.downloadCert}
          </a>
        )}
      </section>

      {/* Info row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <InfoCard label={c.info[0]}   value={formatDate(app.submitted_at)} />
        <InfoCard label={c.info[1]}  value={formatDate(app.updated_at)} />
        {app.exam_date && (
          <InfoCard label={c.info[2]} value={formatDate(app.exam_date)} highlight />
        )}
        {app.years_of_experience != null && (
          <InfoCard label={c.info[3]} value={`${app.years_of_experience} ${c.years}`} />
        )}
      </div>

      {/* B) MI INFORMACIÓN */}
      {(app.professional_experience || app.education_details) && (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
          <h2 className="text-base font-bold text-pmi-dark flex items-center gap-2">
            <FileText className="w-4 h-4 text-pmi-blue" /> {c.myInfo}
          </h2>

          {app.professional_experience && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                {c.experience}
              </p>
              <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                {app.professional_experience}
              </div>
            </div>
          )}

          {app.education_details && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                {c.education}
              </p>
              <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                {app.education_details}
              </div>
            </div>
          )}
        </section>
      )}

      {/* C) MIS DOCUMENTOS */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-base font-bold text-pmi-dark mb-5 flex items-center gap-2">
          <FileText className="w-4 h-4 text-pmi-blue" /> {c.myDocs}
          <span className="ml-auto text-xs font-normal text-gray-400">
            {docs.length} {docs.length !== 1 ? c.files : c.file}
          </span>
        </h2>

        {docs.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">{c.noDocs}</p>
        ) : (
          <ul className="space-y-2">
            {docs.map((doc) => (
              <li
                key={doc.id}
                className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-pmi-blue" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-pmi-dark truncate">{doc.file_name}</p>
                    <p className="text-xs text-gray-400">
                      {c.docTypes[doc.document_type] ?? doc.document_type}
                      {doc.file_size ? ` · ${formatBytes(doc.file_size)}` : ''}
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => downloadDoc(doc)}
                  icon={<Download className="w-3.5 h-3.5" />}
                >
                  {c.download}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* D) Rejection notes (shown separately if rejected and notes exist) */}
      {app.status === 'rejected' && app.notes && (
        <section className="bg-red-50 border border-red-100 rounded-2xl p-6">
          <h2 className="text-base font-bold text-red-800 mb-3 flex items-center gap-2">
            <XCircle className="w-4 h-4" /> {c.rejectReason}
          </h2>
          <p className="text-sm text-red-700 leading-relaxed whitespace-pre-wrap">{app.notes}</p>
        </section>
      )}

    </div>
  )
}

// ─── Sub-component ────────────────────────────────────────────────────────────

function InfoCard({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl p-4 ${highlight ? 'bg-violet-50 border border-violet-100' : 'bg-gray-50'}`}>
      <p className={`text-xs font-semibold uppercase tracking-wider mb-1 ${highlight ? 'text-violet-500' : 'text-gray-400'}`}>
        {label}
      </p>
      <p className={`text-sm font-semibold ${highlight ? 'text-violet-800' : 'text-pmi-dark'}`}>
        {value}
      </p>
    </div>
  )
}
