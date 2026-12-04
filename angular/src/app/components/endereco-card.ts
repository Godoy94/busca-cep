import { Component, input } from '@angular/core';
import { Endereco } from '../cep/endereco';

@Component({
  selector: 'app-endereco-card',
  template: `
    <article class="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm" [attr.aria-label]="'Endereço do CEP ' + endereco().cep">
      <p class="text-sm font-semibold uppercase tracking-wide text-emerald-700">CEP {{ endereco().cep }}</p>
      <h2 class="mt-1 text-2xl font-bold text-slate-800">{{ endereco().logradouro || 'CEP geral da cidade' }}</h2>
      @if (endereco().complemento) {
        <p class="text-slate-500">{{ endereco().complemento }}</p>
      }
      <dl class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div class="rounded-xl bg-slate-50 p-3">
          <dt class="text-xs uppercase tracking-wide text-slate-500">Bairro</dt>
          <dd class="font-semibold text-slate-800">{{ endereco().bairro || '—' }}</dd>
        </div>
        <div class="rounded-xl bg-slate-50 p-3">
          <dt class="text-xs uppercase tracking-wide text-slate-500">Cidade</dt>
          <dd class="font-semibold text-slate-800">{{ endereco().localidade }}</dd>
        </div>
        <div class="rounded-xl bg-slate-50 p-3">
          <dt class="text-xs uppercase tracking-wide text-slate-500">UF</dt>
          <dd class="font-semibold text-slate-800">{{ endereco().uf }}</dd>
        </div>
        <div class="rounded-xl bg-slate-50 p-3">
          <dt class="text-xs uppercase tracking-wide text-slate-500">DDD</dt>
          <dd class="font-semibold text-slate-800">{{ endereco().ddd || '—' }}</dd>
        </div>
      </dl>
    </article>
  `,
})
export class EnderecoCard {
  readonly endereco = input.required<Endereco>();
}
