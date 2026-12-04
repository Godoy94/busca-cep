import { useState, type FormEvent } from 'react'
import { formatCep, isValidCep } from '../lib/cep'

interface Props {
  loading: boolean
  cep: string
  onCepChange: (cep: string) => void
  onBuscar: (cep: string) => void
}

export function CepForm({ loading, cep, onCepChange, onBuscar }: Props) {
  const [invalido, setInvalido] = useState(false)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!isValidCep(cep)) {
      setInvalido(true)
      return
    }
    onBuscar(cep)
  }

  return (
    <form role="search" noValidate onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="flex-1">
        <label htmlFor="cep" className="mb-1 block text-sm font-medium text-slate-600">
          CEP
        </label>
        <input
          id="cep"
          name="cep"
          type="text"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="00000-000"
          maxLength={9}
          value={cep}
          aria-invalid={invalido}
          aria-describedby="cep-ajuda"
          onChange={(event) => {
            onCepChange(formatCep(event.target.value))
            setInvalido(false)
          }}
          className={`w-full rounded-xl border px-4 py-3 font-mono text-lg tracking-wider focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-100 ${invalido ? 'border-red-400' : 'border-slate-300'}`}
        />
        {invalido ? (
          <p id="cep-ajuda" className="mt-1 text-sm text-red-600">
            CEP inválido. Digite os 8 números do CEP.
          </p>
        ) : (
          <p id="cep-ajuda" className="mt-1 text-sm text-slate-500">
            Somente números, a máscara é aplicada automaticamente.
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white shadow transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-200 disabled:opacity-60 sm:mt-6"
      >
        Buscar
      </button>
    </form>
  )
}
