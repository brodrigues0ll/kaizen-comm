import Link from 'next/link'

export const metadata = {
  title: 'KaizenComm - Kaizen Fight',
  description: 'Canal de comunicacao anonima entre alunos e gestores do Kaizen Fight.',
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4 py-12">
      {/* Logo */}
      <div className="mb-10 text-center">
        <h1 className="bg-linear-to-br from-red-500 to-orange-400 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
          KaizenComm
        </h1>
        <p className="mt-2 text-sm font-medium uppercase tracking-widest text-zinc-500">
          Kaizen Fight
        </p>
      </div>

      {/* Tagline */}
      <p className="mb-10 max-w-xs text-center text-base text-zinc-400 sm:max-w-sm">
        Canal de comunicacao anonima entre alunos e gestores.
      </p>

      {/* CTA buttons */}
      <div className="flex w-full max-w-xs flex-col gap-3 sm:max-w-sm">
        <Link
          href="/student"
          className="flex min-h-12 items-center justify-center rounded-xl bg-linear-to-br from-red-600 to-orange-500 px-6 py-3 text-base font-semibold text-white shadow-lg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
        >
          Entrar
        </Link>

        <Link
          href="/dashboard"
          className="flex min-h-12 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800 px-6 py-3 text-base font-semibold text-zinc-200 transition-colors hover:border-zinc-600 hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
        >
          Area do Gestor
        </Link>
      </div>

      {/* Anonymity note */}
      <p className="mt-10 text-center text-xs text-zinc-600">
        Sua identidade e completamente anonima para os gestores.
      </p>
    </div>
  )
}
