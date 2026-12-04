import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { App } from './app';
import { CepService } from './cep/cep.service';
import { Endereco } from './cep/endereco';

const se: Endereco = {
  cep: '01001-000', logradouro: 'Praça da Sé', complemento: 'lado ímpar', bairro: 'Sé', localidade: 'São Paulo', uf: 'SP', ddd: '11',
};

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let el: HTMLElement;
  const cepService = { buscarPorCep: vi.fn(), buscarPorEndereco: vi.fn() };

  async function digitar(seletor: string, texto: string) {
    const input = el.querySelector<HTMLInputElement>(seletor)!;
    input.value = texto;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    return input;
  }

  async function enviar() {
    el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    localStorage.clear();
    cepService.buscarPorCep.mockReset();
    cepService.buscarPorEndereco.mockReset();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: CepService, useValue: cepService }],
    }).compileComponents();
    fixture = TestBed.createComponent(App);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('mostra o estado vazio e o histórico vazio ao abrir', () => {
    expect(el.querySelector('[data-testid=empty-state]')?.textContent).toContain('Digite um CEP');
    expect(el.textContent).toContain('Os últimos 5 CEPs encontrados aparecem aqui.');
  });

  it('aplica a máscara enquanto o usuário digita', async () => {
    const input = await digitar('#cep', '01001000');
    expect(input.value).toBe('01001-000');
  });

  it('não chama a API quando o CEP é inválido', async () => {
    await digitar('#cep', '0100');
    await enviar();
    expect(cepService.buscarPorCep).not.toHaveBeenCalled();
    expect(el.textContent).toContain('CEP inválido');
  });

  it('mostra o endereço encontrado e salva no histórico', async () => {
    cepService.buscarPorCep.mockReturnValue(of(se));
    await digitar('#cep', '01001000');
    await enviar();

    expect(cepService.buscarPorCep).toHaveBeenCalledWith('01001-000');
    const card = el.querySelector('app-endereco-card')!;
    expect(card.textContent).toContain('Praça da Sé');
    expect(card.textContent).toContain('São Paulo');
    expect(card.textContent).toContain('11');
    expect(el.querySelector('[aria-label="Buscar novamente o CEP 01001-000"]')).not.toBeNull();
  });

  it('avisa quando o CEP não existe', async () => {
    cepService.buscarPorCep.mockReturnValue(of(null));
    await digitar('#cep', '99999999');
    await enviar();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('CEP não encontrado');
  });

  it('mostra erro quando a API falha', async () => {
    cepService.buscarPorCep.mockReturnValue(throwError(() => new Error('falhou')));
    await digitar('#cep', '01001000');
    await enviar();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Não foi possível consultar o ViaCEP');
  });

  it('faz a busca reversa por UF, cidade e rua', async () => {
    cepService.buscarPorEndereco.mockReturnValue(of([se, { ...se, cep: '01310-100', logradouro: 'Avenida Paulista' }]));
    Array.from(el.querySelectorAll<HTMLButtonElement>('[role=tab]')).find((b) => b.textContent?.includes('endereço'))!.click();
    await fixture.whenStable();

    await digitar('#cidade', 'São Paulo');
    await digitar('#logradouro', 'Paulista');
    await enviar();

    expect(cepService.buscarPorEndereco).toHaveBeenCalledWith('SP', 'São Paulo', 'Paulista');
    expect(el.textContent).toContain('2 endereço(s) encontrado(s)');
    expect(el.querySelectorAll('app-endereco-card')).toHaveLength(2);
  });
});
