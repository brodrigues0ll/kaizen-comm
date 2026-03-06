import { cookies } from 'next/headers'
import { LogoutButton } from './LogoutButton'

export const metadata = {
  title: 'KaizenComm — Aluno',
  description: 'Canal de comunicação anônima entre alunos e gestores do Kaizen Fight.',
}

export default async function StudentLayout({ children }) {
  const cookieStore = await cookies()
  const isAuthenticated = !!cookieStore.get('student_token')

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950">
      {isAuthenticated && (
        <header className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-sm">
          <div className="mx-auto flex h-14 max-w-lg items-center justify-between px-4">
            <span className="bg-linear-to-br from-red-500 to-orange-400 bg-clip-text text-lg font-bold text-transparent">
              KaizenComm
            </span>
            <LogoutButton />
          </div>
        </header>
      )}

      <main className="flex-1">
        {children}
      </main>
    </div>
  )
}
