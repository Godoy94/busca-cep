import { TestBed } from '@angular/core/testing';
import { Endereco } from './endereco';
import { HISTORICO_KEY, HistoricoService } from './historico.service';

const endereco = (cep: string): Endereco => ({
  cep, logradouro: 'Rua', complemento: '', bairro: 'Centro', localidade: 'São Paulo', uf: 'SP', ddd: '11',
});

describe('HistoricoService', () => {
  beforeEach(() => localStorage.clear());

  it('guarda no máximo 5 CEPs, do mais recente para o mais antigo, sem repetir', () => {
    const service = TestBed.inject(HistoricoService);
    ['00000-001', '00000-002', '00000-003', '00000-004', '00000-005', '00000-006', '00000-003'].forEach((cep) =>
      service.adicionar(endereco(cep)),
    );
    expect(service.itens().map((e) => e.cep)).toEqual(['00000-003', '00000-006', '00000-005', '00000-004', '00000-002']);
    expect(JSON.parse(localStorage.getItem(HISTORICO_KEY)!)).toHaveLength(5);
  });

  it('carrega o histórico salvo e permite limpar', () => {
    localStorage.setItem(HISTORICO_KEY, JSON.stringify([endereco('01001-000')]));
    const service = TestBed.inject(HistoricoService);
    expect(service.itens()).toHaveLength(1);
    service.limpar();
    expect(service.itens()).toEqual([]);
    expect(localStorage.getItem(HISTORICO_KEY)).toBe('[]');
  });
});
