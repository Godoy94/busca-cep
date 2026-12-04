import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import * as api from './api/viacep'
import type { Endereco } from './lib/cep'

vi.mock('./api/viacep', () => ({ buscarPorCep: vi.fn(), buscarPorEndereco: vi.fn() }))

const buscarPorCep = vi.mocked(api.buscarPorCep)
const buscarPorEndereco = vi.mocked(api.buscarPorEndereco)

const se: Endereco = {
  cep: '01001-000', logradouro: 'Praça da Sé', complemento: 'lado ímpar', bairro: 'Sé', localidade: 'São Paulo', uf: 'SP', ddd: '11',
}

async function buscarCep(texto: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('CEP'), texto)
  await user.click(screen.getByRole('button', { name: 'Buscar' }))
  return user
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    buscarPorCep.mockReset()
    buscarPorEndereco.mockReset()
  })

  it('mostra o estado vazio e o histórico vazio ao abrir', () => {
    render(<App />)
    expect(screen.getByText('Digite um CEP para ver o endereço completo.')).toBeInTheDocument()
    expect(screen.getByText('Os últimos 5 CEPs encontrados aparecem aqui.')).toBeInTheDocument()
  })

  it('aplica a máscara enquanto o usuário digita', async () => {
    render(<App />)
    await userEvent.setup().type(screen.getByLabelText('CEP'), '01001000')
    expect(screen.getByLabelText('CEP')).toHaveValue('01001-000')
  })

  it('não chama a API quando o CEP é inválido', async () => {
    render(<App />)
    await buscarCep('0100')
    expect(buscarPorCep).not.toHaveBeenCalled()
    expect(screen.getByText(/CEP inválido/)).toBeInTheDocument()
  })

  it('mostra o endereço encontrado e salva no histórico', async () => {
    buscarPorCep.mockResolvedValue(se)
    render(<App />)
    await buscarCep('01001000')

    const card = await screen.findByRole('article', { name: 'Endereço do CEP 01001-000' })
    expect(buscarPorCep).toHaveBeenCalledWith('01001-000')
    expect(card).toHaveTextContent('Praça da Sé')
    expect(card).toHaveTextContent('São Paulo')
    expect(screen.getByRole('button', { name: 'Buscar novamente o CEP 01001-000' })).toBeInTheDocument()
  })


  it('preenche o campo do CEP ao clicar em um item do histórico', async () => {
    const outro: Endereco = { ...se, cep: '01310-100', logradouro: 'Avenida Paulista' }
    buscarPorCep.mockResolvedValueOnce(se).mockResolvedValueOnce(outro).mockResolvedValueOnce(se)
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('CEP'), '01001000')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    await screen.findByRole('article', { name: 'Endereço do CEP 01001-000' })

    await user.clear(screen.getByLabelText('CEP'))
    await user.type(screen.getByLabelText('CEP'), '01310100')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    await screen.findByRole('article', { name: 'Endereço do CEP 01310-100' })
    expect(screen.getByLabelText('CEP')).toHaveValue('01310-100')

    await user.click(screen.getByRole('tab', { name: 'Buscar por endereço' }))
    expect(screen.queryByLabelText('CEP')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Buscar novamente o CEP 01001-000' }))

    expect(await screen.findByRole('article', { name: 'Endereço do CEP 01001-000' })).toBeInTheDocument()
    expect(screen.getByLabelText('CEP')).toHaveValue('01001-000')
    expect(buscarPorCep).toHaveBeenLastCalledWith('01001-000')
  })

  it('avisa quando o CEP não existe', async () => {
    buscarPorCep.mockResolvedValue(null)
    render(<App />)
    await buscarCep('99999999')
    expect(await screen.findByRole('alert')).toHaveTextContent('CEP não encontrado')
  })

  it('mostra erro quando a API falha', async () => {
    buscarPorCep.mockRejectedValue(new Error('falhou'))
    render(<App />)
    await buscarCep('01001000')
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível consultar o ViaCEP')
  })

  it('faz a busca reversa por UF, cidade e rua', async () => {
    buscarPorEndereco.mockResolvedValue([se, { ...se, cep: '01310-100', logradouro: 'Avenida Paulista' }])
    render(<App />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('tab', { name: 'Buscar por endereço' }))
    await user.type(screen.getByLabelText('Cidade'), 'São Paulo')
    await user.type(screen.getByLabelText('Rua / avenida'), 'Paulista')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(buscarPorEndereco).toHaveBeenCalledWith('SP', 'São Paulo', 'Paulista')
    expect(await screen.findByText('2 endereço(s) encontrado(s)')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(2)
  })
})
