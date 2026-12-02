import { StrictMode } from 'react'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { makeStore } from './app/store'
import { postsApi } from './api/postsApi'

vi.mock('./api/postsApi', () => ({
  postsApi: { getAll: vi.fn(), create: vi.fn(), remove: vi.fn() },
}))

const post = (id, name, description = `desc ${name}`) => ({
  id,
  name,
  description,
  createdAt: '2025-01-01T00:00:00.000Z',
})

const renderApp = () =>
  render(
    <StrictMode>
      <Provider store={makeStore()}>
        <App />
      </Provider>
    </StrictMode>,
  )

describe('App', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    postsApi.getAll.mockResolvedValue([post(1, 'Alpha'), post(2, 'Beta')])
  })

  it('la carga inicial muestra los posts y llama a getAll una sola vez', async () => {
    renderApp()

    expect(screen.getByText('Cargando...')).toBeInTheDocument()
    expect(await screen.findByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
    expect(postsApi.getAll).toHaveBeenCalledTimes(1)
  })

  it('el filtro solo se aplica al hacer clic en Buscar', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Alpha')

    await user.type(screen.getByLabelText('Filtro de Nombre'), 'bet')
    expect(screen.getByText('Alpha')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(screen.queryByText('Alpha')).not.toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
    expect(postsApi.getAll).toHaveBeenCalledTimes(1)
  })

  it('crear agrega la fila y limpia los inputs', async () => {
    postsApi.create.mockResolvedValue(post(3, 'Gamma', 'desc g'))
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Alpha')

    await user.type(screen.getByLabelText('Nombre'), 'Gamma')
    await user.type(screen.getByLabelText('Descripción'), 'desc g')
    await user.click(screen.getByRole('button', { name: 'Crear' }))

    expect(await screen.findByText('Gamma')).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre')).toHaveValue('')
    expect(screen.getByLabelText('Descripción')).toHaveValue('')
    expect(postsApi.create).toHaveBeenCalledWith({
      name: 'Gamma',
      description: 'desc g',
    })
    expect(postsApi.getAll).toHaveBeenCalledTimes(1)
  })

  it('no crea si los campos están vacíos y muestra un aviso', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Alpha')

    await user.type(screen.getByLabelText('Nombre'), '   ')
    await user.click(screen.getByRole('button', { name: 'Crear' }))

    expect(postsApi.create).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('eliminar quita la fila', async () => {
    postsApi.remove.mockResolvedValue(post(1, 'Alpha'))
    const user = userEvent.setup()
    renderApp()
    const row = (await screen.findByText('Alpha')).closest('tr')

    await user.click(within(row).getByRole('button', { name: 'Eliminar' }))

    expect(screen.queryByText('Alpha')).not.toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
    expect(postsApi.remove).toHaveBeenCalledWith(1)
    expect(postsApi.getAll).toHaveBeenCalledTimes(1)
  })

  it('muestra el error de la API con role alert', async () => {
    postsApi.getAll.mockRejectedValue(new Error('Fallo de red'))
    renderApp()

    expect(await screen.findByRole('alert')).toHaveTextContent('Fallo de red')
    expect(screen.getByText('No se pudieron cargar los posts')).toBeInTheDocument()
    expect(screen.queryByText('No hay posts')).not.toBeInTheDocument()
  })

  it('al vaciar el input de búsqueda se quita el filtro sin presionar Buscar', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Alpha')

    const input = screen.getByLabelText('Filtro de Nombre')
    await user.type(input, 'bet')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(screen.queryByText('Alpha')).not.toBeInTheDocument()

    await user.clear(input)
    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
    expect(postsApi.getAll).toHaveBeenCalledTimes(1)
  })

  it('distingue lista vacía de filtro sin coincidencias', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Alpha')

    await user.type(screen.getByLabelText('Filtro de Nombre'), 'zzz')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(screen.getByText('Ningún post coincide con el filtro')).toBeInTheDocument()
    expect(screen.queryByText('No hay posts')).not.toBeInTheDocument()
  })

  it('muestra "No hay posts" cuando la lista está vacía', async () => {
    postsApi.getAll.mockResolvedValue([])
    renderApp()

    expect(await screen.findByText('No hay posts')).toBeInTheDocument()
  })

  it('un doble clic en Eliminar envía un solo DELETE', async () => {
    let resolveRemove
    postsApi.remove.mockReturnValue(
      new Promise((resolve) => {
        resolveRemove = resolve
      }),
    )
    const user = userEvent.setup()
    renderApp()
    const row = (await screen.findByText('Alpha')).closest('tr')
    const button = within(row).getByRole('button', { name: 'Eliminar' })

    await user.dblClick(button)

    expect(button).toBeDisabled()
    expect(postsApi.remove).toHaveBeenCalledTimes(1)

    resolveRemove(post(1, 'Alpha'))
    await waitFor(() => expect(screen.queryByText('Alpha')).not.toBeInTheDocument())
  })
})
