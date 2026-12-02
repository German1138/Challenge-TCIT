import {
  createAsyncThunk,
  createSelector,
  createSlice,
} from '@reduxjs/toolkit'
import { postsApi } from '../../api/postsApi'

const initialState = {
  items: [],
  status: 'idle',
  error: null,
  nameFilter: '',
}

export const fetchPosts = createAsyncThunk(
  'posts/fetchPosts',
  async (_, { rejectWithValue }) => {
    try {
      return await postsApi.getAll()
    } catch (error) {
      return rejectWithValue(error.message)
    }
  },
  {
    // StrictMode monta dos veces en dev; así se pide la lista una sola vez
    condition: (_, { getState }) => getState().posts.status === 'idle',
  },
)

export const createPost = createAsyncThunk(
  'posts/createPost',
  async (post, { rejectWithValue }) => {
    try {
      return await postsApi.create(post)
    } catch (error) {
      return rejectWithValue(error.message)
    }
  },
)

export const deletePost = createAsyncThunk(
  'posts/deletePost',
  async (id, { rejectWithValue }) => {
    try {
      return await postsApi.remove(id)
    } catch (error) {
      return rejectWithValue(error.message)
    }
  },
)

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    nameFilterChanged(state, action) {
      state.nameFilter = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? action.error.message
      })
      .addCase(createPost.pending, (state) => {
        state.error = null
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.items.push(action.payload)
      })
      .addCase(createPost.rejected, (state, action) => {
        state.error = action.payload ?? action.error.message
      })
      .addCase(deletePost.pending, (state) => {
        state.error = null
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.items = state.items.filter((post) => post.id !== action.payload.id)
      })
      .addCase(deletePost.rejected, (state, action) => {
        state.error = action.payload ?? action.error.message
      })
  },
})

export const { nameFilterChanged } = postsSlice.actions

export default postsSlice.reducer

export const selectAllPosts = (state) => state.posts.items
export const selectPostsStatus = (state) => state.posts.status
export const selectPostsError = (state) => state.posts.error
export const selectNameFilter = (state) => state.posts.nameFilter

export const selectFilteredPosts = createSelector(
  [selectAllPosts, selectNameFilter],
  (items, nameFilter) => {
    const filter = nameFilter.trim().toLowerCase()
    return items.filter((post) => post.name.toLowerCase().includes(filter))
  },
)
