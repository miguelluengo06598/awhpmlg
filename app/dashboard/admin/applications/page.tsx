'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  FileText, Eye, Loader2, RefreshCw, AlertCircle,
  Search, ChevronLeft, ChevronRight, X,
} from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/hooks/useAuth'
import { Badge, Button } from '@/components/ui'
import { useDashCopy } from '@/lib/useDashCopy'

const COPY = {
  es: { statusOptions: { '': 'Todos los estados', pending: 'Pendiente', in_review: 'En revisión', approved: 'Aprobado', exam_scheduled: 'Examen programado', exam_passed: 'Examen superado', certified: 'Certificado', rejected: 'Rechazado' } as Record<string, string>, unknown: 'Error desconocido', title: 'Solicitudes', loading: 'Cargando...', count: (f: number, t: number) => `${f} de ${t} solicitudes`, refresh: 'Actualizar', error: 'Error:', search: 'Buscar por nombre o email...', none: 'No hay solicitudes todavía', noResults: 'Sin resultados para los filtros aplicados', clear: 'Limpiar filtros', cols: ['Solicitante', 'Email', 'Certificación', 'Estado', 'Exp.', 'Fecha'], years: 'años', view: 'Ver', page: (p: number, t: number, n: number) => `Página ${p} de ${t} · ${n} resultados` },
  en: { statusOptions: { '': 'All statuses', pending: 'Pending', in_review: 'In review', approved: 'Approved', exam_scheduled: 'Exam scheduled', exam_passed: 'Exam passed', certified: 'Certified', rejected: 'Rejected' } as Record<string, string>, unknown: 'Unknown error', title: 'Applications', loading: 'Loading...', count: (f: number, t: number) => `${f} of ${t} applications`, refresh: 'Refresh', error: 'Error:', search: 'Search by name or email...', none: 'No applications yet', noResults: 'No results for the applied filters', clear: 'Clear filters', cols: ['Applicant', 'Email', 'Certification', 'Status', 'Exp.', 'Date'], years: 'years', view: 'View', page: (p: number, t: number, n: number) => `Page ${p} of ${t} · ${n} results` },
  pt: { statusOptions: { '': 'Todos os status', pending: 'Pendente', in_review: 'Em análise', approved: 'Aprovado', exam_scheduled: 'Exame agendado', exam_passed: 'Exame aprovado', certified: 'Certificado', rejected: 'Rejeitado' } as Record<string, string>, unknown: 'Erro desconhecido', title: 'Solicitações', loading: 'Carregando...', count: (f: number, t: number) => `${f} de ${t} solicitações`, refresh: 'Atualizar', error: 'Erro:', search: 'Buscar por nome ou email...', none: 'Ainda não há solicitações', noResults: 'Sem resultados para os filtros aplicados', clear: 'Limpar filtros', cols: ['Solicitante', 'Email', 'Certificação', 'Status', 'Exp.', 'Data'], years: 'anos', view: 'Ver', page: (p: number, t: number, n: number) => `Página ${p} de ${t} · ${n} resultados` },
}


// ─── Types ────────────────────────────────────────────────────────────────────

interface Application {
  id: string
  status: string
  submitted_at: string
  years_of_experience: number | null
  users: { first_name: string; last_name: string; email: string } | null
  certifications_catalog: { display_name: string } | null
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_ORDER = ['', 'pending', 'in_review', 'approved', 'exam_scheduled', 'exam_passed', 'certified', 'rejected']

const PAGE_SIZE = 15

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminApplicationsPage() {
  const router = useRouter()
  const { c, dateLocale } = useDashCopy(COPY)
  const { user, loading: authLoading } = useAuth()

  const [allApplications, setAllApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  // Pagination
  const [page, setPage] = useState(1)

  // ── Auth guard ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (authLoading) return
    if (!user) { router.replace('/auth/signin'); return }
    if (user.role !== 'admin') { router.replace('/dashboard/client'); return }
  }, [user, authLoading, router])

  // ── Fetch ───────────────────────────────────────────────────────────────────
  const fetchApplications = useCallback(async () => {
    if (!user || user.role !== 'admin') return
    setLoading(true)
    setError('')

    try {
      const { data, error: dbError } = await supabase
        .from('certifications_applications')
        .select(`
          id, status, submitted_at, years_of_experience,
          users!user_id ( first_name, last_name, email ),
          certifications_catalog ( display_name )
        `)
        .order('submitted_at', { ascending: false })
        .limit(500)

      if (dbError) throw new Error(dbError.message)

      const rows = (data as unknown as Application[]) || []
      setAllApplications(rows)
    } catch (err: any) {
      const msg = err.message || c.unknown
      console.error('AdminApplications:', msg)
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [user, c.unknown])

  useEffect(() => {
    if (!authLoading && user?.role === 'admin') fetchApplications()
  }, [authLoading, user, fetchApplications])

  // Reset page when filters change
  useEffect(() => { setPage(1) }, [search, statusFilter])

  // ── Filtering ───────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return allApplications.filter((app) => {
      const name = `${app.users?.first_name ?? ''} ${app.users?.last_name ?? ''}`.toLowerCase()
      const email = (app.users?.email ?? '').toLowerCase()
      const matchesSearch = !q || name.includes(q) || email.includes(q)
      const matchesStatus = !statusFilter || app.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [allApplications, search, statusFilter])

  // ── Pagination ──────────────────────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // ── Guards ──────────────────────────────────────────────────────────────────
  if (authLoading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-pmi-blue animate-spin" />
      </div>
    )
  }
  if (!user || user.role !== 'admin') return null

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(dateLocale, { day: '2-digit', month: '2-digit', year: 'numeric' })

  const fullName = (app: Application) =>
    `${app.users?.first_name ?? ''} ${app.users?.last_name ?? ''}`.trim() || app.users?.email || '—'

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-pmi-dark">{c.title}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {loading ? c.loading : c.count(filtered.length, allApplications.length)}
          </p>
        </div>
        <button
          onClick={fetchApplications}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50 self-start"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {c.refresh}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-100 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div><strong>{c.error}</strong> {error}</div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={c.search}
            className="w-full pl-9 pr-9 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pmi-blue/20 focus:border-pmi-blue"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Status dropdown */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pmi-blue/20 focus:border-pmi-blue bg-white text-gray-700"
        >
          {STATUS_ORDER.map((value) => (
            <option key={value} value={value}>{c.statusOptions[value]}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-pmi-blue animate-spin" />
          </div>
        ) : paginated.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <FileText className="w-12 h-12 text-gray-200 mb-3" />
            <p className="text-gray-500 font-medium">
              {allApplications.length === 0
                ? c.none
                : c.noResults}
            </p>
            {(search || statusFilter) && (
              <button
                onClick={() => { setSearch(''); setStatusFilter('') }}
                className="mt-3 text-sm text-pmi-blue hover:underline"
              >
                {c.clear}
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100">
                  <th className="text-left font-semibold text-gray-600 px-5 py-3.5">{c.cols[0]}</th>
                  <th className="text-left font-semibold text-gray-600 px-5 py-3.5 hidden md:table-cell">{c.cols[1]}</th>
                  <th className="text-left font-semibold text-gray-600 px-5 py-3.5">{c.cols[2]}</th>
                  <th className="text-left font-semibold text-gray-600 px-5 py-3.5">{c.cols[3]}</th>
                  <th className="text-left font-semibold text-gray-600 px-5 py-3.5 hidden lg:table-cell">{c.cols[4]}</th>
                  <th className="text-left font-semibold text-gray-600 px-5 py-3.5 hidden sm:table-cell">{c.cols[5]}</th>
                  <th className="text-right font-semibold text-gray-600 px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginated.map((app) => {
                  return (
                    <tr key={app.id} className="hover:bg-gray-50/60 transition-colors">
                      {/* Name */}
                      <td className="px-5 py-4">
                        <div className="font-medium text-pmi-dark">{fullName(app)}</div>
                        <div className="text-xs text-gray-400 md:hidden">{app.users?.email ?? ''}</div>
                      </td>

                      {/* Email — hidden on small screens (shown inline above) */}
                      <td className="px-5 py-4 text-gray-500 hidden md:table-cell">
                        {app.users?.email ?? '—'}
                      </td>

                      {/* Certification */}
                      <td className="px-5 py-4 text-gray-700 max-w-[160px]">
                        <span className="line-clamp-2 leading-snug">
                          {app.certifications_catalog?.display_name ?? '—'}
                        </span>
                      </td>

                      {/* Status badge */}
                      <td className="px-5 py-4">
                        <Badge status={app.status} size="sm" />
                      </td>

                      {/* Experience */}
                      <td className="px-5 py-4 text-gray-600 hidden lg:table-cell">
                        {app.years_of_experience != null ? `${app.years_of_experience} ${c.years}` : '—'}
                      </td>

                      {/* Date */}
                      <td className="px-5 py-4 text-gray-500 whitespace-nowrap hidden sm:table-cell">
                        {formatDate(app.submitted_at)}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <Button variant="outline" size="sm" onClick={() => router.push(`/dashboard/admin/applications/${app.id}`)}>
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

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-between px-1">
          <p className="text-sm text-gray-500">
            {c.page(page, totalPages, filtered.length)}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Page numbers — show up to 5 around current */}
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce<(number | '…')[]>((acc, p, i, arr) => {
                if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push('…')
                acc.push(p)
                return acc
              }, [])
              .map((p, i) =>
                p === '…' ? (
                  <span key={`ellipsis-${i}`} className="px-2 text-gray-400 text-sm">…</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setPage(p as number)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      page === p
                        ? 'bg-pmi-dark text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {p}
                  </button>
                )
              )}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
