import type { Endereco } from '../lib/cep'

interface Props {
  itens: Endereco[]
  onSelecionar: (endereco: Endereco) => void
  onLimpar: () => void
}

export function Historico({ itens, onSelecionar, onLimpar }: Props) {
  return (
    <aside aria-labelledby="historico-titulo" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="historico-titulo" className="font-semibold text-slate-800">
          Últimas buscas
        </h2>
        {itens.length > 0 && (
          <button type="button" onClick={onLimpar} className="text-sm text-slate-500 underline hover:text-red-600">
            Limpar
          </button>
        )}
      </div>
      {itens.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {itens.map((item) => (
            <li key={item.cep}>
              <button
                type="button"
                aria-label={`Buscar novamente o CEP ${item.cep}`}
                onClick={() => onSelecionar(item)}
                className="w-full rounded-xl bg-slate-50 px-3 py-2 text-left transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                <span className="block font-mono text-sm font-semibold text-emerald-700">{item.cep}</span>
                <span className="block truncate text-sm text-slate-600">
                  {item.logradouro || item.localidade} · {item.localidade}/{item.uf}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">Os últimos 5 CEPs encontrados aparecem aqui.</p>
      )}
    </aside>
  )
}
