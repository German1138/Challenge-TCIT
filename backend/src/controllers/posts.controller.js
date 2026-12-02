import { postsRepository } from '../repositories/posts.repository.js'

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== ''

export const postsController = {
  async list(_req, res) {
    res.json(await postsRepository.findAll())
  },

  async create(req, res) {
    const { name, description } = req.body ?? {}
    if (!isNonEmptyString(name) || !isNonEmptyString(description)) {
      return res
        .status(400)
        .json({ error: 'Nombre y descripción son obligatorios y deben ser texto no vacío' })
    }
    const post = await postsRepository.create({
      name: name.trim(),
      description: description.trim(),
    })
    res.status(201).json(post)
  },

  async remove(req, res) {
    const id = /^\d+$/.test(req.params.id) ? Number(req.params.id) : NaN
    // 2147483647 = máximo de INTEGER en Postgres
    if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
      return res.status(400).json({ error: 'El id debe ser un entero positivo' })
    }
    const post = await postsRepository.remove(id)
    if (!post) return res.status(404).json({ error: 'Post no encontrado' })
    res.json(post)
  },
}
