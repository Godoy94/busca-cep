import { Injectable, signal } from '@angular/core';
import { Endereco } from './endereco';

export const HISTORICO_KEY = 'busca-cep:historico';
const LIMITE = 5;

/** Guarda os últimos 5 CEPs encontrados no localStorage. */
@Injectable({ providedIn: 'root' })
export class HistoricoService {
  readonly itens = signal<Endereco[]>(this.carregar());

  adicionar(endereco: Endereco): void {
    const atualizados = [endereco, ...this.itens().filter((item) => item.cep !== endereco.cep)].slice(0, LIMITE);
    this.itens.set(atualizados);
    this.salvar(atualizados);
  }

  limpar(): void {
    this.itens.set([]);
    this.salvar([]);
  }

  private carregar(): Endereco[] {
    try {
      const salvo = JSON.parse(localStorage.getItem(HISTORICO_KEY) ?? '[]');
      return Array.isArray(salvo) ? salvo.slice(0, LIMITE) : [];
    } catch {
      return [];
    }
  }

  private salvar(itens: Endereco[]): void {
    try {
      localStorage.setItem(HISTORICO_KEY, JSON.stringify(itens));
    } catch {
      // Sem localStorage (modo privado, por exemplo): o histórico fica só em memória.
    }
  }
}
