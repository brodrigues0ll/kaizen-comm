import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { DashboardShell } from './DashboardShell'

export const metadata = {
  title: 'Dashboard - KaizenComm',
  description: 'Painel de gestao do sistema de comunicacao anonima Kaizen Fight.',
}

export default async function DashboardLayout({ children }) {
  const session = await getServerSession(authOptions)

  // If no session, render children without the shell (middleware handles the redirect).
  // This avoids an infinite redirect loop when /dashboard/login is accessed unauthenticated,
  // since this layout wraps all /dashboard/* routes including the login page itself.
  if (!session) {
    return <>{children}</>
  }

  return (
    <DashboardShell user={session.user}>
      {children}
    </DashboardShell>
  )
}
