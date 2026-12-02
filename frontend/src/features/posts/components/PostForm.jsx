import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { createPost } from '../postsSlice'

export default function PostForm() {
  const dispatch = useDispatch()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [creating, setCreating] = useState(false)
  const [validationError, setValidationError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    const trimmedName = name.trim()
    const trimmedDescription = description.trim()
    if (!trimmedName || !trimmedDescription) {
      setValidationError('Nombre y Descripción son obligatorios')
      return
    }
    setValidationError('')
    setCreating(true)
    const result = await dispatch(
      createPost({ name: trimmedName, description: trimmedDescription }),
    )
    setCreating(false)
    if (createPost.fulfilled.match(result)) {
      setName('')
      setDescription('')
    }
  }

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <input
        type="text"
        aria-label="Nombre"
        placeholder="Nombre"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <input
        type="text"
        className="input-wide"
        aria-label="Descripción"
        placeholder="Descripción"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <button type="submit" className="button-primary" disabled={creating}>
        Crear
      </button>
      {validationError && (
        <p role="alert" className="error">
          {validationError}
        </p>
      )}
    </form>
  )
}
