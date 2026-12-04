import type { ReactNode } from 'react'

const estilos = {
  vazio: 'border-2 border-dashed border-slate-300 text-slate-500',
  aviso: 'border border-amber-200 bg-amber-50 text-amber-900',
  erro: 'border border-red-200 bg-red-50 text-red-900',
}

interface Props {
  tipo: keyof typeof estilos
  icone: string
  titulo: string
  children?: ReactNode
}

export function Feedback({ tipo, icone, titulo, children }: Props) {
  return (
    <div role={tipo === 'vazio' ? undefined : 'alert'} className={`rounded-2xl p-8 text-center ${estilos[tipo]}`}>
      <p className="text-5xl" aria-hidden="true">
        {icone}
      </p>
      <p className="mt-3 text-lg">{titulo}</p>
      {children && <p className="opacity-80">{children}</p>}
    </div>
  )
}

export function Carregando() {
  return (
    <div role="status" className="flex items-center justify-center gap-3 rounded-2xl bg-white p-8 shadow-sm">
      <span aria-hidden="true" className="h-6 w-6 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
      <span>Buscando...</span>
    </div>
  )
}
