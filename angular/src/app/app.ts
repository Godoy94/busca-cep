import { Component, inject, signal } from '@angular/core';
import { CepService } from './cep/cep.service';
import { Endereco, UFS, formatCep, isValidCep } from './cep/endereco';
import { HistoricoService } from './cep/historico.service';
import { EnderecoCard } from './components/endereco-card';
import { Historico } from './components/historico';

type Modo = 'cep' | 'endereco';
type Status = 'idle' | 'loading' | 'success' | 'not-found' | 'error';

@Component({
  selector: 'app-root',
  imports: [EnderecoCard, Historico],
  templateUrl: './app.html',
})
export class App {
  private readonly cepService = inject(CepService);
  protected readonly historico = inject(HistoricoService);

  protected readonly ufs = UFS;
  protected readonly modo = signal<Modo>('cep');
  protected readonly status = signal<Status>('idle');

  protected readonly cep = signal('');
  protected readonly cepInvalido = signal(false);
  protected readonly endereco = signal<Endereco | null>(null);

  protected readonly uf = signal('SP');
  protected readonly cidade = signal('');
  protected readonly logradouro = signal('');
  protected readonly enderecoInvalido = signal(false);
  protected readonly resultados = signal<Endereco[]>([]);

  protected trocarModo(modo: Modo): void {
    this.modo.set(modo);
    this.status.set('idle');
    this.cepInvalido.set(false);
    this.enderecoInvalido.set(false);
  }

  protected digitarCep(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatado = formatCep(input.value);
    input.value = formatado;
    this.cep.set(formatado);
    this.cepInvalido.set(false);
  }

  protected valor(event: Event): string {
    return (event.target as HTMLInputElement | HTMLSelectElement).value;
  }

  protected buscarCep(event?: Event, cep = this.cep()): void {
    event?.preventDefault();
    if (!isValidCep(cep)) {
      this.cepInvalido.set(true);
      return;
    }
    this.modo.set('cep');
    this.cep.set(formatCep(cep));
    this.status.set('loading');
    this.cepService.buscarPorCep(cep).subscribe({
      next: (endereco) => {
        this.endereco.set(endereco);
        if (endereco) {
          this.historico.adicionar(endereco);
          this.status.set('success');
        } else {
          this.status.set('not-found');
        }
      },
      error: () => this.status.set('error'),
    });
  }

  protected buscarEndereco(event: Event): void {
    event.preventDefault();
    if (this.cidade().trim().length < 3 || this.logradouro().trim().length < 3) {
      this.enderecoInvalido.set(true);
      return;
    }
    this.enderecoInvalido.set(false);
    this.status.set('loading');
    this.cepService.buscarPorEndereco(this.uf(), this.cidade(), this.logradouro()).subscribe({
      next: (lista) => {
        this.resultados.set(lista);
        this.status.set(lista.length ? 'success' : 'not-found');
      },
      error: () => this.status.set('error'),
    });
  }

  protected repetir(endereco: Endereco): void {
    this.buscarCep(undefined, endereco.cep);
  }
}
