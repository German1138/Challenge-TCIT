import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { app } from '../src/app.js'
import { pool } from '../src/db/pool.js'

let server
let baseUrl
const createdIds = new Set()

before(async () => {
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://localhost:${server.address().port}/api/posts`
})

after(async () => {
  if (createdIds.size > 0) {
    await pool.query('DELETE FROM posts WHERE id = ANY($1)', [[...createdIds]])
  }
  await new Promise((resolve) => server.close(resolve))
  await pool.end()
})

const createPost = async (body) => {
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json()
  if (res.status === 201) createdIds.add(json.id)
  return { res, json }
}

test('crea un post: 201 y forma camelCase', async () => {
  const { res, json } = await createPost({ name: '  Nombre  ', description: ' Desc ' })
  assert.equal(res.status, 201)
  assert.equal(typeof json.id, 'number')
  assert.equal(json.name, 'Nombre')
  assert.equal(json.description, 'Desc')
  assert.ok('createdAt' in json)
  assert.ok(!('created_at' in json))
})

test('lista los posts creados', async () => {
  const { json: created } = await createPost({ name: 'Listar', description: 'x' })
  const res = await fetch(baseUrl)
  assert.equal(res.status, 200)
  const list = await res.json()
  assert.ok(Array.isArray(list))
  assert.ok(list.some((p) => p.id === created.id))
})

test('rechaza creaciones inválidas con 400', async () => {
  const invalid = [
    {},
    { name: 'a' },
    { description: 'a' },
    { name: '   ', description: 'a' },
    { name: 'a', description: '   ' },
    { name: 123, description: 'a' },
    { name: 'a', description: null },
  ]
  for (const body of invalid) {
    const { res, json } = await createPost(body)
    assert.equal(res.status, 400, JSON.stringify(body))
    assert.equal(typeof json.error, 'string')
  }
})

test('elimina un post y ya no aparece en la lista', async () => {
  const { json: created } = await createPost({ name: 'Borrar', description: 'x' })
  const res = await fetch(`${baseUrl}/${created.id}`, { method: 'DELETE' })
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), created)
  const list = await (await fetch(baseUrl)).json()
  assert.ok(!list.some((p) => p.id === created.id))
})

test('eliminar un id inexistente devuelve 404', async () => {
  const res = await fetch(`${baseUrl}/2147483647`, { method: 'DELETE' })
  assert.equal(res.status, 404)
  assert.deepEqual(await res.json(), { error: 'Post no encontrado' })
})

test('eliminar con id inválido devuelve 400', async () => {
  for (const id of ['abc', '0', '-1', '1.5', '99999999999999999999']) {
    const res = await fetch(`${baseUrl}/${id}`, { method: 'DELETE' })
    assert.equal(res.status, 400, id)
  }
})

test('JSON malformado devuelve 400', async () => {
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"name": ',
  })
  assert.equal(res.status, 400)
  assert.deepEqual(await res.json(), { error: 'JSON inválido' })
})
