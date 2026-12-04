import { Component, input, output } from '@angular/core';
import { Endereco } from '../cep/endereco';

@Component({
  selector: 'app-historico',
  template: `
    <aside class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" aria-labelledby="historico-titulo">
      <div class="mb-3 flex items-center justify-between">
        <h2 id="historico-titulo" class="font-semibold text-slate-800">Últimas buscas</h2>
        @if (itens().length) {
          <button type="button" class="text-sm text-slate-500 underline hover:text-red-600" (click)="limpar.emit()">Limpar</button>
        }
      </div>
      @if (itens().length) {
        <ul class="flex flex-col gap-2">
          @for (item of itens(); track item.cep) {
            <li>
              <button
                type="button"
                class="w-full rounded-xl bg-slate-50 px-3 py-2 text-left transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                [attr.aria-label]="'Buscar novamente o CEP ' + item.cep"
                (click)="selecionar.emit(item)"
              >
                <span class="block font-mono text-sm font-semibold text-emerald-700">{{ item.cep }}</span>
                <span class="block truncate text-sm text-slate-600">{{ item.logradouro || item.localidade }} · {{ item.localidade }}/{{ item.uf }}</span>
              </button>
            </li>
          }
        </ul>
      } @else {
        <p class="text-sm text-slate-500">Os últimos 5 CEPs encontrados aparecem aqui.</p>
      }
    </aside>
  `,
})
export class Historico {
  readonly itens = input.required<Endereco[]>();
  readonly selecionar = output<Endereco>();
  readonly limpar = output<void>();
}
