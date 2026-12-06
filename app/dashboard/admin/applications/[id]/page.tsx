'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Loader2, AlertCircle, User, Building2, Phone,
  Globe, FileText, Calendar, CheckCircle2, XCircle, Clock,
  Download, ExternalLink, Award, RefreshCw,
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/hooks/useAuth'
import { Badge, Button } from '@/components/ui'
import { useDashCopy } from '@/lib/useDashCopy'

const COPY = {
  es: {
    notFound: 'Solicitud no encontrada.',
    unknown: 'Error desconocido',
    reasonReq: 'El motivo de rechazo es obligatorio.',
    dateReq: 'Debes seleccionar una fecha para el examen.',
    dlErr: 'No se pudo generar el enlace de descarga.',
    back: 'Volver a solicitudes',
    errorLabel: 'Error:',
    reload: 'Recargar',
    applicantData: 'Datos del solicitante',
    fullName: 'Nombre completo',
    email: 'Email',
    phone: 'Teléfono',
    company: 'Empresa',
    country: 'País',
    years: 'Años de experiencia',
    yearsUnit: 'años',
    appInfo: 'Información de la solicitud',
    certification: 'Certificación',
    submittedOn: 'Fecha de solicitud',
    reviewedOn: 'Fecha de revisión',
    examDate: 'Fecha examen',
    fee: 'Tarifa',
    experience: 'Experiencia profesional',
    education: 'Educación',
    rejectReason: 'Motivo de rechazo',
    notes: 'Notas',
    documents: 'Documentos',
    file: 'archivo',
    files: 'archivos',
    noDocs: 'No hay documentos adjuntos.',
    download: 'Descargar',
    actions: 'Acciones',
    approve: 'Aprobar solicitud',
    schedule: 'Programar examen',
    examDateLabel: 'Fecha del examen',
    confirm: 'Confirmar',
    cancel: 'Cancelar',
    reject: 'Rechazar solicitud',
    rejectLabel: 'Motivo del rechazo',
    rejectPh: 'Describe el motivo...',
    confirmReject: 'Confirmar rechazo',
    noActions: 'No hay acciones disponibles para el estado actual.',
    history: 'Historial',
    sent: 'Solicitud enviada',
    reviewed: 'Revisada',
    examScheduled: 'Examen programado',
    viewAll: 'Ver todas las solicitudes',
    status: { pending: 'Pendiente', in_review: 'En revisión', approved: 'Aprobado', rejected: 'Rechazado', exam_scheduled: 'Examen prog.', exam_passed: 'Examen superado', certified: 'Certificado' } as Record<string, string>,
    docTypes: { cv: 'CV / Currículum', portfolio: 'Portafolio', id_document: 'Documento de identidad', payment_proof: 'Justificante de pago', education: 'Certificado de estudios', experience: 'Carta de experiencia', other: 'Otros' } as Record<string, string>,
  },
  en: {
    notFound: 'Application not found.',
    unknown: 'Unknown error',
    reasonReq: 'The rejection reason is required.',
    dateReq: 'You must select a date for the exam.',
    dlErr: 'Could not generate the download link.',
    back: 'Back to applications',
    errorLabel: 'Error:',
    reload: 'Reload',
    applicantData: 'Applicant details',
    fullName: 'Full name',
    email: 'Email',
    phone: 'Phone',
    company: 'Company',
    country: 'Country',
    years: 'Years of experience',
    yearsUnit: 'years',
    appInfo: 'Application information',
    certification: 'Certification',
    submittedOn: 'Application date',
    reviewedOn: 'Review date',
    examDate: 'Exam date',
    fee: 'Fee',
    experience: 'Professional experience',
    education: 'Education',
    rejectReason: 'Rejection reason',
    notes: 'Notes',
    documents: 'Documents',
    file: 'file',
    files: 'files',
    noDocs: 'No documents attached.',
    download: 'Download',
    actions: 'Actions',
    approve: 'Approve application',
    schedule: 'Schedule exam',
    examDateLabel: 'Exam date',
    confirm: 'Confirm',
    cancel: 'Cancel',
    reject: 'Reject application',
    rejectLabel: 'Reason for rejection',
    rejectPh: 'Describe the reason...',
    confirmReject: 'Confirm rejection',
    noActions: 'No actions available for the current status.',
    history: 'History',
    sent: 'Application submitted',
    reviewed: 'Reviewed',
    examScheduled: 'Exam scheduled',
    viewAll: 'View all applications',
    status: { pending: 'Pending', in_review: 'In review', approved: 'Approved', rejected: 'Rejected', exam_scheduled: 'Exam sched.', exam_passed: 'Exam passed', certified: 'Certified' } as Record<string, string>,
    docTypes: { cv: 'CV / Résumé', portfolio: 'Portfolio', id_document: 'ID document', payment_proof: 'Proof of payment', education: 'Education certificate', experience: 'Experience letter', other: 'Other' } as Record<string, string>,
  },
  pt: {
    notFound: 'Solicitação não encontrada.',
    unknown: 'Erro desconhecido',
    reasonReq: 'O motivo da rejeição é obrigatório.',
    dateReq: 'Você deve selecionar uma data para o exame.',
    dlErr: 'Não foi possível gerar o link de download.',
    back: 'Voltar às solicitações',
    errorLabel: 'Erro:',
    reload: 'Recarregar',
    applicantData: 'Dados do solicitante',
    fullName: 'Nome completo',
    email: 'Email',
    phone: 'Telefone',
    company: 'Empresa',
    country: 'País',
    years: 'Anos de experiência',
    yearsUnit: 'anos',
    appInfo: 'Informações da solicitação',
    certification: 'Certificação',
    submittedOn: 'Data da solicitação',
    reviewedOn: 'Data da análise',
    examDate: 'Data do exame',
    fee: 'Taxa',
    experience: 'Experiência profissional',
    education: 'Formação',
    rejectReason: 'Motivo da rejeição',
    notes: 'Notas',
    documents: 'Documentos',
    file: 'arquivo',
    files: 'arquivos',
    noDocs: 'Não há documentos anexados.',
    download: 'Baixar',
    actions: 'Ações',
    approve: 'Aprovar solicitação',
    schedule: 'Agendar exame',
    examDateLabel: 'Data do exame',
    confirm: 'Confirmar',
    cancel: 'Cancelar',
    reject: 'Rejeitar solicitação',
    rejectLabel: 'Motivo da rejeição',
    rejectPh: 'Descreva o motivo...',
    confirmReject: 'Confirmar rejeição',
    noActions: 'Não há ações disponíveis para o status atual.',
    history: 'Histórico',
    sent: 'Solicitação enviada',
    reviewed: 'Analisada',
    examScheduled: 'Exame agendado',
    viewAll: 'Ver todas as solicitações',
    status: { pending: 'Pendente', in_review: 'Em análise', approved: 'Aprovado', rejected: 'Rejeitado', exam_scheduled: 'Exame agend.', exam_passed: 'Exame aprovado', certified: 'Certificado' } as Record<string, string>,
    docTypes: { cv: 'CV / Currículo', portfolio: 'Portfólio', id_document: 'Documento de identidade', payment_proof: 'Comprovante de pagamento', education: 'Certificado de estudos', experience: 'Carta de experiência', other: 'Outros' } as Record<string, string>,
  },
}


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
  users: {
    first_name: string
    last_name: string
    email: string
    phone: string | null
    company: string | null
    country: string | null
  } | null
  certifications_catalog: {
    display_name: string
    fee: number
    currency: string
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

// ─── Main component ───────────────────────────────────────────────────────────

export default function ApplicationDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const { c, dateLocale } = useDashCopy(COPY)

  const { user, loading: authLoading } = useAuth()

  const [app, setApp] = useState<ApplicationDetail | null>(null)
  const [docs, setDocs] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Action states
  const [actionLoading, setActionLoading] = useState(false)
  const [actionError, setActionError] = useState('')

  // Rejection flow
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  // Exam scheduling flow
  const [showExamForm, setShowExamForm] = useState(false)
  const [examDate, setExamDate] = useState('')

  // ── Auth guard ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (authLoading) return
    if (!user) { router.replace('/auth/signin'); return }
    if (user.role !== 'admin') { router.replace('/dashboard/client'); return }
  }, [user, authLoading, router])

  // ── Load data ───────────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    if (!user || user.role !== 'admin' || !id) return
    setLoading(true)
    setError('')

    try {
      const [appRes, docsRes] = await Promise.all([
        supabase
          .from('certifications_applications')
          .select(`
            id, status, submitted_at, updated_at, reviewed_at, exam_date, notes,
            years_of_experience, professional_experience, education_details,
            users!user_id ( first_name, last_name, email, phone, company, country ),
            certifications_catalog ( display_name, fee, currency )
          `)
          .eq('id', id)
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
    if (!authLoading && user?.role === 'admin') loadData()
  }, [authLoading, user, loadData])

  // ── Actions ─────────────────────────────────────────────────────────────────
  const updateStatus = async (newStatus: string, extra: Record<string, any> = {}) => {
    if (!app) return
    setActionLoading(true)
    setActionError('')

    const payload: Record<string, any> = {
      status: newStatus,
      reviewed_at: new Date().toISOString(),
      reviewed_by: user!.id,
      ...extra,
    }

    const { error: updateError } = await supabase
      .from('certifications_applications')
      .update(payload)
      .eq('id', app.id)

    if (updateError) {
      setActionError(updateError.message)
    } else {
      setApp((prev) => prev ? { ...prev, ...payload } : prev)
      setShowRejectForm(false)
      setShowExamForm(false)
      setRejectReason('')
      setExamDate('')
    }
    setActionLoading(false)
  }

  const handleApprove = () => updateStatus('approved')

  const handleReject = () => {
    if (!rejectReason.trim()) {
      setActionError(c.reasonReq)
      return
    }
    updateStatus('rejected', { notes: rejectReason.trim() })
  }

  const handleScheduleExam = () => {
    if (!examDate) {
      setActionError(c.dateReq)
      return
    }
    updateStatus('exam_scheduled', { exam_date: new Date(examDate).toISOString() })
  }

  // ── Download helper ─────────────────────────────────────────────────────────
  const downloadDoc = async (doc: Document) => {
    const { data, error } = await supabase.storage
      .from('application-documents')
      .createSignedUrl(doc.file_path, 60)

    if (error || !data) {
      setActionError(c.dlErr)
      return
    }
    window.open(data.signedUrl, '_blank')
  }

  const formatBytes = (n: number | null) => {
    if (!n) return ''
    if (n < 1024) return `${n} B`
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
    return `${(n / (1024 * 1024)).toFixed(1)} MB`
  }

  // ── Guards ──────────────────────────────────────────────────────────────────
  if (authLoading || loading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-pmi-blue animate-spin" />
      </div>
    )
  }
  if (!user || user.role !== 'admin') return null

  if (error) {
    return (
      <div className="space-y-6">
        <Link href="/dashboard/admin/applications" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-pmi-dark transition-colors">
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

  const statusLabel = c.status[app.status] ?? app.status
  const fullName = `${app.users?.first_name ?? ''} ${app.users?.last_name ?? ''}`.trim() || app.users?.email || '—'
  const formatDate = (iso: string | null) =>
    iso ? new Date(iso).toLocaleDateString(dateLocale, { day: '2-digit', month: 'long', year: 'numeric' }) : '—'
  const canApprove  = ['pending', 'in_review'].includes(app.status)
  const canReject   = ['pending', 'in_review', 'approved'].includes(app.status)
  const canSchedule = app.status === 'approved'

  return (
    <div className="space-y-8 max-w-4xl">

      {/* Back + header */}
      <div>
        <Link
          href="/dashboard/admin/applications"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-pmi-dark transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> {c.back}
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-pmi-dark">{fullName}</h1>
            <p className="text-sm text-gray-500 mt-1 font-mono">{app.id}</p>
          </div>
          <div className="flex items-center gap-3">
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

      {/* Action error */}
      {actionError && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-100 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          {actionError}
          <button onClick={() => setActionError('')} className="ml-auto text-red-500 hover:text-red-700">
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">

        {/* ── Left column (2/3) ─────────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">

          {/* A) APPLICANT */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-base font-bold text-pmi-dark mb-5 flex items-center gap-2">
              <User className="w-4 h-4 text-pmi-blue" /> {c.applicantData}
            </h2>
            <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <InfoRow label={c.fullName}   value={fullName} />
              <InfoRow label={c.email}             value={app.users?.email ?? '—'} />
              <InfoRow label={c.phone}          value={app.users?.phone ?? '—'} icon={<Phone className="w-3.5 h-3.5 text-gray-400" />} />
              <InfoRow label={c.company}           value={app.users?.company ?? '—'} icon={<Building2 className="w-3.5 h-3.5 text-gray-400" />} />
              <InfoRow label={c.country}              value={app.users?.country ?? '—'} icon={<Globe className="w-3.5 h-3.5 text-gray-400" />} />
              <InfoRow label={c.years} value={app.years_of_experience != null ? `${app.years_of_experience} ${c.yearsUnit}` : '—'} />
            </dl>
          </section>

          {/* B) APPLICATION */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-base font-bold text-pmi-dark mb-5 flex items-center gap-2">
              <Award className="w-4 h-4 text-pmi-blue" /> {c.appInfo}
            </h2>

            <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-4 text-sm mb-6">
              <InfoRow label={c.certification}    value={app.certifications_catalog?.display_name ?? '—'} />
              <InfoRow label={c.submittedOn} value={formatDate(app.submitted_at)} />
              {app.reviewed_at && (
                <InfoRow label={c.reviewedOn} value={formatDate(app.reviewed_at)} />
              )}
              {app.exam_date && (
                <InfoRow label={c.examDate} value={formatDate(app.exam_date)} icon={<Calendar className="w-3.5 h-3.5 text-violet-500" />} />
              )}
              {app.certifications_catalog?.fee && (
                <InfoRow
                  label={c.fee}
                  value={`${app.certifications_catalog.fee.toLocaleString(dateLocale)} ${app.certifications_catalog.currency}`}
                />
              )}
            </dl>

            {app.professional_experience && (
              <div className="mb-5">
                <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{c.experience}</dt>
                <dd className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {app.professional_experience}
                </dd>
              </div>
            )}

            {app.education_details && (
              <div className="mb-5">
                <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{c.education}</dt>
                <dd className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {app.education_details}
                </dd>
              </div>
            )}

            {app.notes && (
              <div>
                <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  {app.status === 'rejected' ? c.rejectReason : c.notes}
                </dt>
                <dd className={`rounded-xl p-4 text-sm whitespace-pre-wrap leading-relaxed ${app.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'}`}>
                  {app.notes}
                </dd>
              </div>
            )}
          </section>

          {/* C) DOCUMENTS */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-base font-bold text-pmi-dark mb-5 flex items-center gap-2">
              <FileText className="w-4 h-4 text-pmi-blue" /> {c.documents}
              <span className="ml-auto text-xs font-normal text-gray-400">{docs.length} {docs.length !== 1 ? c.files : c.file}</span>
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
                    <button
                      onClick={() => downloadDoc(doc)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-pmi-blue bg-pmi-blue/5 hover:bg-pmi-blue/10 rounded-lg transition-colors shrink-0 ml-3"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {c.download}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* ── Right column (1/3) — Actions ──────────────────────────────────── */}
        <div className="space-y-4">
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-6">
            <h2 className="text-base font-bold text-pmi-dark mb-5">{c.actions}</h2>

            <div className="space-y-3">

              {/* APROBAR */}
              {canApprove && !showRejectForm && !showExamForm && (
                <Button variant="success" size="md" fullWidth onClick={handleApprove} disabled={actionLoading} loading={actionLoading}
                  icon={!actionLoading ? <CheckCircle2 className="w-4 h-4" /> : undefined}
                >
                  {c.approve}
                </Button>
              )}

              {/* PROGRAMAR EXAMEN */}
              {canSchedule && !showRejectForm && (
                <>
                  {!showExamForm ? (
                    <button
                      onClick={() => setShowExamForm(true)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-violet-600 text-white text-sm font-semibold rounded-xl hover:bg-violet-700 transition-colors"
                    >
                      <Clock className="w-4 h-4" />
                      {c.schedule}
                    </button>
                  ) : (
                    <div className="space-y-3 p-4 bg-violet-50 border border-violet-100 rounded-xl">
                      <p className="text-sm font-semibold text-violet-800">{c.examDateLabel}</p>
                      <input
                        type="datetime-local"
                        value={examDate}
                        onChange={(e) => setExamDate(e.target.value)}
                        min={new Date().toISOString().slice(0, 16)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-violet-200 focus:outline-none focus:ring-2 focus:ring-violet-300 bg-white"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={handleScheduleExam}
                          disabled={actionLoading || !examDate}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 transition-colors"
                        >
                          {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                          {c.confirm}
                        </button>
                        <button
                          onClick={() => { setShowExamForm(false); setExamDate('') }}
                          className="px-3 py-2 text-sm text-gray-500 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          {c.cancel}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* RECHAZAR */}
              {canReject && !showExamForm && (
                <>
                  {!showRejectForm ? (
                    <Button variant="danger" size="md" fullWidth onClick={() => setShowRejectForm(true)}
                      icon={<XCircle className="w-4 h-4" />}
                    >
                      {c.reject}
                    </Button>
                  ) : (
                    <div className="space-y-3 p-4 bg-red-50 border border-red-100 rounded-xl">
                      <p className="text-sm font-semibold text-red-800">{c.rejectLabel}</p>
                      <textarea
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        rows={3}
                        placeholder={c.rejectPh}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-red-200 focus:outline-none focus:ring-2 focus:ring-red-300 resize-none bg-white"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={handleReject}
                          disabled={actionLoading || !rejectReason.trim()}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                        >
                          {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                          {c.confirmReject}
                        </button>
                        <button
                          onClick={() => { setShowRejectForm(false); setRejectReason('') }}
                          className="px-3 py-2 text-sm text-gray-500 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          {c.cancel}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* No actions available */}
              {!canApprove && !canReject && !canSchedule && (
                <p className="text-sm text-gray-400 text-center py-4">
                  {c.noActions}
                </p>
              )}
            </div>

            {/* Timeline */}
            <div className="mt-6 pt-5 border-t border-gray-100 space-y-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{c.history}</p>
              <TimelineItem
                icon={<FileText className="w-3 h-3" />}
                label={c.sent}
                date={formatDate(app.submitted_at)}
                color="bg-gray-400"
              />
              {app.reviewed_at && (
                <TimelineItem
                  icon={<CheckCircle2 className="w-3 h-3" />}
                  label={`${c.reviewed} · ${statusLabel}`}
                  date={formatDate(app.reviewed_at)}
                  color={app.status === 'rejected' ? 'bg-red-500' : 'bg-green-500'}
                />
              )}
              {app.exam_date && (
                <TimelineItem
                  icon={<Calendar className="w-3 h-3" />}
                  label={c.examScheduled}
                  date={formatDate(app.exam_date)}
                  color="bg-violet-500"
                />
              )}
            </div>

            {/* External link */}
            <div className="mt-5 pt-4 border-t border-gray-100">
              <Link
                href="/dashboard/admin/applications"
                className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-pmi-blue transition-colors"
              >
                <ExternalLink className="w-3 h-3" /> {c.viewAll}
              </Link>
            </div>
          </section>
        </div>

      </div>
    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function InfoRow({
  label,
  value,
  icon,
}: {
  label: string
  value: string
  icon?: React.ReactNode
}) {
  return (
    <div>
      <dt className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</dt>
      <dd className="flex items-center gap-1.5 text-sm font-medium text-pmi-dark">
        {icon}
        {value}
      </dd>
    </div>
  )
}

function TimelineItem({
  icon,
  label,
  date,
  color,
}: {
  icon: React.ReactNode
  label: string
  date: string
  color: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className={`w-5 h-5 rounded-full ${color} flex items-center justify-center text-white shrink-0 mt-0.5`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium text-gray-700">{label}</p>
        <p className="text-xs text-gray-400">{date}</p>
      </div>
    </div>
  )
}
