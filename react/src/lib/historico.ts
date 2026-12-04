import { useState } from 'react'
import type { Endereco } from './cep'

export const HISTORICO_KEY = 'busca-cep:historico'
const LIMITE = 5

function carregar(): Endereco[] {
  try {
    const salvo = JSON.parse(localStorage.getItem(HISTORICO_KEY) ?? '[]')
    return Array.isArray(salvo) ? salvo.slice(0, LIMITE) : []
  } catch {
    return []
  }
}

function salvar(itens: Endereco[]) {
  try {
    localStorage.setItem(HISTORICO_KEY, JSON.stringify(itens))
  } catch {
    // Sem localStorage (modo privado, por exemplo): o histórico fica só em memória.
  }
}

/** Guarda os últimos 5 CEPs encontrados no localStorage. */
export function useHistorico() {
  const [itens, setItens] = useState<Endereco[]>(carregar)

  function adicionar(endereco: Endereco) {
    setItens((atuais) => {
      const atualizados = [endereco, ...atuais.filter((item) => item.cep !== endereco.cep)].slice(0, LIMITE)
      salvar(atualizados)
      return atualizados
    })
  }

  function limpar() {
    setItens([])
    salvar([])
  }

  return { itens, adicionar, limpar }
}
