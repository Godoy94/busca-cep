import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CepService, VIACEP_URL } from './cep.service';
import { Endereco } from './endereco';

const se: Endereco = {
  cep: '01001-000',
  logradouro: 'Praça da Sé',
  complemento: 'lado ímpar',
  bairro: 'Sé',
  localidade: 'São Paulo',
  uf: 'SP',
  ddd: '11',
};

describe('CepService', () => {
  let service: CepService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(CepService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('busca o endereço usando só os números do CEP', () => {
    let resultado: Endereco | null = null;
    service.buscarPorCep('01001-000').subscribe((r) => (resultado = r));
    http.expectOne(`${VIACEP_URL}/01001000/json/`).flush({ ...se, ibge: '3550308', siafi: '7107' });
    expect(resultado).toEqual(se);
  });

  it('retorna null quando o ViaCEP responde com erro', () => {
    let resultado: Endereco | null | undefined;
    service.buscarPorCep('99999999').subscribe((r) => (resultado = r));
    http.expectOne(`${VIACEP_URL}/99999999/json/`).flush({ erro: 'true' });
    expect(resultado).toBeNull();
  });

  it('faz a busca reversa codificando cidade e rua na URL', () => {
    let lista: Endereco[] = [];
    service.buscarPorEndereco('SP', 'São Paulo', 'Paulista').subscribe((r) => (lista = r));
    http.expectOne(`${VIACEP_URL}/SP/S%C3%A3o%20Paulo/Paulista/json/`).flush([se, { ...se, cep: '01310-100' }]);
    expect(lista.map((e) => e.cep)).toEqual(['01001-000', '01310-100']);
  });

  it('propaga o erro quando a API falha', () => {
    let falhou = false;
    service.buscarPorCep('01001000').subscribe({ error: () => (falhou = true) });
    http.expectOne(`${VIACEP_URL}/01001000/json/`).flush('erro', { status: 503, statusText: 'Indisponível' });
    expect(falhou).toBe(true);
  });
});
