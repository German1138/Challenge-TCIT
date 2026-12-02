import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeStore } from '../../app/store'
import { postsApi } from '../../api/postsApi'
import {
  createPost,
  deletePost,
  fetchPosts,
  nameFilterChanged,
  selectFilteredPosts,
} from './postsSlice'

vi.mock('../../api/postsApi', () => ({
  postsApi: { getAll: vi.fn(), create: vi.fn(), remove: vi.fn() },
}))

const post = (id, name) => ({
  id,
  name,
  description: `desc ${name}`,
  createdAt: '2025-01-01T00:00:00.000Z',
})

describe('postsSlice', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('fetchPosts llama a getAll una sola vez aunque se despache dos veces', async () => {
    postsApi.getAll.mockResolvedValue([post(1, 'Uno')])
    const store = makeStore()

    await Promise.all([
      store.dispatch(fetchPosts()),
      store.dispatch(fetchPosts()),
    ])

    expect(postsApi.getAll).toHaveBeenCalledTimes(1)
    expect(store.getState().posts.items).toHaveLength(1)
    expect(store.getState().posts.status).toBe('succeeded')
  })

  it('createPost agrega el post devuelto por la API sin pedir el listado', async () => {
    postsApi.getAll.mockResolvedValue([])
    postsApi.create.mockResolvedValue(post(2, 'Nuevo'))
    const store = makeStore()
    await store.dispatch(fetchPosts())

    await store.dispatch(createPost({ name: 'Nuevo', description: 'x' }))

    expect(store.getState().posts.items).toEqual([post(2, 'Nuevo')])
    expect(postsApi.getAll).toHaveBeenCalledTimes(1)
  })

  it('deletePost quita el post por el id devuelto por la API', async () => {
    postsApi.getAll.mockResolvedValue([post(1, 'Uno'), post(2, 'Dos')])
    postsApi.remove.mockResolvedValue(post(1, 'Uno'))
    const store = makeStore()
    await store.dispatch(fetchPosts())

    await store.dispatch(deletePost(1))

    expect(store.getState().posts.items).toEqual([post(2, 'Dos')])
    expect(postsApi.getAll).toHaveBeenCalledTimes(1)
  })

  it('un rechazo guarda el mensaje de error', async () => {
    postsApi.getAll.mockRejectedValue(new Error('Fallo de red'))
    postsApi.create.mockRejectedValue(new Error('name es obligatorio'))
    const store = makeStore()

    await store.dispatch(fetchPosts())
    expect(store.getState().posts.status).toBe('failed')
    expect(store.getState().posts.error).toBe('Fallo de red')

    await store.dispatch(createPost({ name: '', description: '' }))
    expect(store.getState().posts.error).toBe('name es obligatorio')
  })

  describe('selectFilteredPosts', () => {
    const setup = async () => {
      postsApi.getAll.mockResolvedValue([
        post(1, 'Alpha'),
        post(2, 'Beta'),
        post(3, 'alphabet'),
      ])
      const store = makeStore()
      await store.dispatch(fetchPosts())
      return store
    }
    const names = (store) =>
      selectFilteredPosts(store.getState()).map((p) => p.name)

    it('con filtro vacío devuelve todos', async () => {
      const store = await setup()
      expect(names(store)).toEqual(['Alpha', 'Beta', 'alphabet'])
    })

    it('filtra por "contiene" sin distinguir mayúsculas', async () => {
      const store = await setup()
      store.dispatch(nameFilterChanged('ALPHA'))
      expect(names(store)).toEqual(['Alpha', 'alphabet'])
      store.dispatch(nameFilterChanged('eta'))
      expect(names(store)).toEqual(['Beta'])
    })

    it('ignora espacios al inicio y al final del filtro', async () => {
      const store = await setup()
      store.dispatch(nameFilterChanged('  beta  '))
      expect(names(store)).toEqual(['Beta'])
      store.dispatch(nameFilterChanged('   '))
      expect(names(store)).toHaveLength(3)
    })
  })
})
