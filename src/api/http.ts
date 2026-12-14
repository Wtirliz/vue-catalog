export class ApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export const API_URL = import.meta.env.VITE_API_URL ?? 'https://dummyjson.com'

type QueryParams = Record<string, string | number | boolean | undefined | null>

export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError'
}

/** Тонка типізована обгортка над fetch: query-параметри, обробка помилок, скасування запиту. */
export async function http<T>(path: string, params: QueryParams = {}, signal?: AbortSignal): Promise<T> {
  const url = new URL(path, API_URL)
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value))
    }
  }

  let response: Response
  try {
    response = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new ApiError('Не вдалося з’єднатися з сервером. Перевірте інтернет.')
  }

  if (!response.ok) {
    const message = response.status === 404 ? 'Не знайдено' : `Помилка сервера (${response.status})`
    throw new ApiError(message, response.status)
  }

  return (await response.json()) as T
}
