import PostFilter from './features/posts/components/PostFilter'
import PostForm from './features/posts/components/PostForm'
import PostList from './features/posts/components/PostList'

export default function App() {
  return (
    <main className="app">
      <h1>Posts</h1>
      <PostFilter />
      <PostList />
      <section className="new-post">
        <h2>Nuevo post</h2>
        <PostForm />
      </section>
    </main>
  )
}
