import type {
  Artwork, ArtworkInput, Me, RecipeDetail, RecipeInput, RecipeSummary, RoomDetail, RoomInput,
  RoomSummary, SectionInput, SectionKey, SiteSection, TagCount, UploadedImage,
} from './types'

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

function readCookie(name: string): string | null {
  const match = document.cookie.split('; ').find((c) => c.startsWith(name + '='))
  return match ? decodeURIComponent(match.substring(name.length + 1)) : null
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  let payload: BodyInit | undefined
  if (method !== 'GET') {
    // Spring Security erwartet das Token aus dem XSRF-TOKEN-Cookie im Header.
    // Nach Login/Logout wird das Token erneuert; fehlt das Cookie, holt ein GET ein neues.
    if (!readCookie('XSRF-TOKEN')) {
      await fetch('/api/auth/me', { credentials: 'same-origin' })
    }
    const token = readCookie('XSRF-TOKEN')
    if (token) headers['X-XSRF-TOKEN'] = token
  }
  if (body instanceof FormData) {
    payload = body
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  const res = await fetch(path, { method, headers, body: payload, credentials: 'same-origin' })
  if (!res.ok) {
    throw new ApiError(res.status, await errorMessage(res))
  }
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

async function errorMessage(res: Response): Promise<string> {
  try {
    const problem = await res.json()
    if (res.status === 400 && problem?.detail === 'Invalid request content.') {
      return 'Bitte die Eingaben prüfen.'
    }
    if (problem?.detail) return problem.detail
  } catch {
    /* keine JSON-Antwort */
  }
  switch (res.status) {
    case 401: return 'Bitte zuerst anmelden.'
    case 403: return 'Dafür fehlt die Berechtigung (oder die Sitzung ist abgelaufen – bitte neu laden).'
    case 404: return 'Nicht gefunden.'
    case 413: return 'Die Datei ist zu groß.'
    default: return 'Etwas ist schiefgelaufen. Bitte später noch einmal versuchen.'
  }
}

export const api = {
  // Auth
  me: () => request<Me>('GET', '/api/auth/me'),
  login: (username: string, password: string) => request<Me>('POST', '/api/auth/login', { username, password }),
  logout: () => request<void>('POST', '/api/auth/logout'),

  // Bereiche
  sections: () => request<SiteSection[]>('GET', '/api/sections'),
  section: (key: SectionKey) => request<SiteSection>('GET', `/api/sections/${key}`),
  updateSection: (key: SectionKey, input: SectionInput) => request<SiteSection>('PUT', `/api/sections/${key}`, input),

  // Kochbuch
  recipes: (q?: string, tag?: string) => {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (tag) params.set('tag', tag)
    const qs = params.toString()
    return request<RecipeSummary[]>('GET', '/api/recipes' + (qs ? `?${qs}` : ''))
  },
  recipeTags: () => request<TagCount[]>('GET', '/api/recipes/tags'),
  recipe: (id: number) => request<RecipeDetail>('GET', `/api/recipes/${id}`),
  createRecipe: (input: RecipeInput) => request<RecipeDetail>('POST', '/api/recipes', input),
  updateRecipe: (id: number, input: RecipeInput) => request<RecipeDetail>('PUT', `/api/recipes/${id}`, input),
  deleteRecipe: (id: number) => request<void>('DELETE', `/api/recipes/${id}`),

  // Ausstellung
  rooms: () => request<RoomSummary[]>('GET', '/api/rooms'),
  room: (id: number) => request<RoomDetail>('GET', `/api/rooms/${id}`),
  createRoom: (input: RoomInput) => request<RoomDetail>('POST', '/api/rooms', input),
  updateRoom: (id: number, input: RoomInput) => request<RoomDetail>('PUT', `/api/rooms/${id}`, input),
  deleteRoom: (id: number) => request<void>('DELETE', `/api/rooms/${id}`),
  createWork: (roomId: number, input: ArtworkInput) => request<Artwork>('POST', `/api/rooms/${roomId}/works`, input),
  updateWork: (id: number, input: ArtworkInput) => request<Artwork>('PUT', `/api/works/${id}`, input),
  deleteWork: (id: number) => request<void>('DELETE', `/api/works/${id}`),

  // Bilder
  uploadImage: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return request<UploadedImage>('POST', '/api/images', form)
  },
}

export function imageUrl(id: string, variant: 'full' | 'thumb' = 'full'): string {
  return variant === 'thumb' ? `/api/images/${id}?variant=thumb` : `/api/images/${id}`
}
