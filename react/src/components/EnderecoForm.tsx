import { useState, type FormEvent } from 'react'
import { UFS } from '../lib/cep'

interface Props {
  loading: boolean
  onBuscar: (uf: string, cidade: string, logradouro: string) => void
}

const campo =
  'w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-100'

export function EnderecoForm({ loading, onBuscar }: Props) {
  const [uf, setUf] = useState('SP')
  const [cidade, setCidade] = useState('')
  const [logradouro, setLogradouro] = useState('')
  const [invalido, setInvalido] = useState(false)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (cidade.trim().length < 3 || logradouro.trim().length < 3) {
      setInvalido(true)
      return
    }
    setInvalido(false)
    onBuscar(uf, cidade, logradouro)
  }

  return (
    <form role="search" noValidate onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[100px_1fr_1fr_auto] sm:items-end">
      <div>
        <label htmlFor="uf" className="mb-1 block text-sm font-medium text-slate-600">
          UF
        </label>
        <select id="uf" name="uf" value={uf} onChange={(e) => setUf(e.target.value)} className={`${campo} bg-white px-3`}>
          {UFS.map((sigla) => (
            <option key={sigla} value={sigla}>
              {sigla}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="cidade" className="mb-1 block text-sm font-medium text-slate-600">
          Cidade
        </label>
        <input id="cidade" name="cidade" type="text" placeholder="Ex.: São Paulo" value={cidade} onChange={(e) => setCidade(e.target.value)} className={campo} />
      </div>
      <div>
        <label htmlFor="logradouro" className="mb-1 block text-sm font-medium text-slate-600">
          Rua / avenida
        </label>
        <input id="logradouro" name="logradouro" type="text" placeholder="Ex.: Paulista" value={logradouro} onChange={(e) => setLogradouro(e.target.value)} className={campo} />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white shadow transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-200 disabled:opacity-60"
      >
        Buscar
      </button>
      {invalido && (
        <p role="alert" className="text-sm text-red-600 sm:col-span-4">
          Informe cidade e rua com pelo menos 3 letras cada.
        </p>
      )}
    </form>
  )
}
