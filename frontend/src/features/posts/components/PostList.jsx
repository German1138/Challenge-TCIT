import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  deletePost,
  fetchPosts,
  selectAllPosts,
  selectFilteredPosts,
  selectPostsError,
  selectPostsStatus,
} from '../postsSlice'

export default function PostList() {
  const dispatch = useDispatch()
  const posts = useSelector(selectFilteredPosts)
  const status = useSelector(selectPostsStatus)
  const error = useSelector(selectPostsError)

  const totalPosts = useSelector(selectAllPosts).length
  const [deletingIds, setDeletingIds] = useState(() => new Set())

  useEffect(() => {
    dispatch(fetchPosts())
  }, [dispatch])

  const handleDelete = async (id) => {
    setDeletingIds((prev) => new Set(prev).add(id))
    await dispatch(deletePost(id))
    setDeletingIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }

  const messageRow = (text) => (
    <tr>
      <td colSpan={3} className="empty">
        {text}
      </td>
    </tr>
  )

  const renderBody = () => {
    if (status === 'idle' || status === 'loading') return messageRow('Cargando...')
    if (posts.length === 0) {
      if (totalPosts > 0) return messageRow('Ningún post coincide con el filtro')
      if (status === 'failed') return messageRow('No se pudieron cargar los posts')
      return messageRow('No hay posts')
    }
    return posts.map((post) => (
      <tr key={post.id}>
        <td>{post.name}</td>
        <td>{post.description}</td>
        <td className="actions">
          <button
            type="button"
            className="button-link"
            disabled={deletingIds.has(post.id)}
            onClick={() => handleDelete(post.id)}
          >
            Eliminar
          </button>
        </td>
      </tr>
    ))
  }

  return (
    <section>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <table className="post-list">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Descripción</th>
            <th className="actions">Acción</th>
          </tr>
        </thead>
        <tbody>{renderBody()}</tbody>
      </table>
    </section>
  )
}
