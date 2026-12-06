'use client'

import DashboardShell from '@/components/dashboard/DashboardShell'
import { useDashCopy } from '@/lib/useDashCopy'
import {
  Home,
  FileText,
  Award,
  Shield,
  FolderOpen,
  CreditCard,
  Settings,
  PlusCircle,
} from 'lucide-react'

const NAV = {
  es: ['Inicio', 'Solicitar Certificación', 'Mis solicitudes', 'Certificaciones', 'Mi Certificado', 'Documentos', 'Pagos', 'Configuración'],
  en: ['Home', 'Apply for Certification', 'My applications', 'Certifications', 'My Certificate', 'Documents', 'Payments', 'Settings'],
  pt: ['Início', 'Solicitar Certificação', 'Minhas solicitações', 'Certificações', 'Meu Certificado', 'Documentos', 'Pagamentos', 'Configurações'],
}

const NAV_ROUTES = [
  { href: '/dashboard/client', icon: Home },
  { href: '/dashboard/client/apply-certification', icon: PlusCircle },
  { href: '/dashboard/client/applications', icon: FileText },
  { href: '/dashboard/client/certifications', icon: Award },
  { href: '/dashboard/client/certificate', icon: Shield },
  { href: '/dashboard/client/documents', icon: FolderOpen },
  { href: '/dashboard/client/payments', icon: CreditCard },
  { href: '/dashboard/client/settings', icon: Settings },
]

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const { c } = useDashCopy(NAV)
  const navItems = NAV_ROUTES.map((r, i) => ({ ...r, name: c[i] }))

  return (
    <DashboardShell navItems={navItems} role="client" basePath="/dashboard/client" brandColor="light">
      {children}
    </DashboardShell>
  )
}
