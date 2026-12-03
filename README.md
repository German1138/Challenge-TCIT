# Posts: Challenge TCIT

Aplicación para crear, listar, filtrar y eliminar posts.

- **Frontend:** React 19 + Redux Toolkit (Vite)
- **Backend:** API JSON en Node.js (Express 5)
- **Base de datos:** PostgreSQL 17 (Docker)

## Requisitos

- Node.js 20.6 o superior (se usa `node --env-file`)
- Docker con Docker Compose

## Cómo levantarlo

### 1. Base de datos

Desde la raíz del repo:

```bash
docker compose up -d
```

Levanta PostgreSQL en el puerto **5433** del host y crea la tabla `posts` a partir de `backend/db/init.sql`.

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

La API queda en http://localhost:3001. Para comprobarlo, abre http://localhost:3001/api/health.

### 3. Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

La app queda en http://localhost:5173. En desarrollo, Vite redirige `/api` al backend.

## API

| Método | Ruta             | Respuesta                                                  |
| ------ | ---------------- | ---------------------------------------------------------- |
| GET    | `/api/posts`     | `200`: todos los posts                                     |
| POST   | `/api/posts`     | `201`: el post creado. `400` si faltan campos              |
| DELETE | `/api/posts/:id` | `200`: el post eliminado. `404` si no existe; `400` si el id es inválido |

Cuerpo del POST: `{ "name": "...", "description": "..." }`.

Los posts se devuelven en camelCase: `{ id, name, description, createdAt }`.

La especificación OpenAPI está en `backend/openapi.yaml`. Con el backend arriba, la documentación interactiva (Swagger UI) queda en http://localhost:3001/api/docs, o en http://localhost:5173/api/docs a través del proxy de Vite. La spec en JSON se sirve en `/api/openapi.json`.

## Tests

```bash
cd backend && npm test    # integración contra PostgreSQL (la BD tiene que estar arriba)
cd frontend && npm test   # Vitest + Testing Library
```

## Decisiones de diseño

- **Carga única del listado.** El endpoint que entrega la lista se llama una sola vez por cada carga de la vista. Crear y eliminar actualizan el store de Redux con el post que retorna la API. El thunk `fetchPosts` usa `condition` para que el doble montaje de `StrictMode` no genere una segunda llamada.
- **Filtro local.** Se aplica sobre el store al presionar *Buscar* (o Enter). Compara por "contiene", sin distinguir mayúsculas.
- **camelCase en JSON y JS.** La BD usa snake_case, y el repositorio renombra las columnas en el SQL (`created_at AS "createdAt"`).

## Estructura

```
backend/
  db/init.sql          esquema de la tabla
  src/routes/          rutas Express
  src/controllers/     validación y respuestas HTTP
  src/repositories/    SQL parametrizado
  test/                tests de integración
frontend/
  src/api/             cliente HTTP
  src/app/store.js     store de Redux
  src/features/posts/  slice, selectores y componentes (PostFilter, PostList, PostForm)
```
