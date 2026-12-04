import type { Endereco } from '../lib/cep'

function Campo({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <dt className="text-xs uppercase tracking-wide text-slate-500">{rotulo}</dt>
      <dd className="font-semibold text-slate-800">{valor || '—'}</dd>
    </div>
  )
}

export function EnderecoCard({ endereco }: { endereco: Endereco }) {
  return (
    <article
      aria-label={`Endereço do CEP ${endereco.cep}`}
      className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm"
    >
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">CEP {endereco.cep}</p>
      <h2 className="mt-1 text-2xl font-bold text-slate-800">{endereco.logradouro || 'CEP geral da cidade'}</h2>
      {endereco.complemento && <p className="text-slate-500">{endereco.complemento}</p>}
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Campo rotulo="Bairro" valor={endereco.bairro} />
        <Campo rotulo="Cidade" valor={endereco.localidade} />
        <Campo rotulo="UF" valor={endereco.uf} />
        <Campo rotulo="DDD" valor={endereco.ddd} />
      </dl>
    </article>
  )
}
