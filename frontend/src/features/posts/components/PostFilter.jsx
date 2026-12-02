import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { nameFilterChanged } from '../postsSlice'

export default function PostFilter() {
  const dispatch = useDispatch()
  const [text, setText] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    dispatch(nameFilterChanged(text))
  }

  const handleChange = (event) => {
    const value = event.target.value
    setText(value)
    if (value.trim() === '') dispatch(nameFilterChanged(''))
  }

  return (
    <form className="post-filter" role="search" onSubmit={handleSubmit}>
      <input
        type="search"
        aria-label="Filtro de Nombre"
        placeholder="Filtrar por nombre"
        value={text}
        onChange={handleChange}
      />
      <button type="submit" className="button-secondary">
        Buscar
      </button>
    </form>
  )
}
