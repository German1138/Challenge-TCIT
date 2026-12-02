import { Router } from 'express'
import { postsController } from '../controllers/posts.controller.js'

export const postsRouter = Router()

postsRouter.get('/', postsController.list)
postsRouter.post('/', postsController.create)
postsRouter.delete('/:id', postsController.remove)
