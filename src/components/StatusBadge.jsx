import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const STATUS_CONFIG = {
  open: {
    label: 'Novo',
    className: 'bg-red-600 text-white border-transparent hover:bg-red-600',
  },
  active: {
    label: 'Em Atendimento',
    className: 'bg-amber-500 text-white border-transparent hover:bg-amber-500',
  },
  waiting_student: {
    label: 'Aguardando Aluno',
    className: 'bg-blue-500 text-white border-transparent hover:bg-blue-500',
  },
  resolved: {
    label: 'Resolvido',
    className: 'bg-green-600 text-white border-transparent hover:bg-green-600',
  },
  closed: {
    label: 'Encerrado',
    className: 'bg-zinc-500 text-white border-transparent hover:bg-zinc-500',
  },
}

export function StatusBadge({ status, className }) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.closed

  return (
    <Badge className={cn(config.className, className)}>
      {config.label}
    </Badge>
  )
}
