import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Endereco, ViaCepResponse, isNotFound, onlyDigits } from './endereco';

export const VIACEP_URL = 'https://viacep.com.br/ws';

function toEndereco(data: Endereco): Endereco {
  return {
    cep: data.cep,
    logradouro: data.logradouro,
    complemento: data.complemento,
    bairro: data.bairro,
    localidade: data.localidade,
    uf: data.uf,
    ddd: data.ddd,
  };
}

@Injectable({ providedIn: 'root' })
export class CepService {
  private readonly http = inject(HttpClient);

  /** Busca um endereço pelo CEP. Retorna `null` quando o CEP não existe. */
  buscarPorCep(cep: string): Observable<Endereco | null> {
    return this.http
      .get<ViaCepResponse>(`${VIACEP_URL}/${onlyDigits(cep)}/json/`)
      .pipe(map((response) => (isNotFound(response) ? null : toEndereco(response as Endereco))));
  }

  /** Busca reversa: lista os CEPs de um logradouro em uma cidade/UF. */
  buscarPorEndereco(uf: string, cidade: string, logradouro: string): Observable<Endereco[]> {
    const path = [uf, cidade.trim(), logradouro.trim()].map(encodeURIComponent).join('/');
    return this.http
      .get<Endereco[]>(`${VIACEP_URL}/${path}/json/`)
      .pipe(map((list) => (Array.isArray(list) ? list.map(toEndereco) : [])));
  }
}
