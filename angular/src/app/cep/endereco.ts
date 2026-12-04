export interface Endereco {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ddd: string;
}

/** Resposta do ViaCEP: o endereço ou `{ "erro": true }` (às vezes "true" como texto). */
export type ViaCepResponse = Endereco | { erro: boolean | string };

export const UFS = [
  'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA',
  'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO',
] as const;

/** Mantém só os números (máximo de 8). */
export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '').slice(0, 8);
}

/** Aplica a máscara 00000-000 enquanto o usuário digita. */
export function formatCep(value: string): string {
  const digits = onlyDigits(value);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

export function isValidCep(value: string): boolean {
  return value.replace(/\D/g, '').length === 8;
}

export function isNotFound(response: ViaCepResponse): response is { erro: boolean | string } {
  return 'erro' in response && (response.erro === true || response.erro === 'true');
}
