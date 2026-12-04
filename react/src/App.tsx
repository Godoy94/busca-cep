import { useState } from 'react'
import { buscarPorCep, buscarPorEndereco } from './api/viacep'
import { CepForm } from './components/CepForm'
import { EnderecoCard } from './components/EnderecoCard'
import { EnderecoForm } from './components/EnderecoForm'
import { Carregando, Feedback } from './components/Feedback'
import { Historico } from './components/Historico'
import { formatCep, type Endereco } from './lib/cep'
import { useHistorico } from './lib/historico'

type Modo = 'cep' | 'endereco'
type Status = 'idle' | 'loading' | 'success' | 'not-found' | 'error'

export default function App() {
  const [modo, setModo] = useState<Modo>('cep')
  const [status, setStatus] = useState<Status>('idle')
  const [endereco, setEndereco] = useState<Endereco | null>(null)
  const [resultados, setResultados] = useState<Endereco[]>([])
  const [cep, setCep] = useState('')
  const historico = useHistorico()

  function trocarModo(novo: Modo) {
    setModo(novo)
    setStatus('idle')
  }

  async function handleBuscarCep(valor: string) {
    const mascarado = formatCep(valor)
    setCep(mascarado)
    setModo('cep')
    setStatus('loading')
    try {
      const encontrado = await buscarPorCep(mascarado)
      setEndereco(encontrado)
      if (encontrado) {
        historico.adicionar(encontrado)
        setStatus('success')
      } else {
        setStatus('not-found')
      }
    } catch {
      setStatus('error')
    }
  }

  async function handleBuscarEndereco(uf: string, cidade: string, logradouro: string) {
    setStatus('loading')
    try {
      const lista = await buscarPorEndereco(uf, cidade, logradouro)
      setResultados(lista)
      setStatus(lista.length ? 'success' : 'not-found')
    } catch {
      setStatus('error')
    }
  }

  const aba = (valor: Modo, rotulo: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={modo === valor}
      onClick={() => trocarModo(valor)}
      className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${modo === valor ? 'bg-white text-emerald-700 shadow' : 'text-slate-500 hover:text-slate-700'}`}
    >
      {rotulo}
    </button>
  )

  return (
    <main className="min-h-screen bg-slate-100 text-slate-800">
      <header className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 pb-20 pt-10 text-center text-white">
        <p className="text-sm font-semibold uppercase tracking-widest text-emerald-100">Versão React</p>
        <h1 className="mt-1 text-4xl font-bold sm:text-5xl">Busca CEP</h1>
        <p className="mt-2 text-emerald-50">
          Encontre endereços pelo CEP ou descubra o CEP de uma rua, com dados do ViaCEP.
        </p>
      </header>

      <div className="mx-auto -mt-12 grid max-w-5xl gap-6 px-4 pb-10 lg:grid-cols-[1fr_280px]">
        <div className="flex flex-col gap-6">
          <div className="rounded-2xl bg-white p-4 shadow-lg">
            <div role="tablist" aria-label="Tipo de busca" className="mb-4 flex gap-2 rounded-xl bg-slate-100 p-1">
              {aba('cep', 'Buscar por CEP')}
              {aba('endereco', 'Buscar por endereço')}
            </div>
            {modo === 'cep' ? (
              <CepForm loading={status === 'loading'} cep={cep} onCepChange={setCep} onBuscar={handleBuscarCep} />
            ) : (
              <EnderecoForm loading={status === 'loading'} onBuscar={handleBuscarEndereco} />
            )}
          </div>

          <section aria-live="polite">
            {status === 'idle' && (
              <Feedback
                tipo="vazio"
                icone="📮"
                titulo={modo === 'cep' ? 'Digite um CEP para ver o endereço completo.' : 'Informe UF, cidade e rua para descobrir o CEP.'}
              />
            )}
            {status === 'loading' && <Carregando />}
            {status === 'not-found' && (
              <Feedback tipo="aviso" icone="🔎" titulo={modo === 'cep' ? 'CEP não encontrado.' : 'Nenhum endereço encontrado.'}>
                Confira os dados digitados e tente novamente.
              </Feedback>
            )}
            {status === 'error' && (
              <Feedback tipo="erro" icone="⚠️" titulo="Não foi possível consultar o ViaCEP agora.">
                Verifique sua conexão e tente novamente.
              </Feedback>
            )}
            {status === 'success' && modo === 'cep' && endereco && <EnderecoCard endereco={endereco} />}
            {status === 'success' && modo === 'endereco' && (
              <>
                <h2 className="mb-3 font-semibold text-slate-700">{resultados.length} endereço(s) encontrado(s)</h2>
                <ul className="flex flex-col gap-3">
                  {resultados.map((item, index) => (
                    <li key={`${item.cep}-${index}`}>
                      <EnderecoCard endereco={item} />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>

        <Historico itens={historico.itens} onSelecionar={(item) => handleBuscarCep(item.cep)} onLimpar={historico.limpar} />
      </div>

      <footer className="pb-8 text-center text-sm text-slate-500">
        Dados:{' '}
        <a className="underline" href="https://viacep.com.br/" target="_blank" rel="noopener">
          ViaCEP
        </a>{' '}
        · Feito por{' '}
        <a className="underline" href="https://github.com/Godoy94" target="_blank" rel="noopener">
          Gustavo Godoy
        </a>
      </footer>
    </main>
  )
}
