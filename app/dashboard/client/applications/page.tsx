'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  FileText, Plus, Eye, Loader2, AlertCircle,
  RefreshCw, Clock, CheckCircle2, X,
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/hooks/useAuth'
import { Badge, Button } from '@/components/ui'
import { useDashCopy } from '@/lib/useDashCopy'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Application {
  id: string
  status: string
  submitted_at: string
  exam_date: string | null
  certifications_catalog: { display_name: string } | null
}

// ─── Constants ────────────────────────────────────────────────────────────────

const COPY = {
  es: {
    nextStep: { pending: 'El equipo revisará tu solicitud', in_review: 'Revisión en curso, te avisaremos', approved: 'Pendiente de programar examen', rejected: 'Contacta con AECOMI para más info', exam_scheduled: 'Prepárate para el examen', exam_passed: 'Certificado en proceso de emisión', certified: 'Certificación emitida' } as Record<string, string>,
    statusOptions: { '': 'Todos los estados', pending: 'Pendiente', in_review: 'En revisión', approved: 'Aprobado', exam_scheduled: 'Examen programado', exam_passed: 'Examen superado', certified: 'Certificado', rejected: 'Rechazado' } as Record<string, string>,
    unknown: 'Error desconocido', title: 'Mis Solicitudes', loading: 'Cargando...', count: (f: number, t: number) => `${f} de ${t} solicitud${t !== 1 ? 'es' : ''}`,
    refresh: 'Actualizar', newApp: 'Nueva solicitud', error: 'Error:', clear: 'Limpiar', emptyTitle: 'No has creado ninguna solicitud', emptyDesc: 'Comienza el proceso de certificación BIM enviando tu primera solicitud.', apply: 'Solicitar certificación', noResults: 'Sin resultados para el filtro seleccionado', viewAll: 'Ver todas mis solicitudes',
    cols: ['Certificación', 'Estado', 'Fecha', 'Próximo paso'], exam: 'Examen:', issued: 'Certificado emitido', view: 'Ver',
  },
  en: {
    nextStep: { pending: 'Our team will review your application', in_review: 'Review in progress, we will notify you', approved: 'Waiting for the exam to be scheduled', rejected: 'Contact AECOMI for more info', exam_scheduled: 'Get ready for the exam', exam_passed: 'Certificate being issued', certified: 'Certification issued' } as Record<string, string>,
    statusOptions: { '': 'All statuses', pending: 'Pending', in_review: 'In review', approved: 'Approved', exam_scheduled: 'Exam scheduled', exam_passed: 'Exam passed', certified: 'Certified', rejected: 'Rejected' } as Record<string, string>,
    unknown: 'Unknown error', title: 'My Applications', loading: 'Loading...', count: (f: number, t: number) => `${f} of ${t} application${t !== 1 ? 's' : ''}`,
    refresh: 'Refresh', newApp: 'New application', error: 'Error:', clear: 'Clear', emptyTitle: "You haven't created any application", emptyDesc: 'Start the BIM certification process by submitting your first application.', apply: 'Apply for certification', noResults: 'No results for the selected filter', viewAll: 'View all my applications',
    cols: ['Certification', 'Status', 'Date', 'Next step'], exam: 'Exam:', issued: 'Certificate issued', view: 'View',
  },
  pt: {
    nextStep: { pending: 'A equipe analisará sua solicitação', in_review: 'Análise em andamento, avisaremos você', approved: 'Aguardando agendamento do exame', rejected: 'Entre em contato com a AECOMI para mais informações', exam_scheduled: 'Prepare-se para o exame', exam_passed: 'Certificado em processo de emissão', certified: 'Certificação emitida' } as Record<string, string>,
    statusOptions: { '': 'Todos os status', pending: 'Pendente', in_review: 'Em análise', approved: 'Aprovado', exam_scheduled: 'Exame agendado', exam_passed: 'Exame aprovado', certified: 'Certificado', rejected: 'Rejeitado' } as Record<string, string>,
    unknown: 'Erro desconhecido', title: 'Minhas Solicitações', loading: 'Carregando...', count: (f: number, t: number) => `${f} de ${t} solicitaç${t !== 1 ? 'ões' : 'ão'}`,
    refresh: 'Atualizar', newApp: 'Nova solicitação', error: 'Erro:', clear: 'Limpar', emptyTitle: 'Você não criou nenhuma solicitação', emptyDesc: 'Comece o processo de certificação BIM enviando sua primeira solicitação.', apply: 'Solicitar certificação', noResults: 'Sem resultados para o filtro selecionado', viewAll: 'Ver todas as minhas solicitações',
    cols: ['Certificação', 'Status', 'Data', 'Próximo passo'], exam: 'Exame:', issued: 'Certificado emitido', view: 'Ver',
  },
}

const STATUS_ORDER = ['', 'pending', 'in_review', 'approved', 'exam_scheduled', 'exam_passed', 'certified', 'rejected']

// ─── Component ────────────────────────────────────────────────────────────────

export default function ClientApplicationsPage() {
  const router = useRouter()
  const { c, dateLocale } = useDashCopy(COPY)
  const { user, loading: authLoading } = useAuth()

  const [allApplications, setAllApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  // ── Auth guard ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (authLoading) return
    if (!user) { router.replace('/auth/signin'); return }
    if (user.role === 'admin') { router.replace('/dashboard/admin'); return }
  }, [user, authLoading, router])

  // ── Fetch ───────────────────────────────────────────────────────────────────
  const fetchApplications = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError('')

    try {
      const { data, error: dbError } = await supabase
        .from('certifications_applications')
        .select(`
          id, status, submitted_at, exam_date,
          certifications_catalog ( display_name )
        `)
        .eq('user_id', user.id)
        .order('submitted_at', { ascending: false })

      if (dbError) throw new Error(dbError.message)
      setAllApplications((data as unknown as Application[]) || [])
    } catch (err: any) {
      setError(err.message || c.unknown)
    } finally {
      setLoading(false)
    }
  }, [user, c.unknown])

  useEffect(() => {
    if (!authLoading && user && user.role !== 'admin') fetchApplications()
  }, [authLoading, user, fetchApplications])

  // ── Filter ──────────────────────────────────────────────────────────────────
  const filtered = useMemo(
    () => allApplications.filter((a) => !statusFilter || a.status === statusFilter),
    [allApplications, statusFilter]
  )

  // ── Guards ──────────────────────────────────────────────────────────────────
  if (authLoading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-pmi-blue animate-spin" />
      </div>
    )
  }
  if (!user || user.role === 'admin') return null

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(dateLocale, { day: '2-digit', month: '2-digit', year: 'numeric' })

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-pmi-dark">{c.title}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {loading
              ? c.loading
              : c.count(filtered.length, allApplications.length)}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start">
          <button
            onClick={fetchApplications}
            disabled={loading}
            className="p-2.5 text-gray-500 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
            title={c.refresh}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            href="/dashboard/client/apply-certification"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-pmi-dark text-white text-sm font-medium rounded-xl hover:bg-pmi-blue transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> {c.newApp}
          </Link>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-100 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div><strong>{c.error}</strong> {error}</div>
        </div>
      )}

      {/* Filter */}
      {!loading && allApplications.length > 0 && (
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pmi-blue/20 focus:border-pmi-blue bg-white text-gray-700"
          >
            {STATUS_ORDER.map((value) => (
              <option key={value} value={value}>{c.statusOptions[value]}</option>
            ))}
          </select>
          {statusFilter && (
            <button
              onClick={() => setStatusFilter('')}
              className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-3.5 h-3.5" /> {c.clear}
            </button>
          )}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-pmi-blue animate-spin" />
          </div>
        ) : allApplications.length === 0 ? (
          /* ── Empty state — no applications at all ── */
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-700 font-semibold mb-1">{c.emptyTitle}</p>
            <p className="text-sm text-gray-400 mb-6 max-w-xs">
              {c.emptyDesc}
            </p>
            <Link
              href="/dashboard/client/apply-certification"
              className="inline-flex items-center gap-2 px-5 py-3 bg-pmi-dark text-white text-sm font-semibold rounded-xl hover:bg-pmi-blue transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" /> {c.apply}
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          /* ── Empty state — filter returned nothing ── */
          <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <FileText className="w-10 h-10 text-gray-200 mb-3" />
            <p className="text-gray-500 text-sm font-medium">{c.noResults}</p>
            <button
              onClick={() => setStatusFilter('')}
              className="mt-3 text-sm text-pmi-blue hover:underline"
            >
              {c.viewAll}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100">
                  <th className="text-left font-semibold text-gray-600 px-5 py-3.5">{c.cols[0]}</th>
                  <th className="text-left font-semibold text-gray-600 px-5 py-3.5">{c.cols[1]}</th>
                  <th className="text-left font-semibold text-gray-600 px-5 py-3.5 hidden sm:table-cell">{c.cols[2]}</th>
                  <th className="text-left font-semibold text-gray-600 px-5 py-3.5 hidden md:table-cell">{c.cols[3]}</th>
                  <th className="text-right font-semibold text-gray-600 px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((app) => {
                  const nextStep = c.nextStep[app.status] ?? ''

                  return (
                    <tr key={app.id} className="hover:bg-gray-50/60 transition-colors">

                      {/* Certification + exam date if scheduled */}
                      <td className="px-5 py-4">
                        <div className="font-medium text-pmi-dark">
                          {app.certifications_catalog?.display_name ?? '—'}
                        </div>
                        {app.exam_date && app.status === 'exam_scheduled' && (
                          <div className="flex items-center gap-1 text-xs text-violet-600 mt-0.5">
                            <Clock className="w-3 h-3" />
                            {c.exam} {formatDate(app.exam_date)}
                          </div>
                        )}
                        {app.status === 'certified' && (
                          <div className="flex items-center gap-1 text-xs text-teal-600 mt-0.5">
                            <CheckCircle2 className="w-3 h-3" /> {c.issued}
                          </div>
                        )}
                      </td>

                      {/* Status badge */}
                      <td className="px-5 py-4">
                        <Badge status={app.status} size="sm" />
                      </td>

                      {/* Date */}
                      <td className="px-5 py-4 text-gray-500 whitespace-nowrap hidden sm:table-cell">
                        {formatDate(app.submitted_at)}
                      </td>

                      {/* Next step */}
                      <td className="px-5 py-4 text-gray-400 text-xs hidden md:table-cell max-w-[180px]">
                        {nextStep}
                      </td>

                      {/* Action */}
                      <td className="px-5 py-4 text-right">
                        <Button variant="outline" size="sm" onClick={() => router.push(`/dashboard/client/applications/${app.id}`)}>
                          <Eye className="w-3.5 h-3.5" /> {c.view}
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  )
}
