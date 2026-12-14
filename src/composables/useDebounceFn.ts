import { onBeforeUnmount } from 'vue'

/** Відкладає виклик fn, доки користувач не перестане вводити текст на `delay` мс. */
export function useDebounceFn<Args extends unknown[]>(fn: (...args: Args) => void, delay = 400) {
  let timer: ReturnType<typeof setTimeout> | undefined

  const cancel = () => clearTimeout(timer)
  const debounced = (...args: Args) => {
    cancel()
    timer = setTimeout(() => fn(...args), delay)
  }

  onBeforeUnmount(cancel)
  return Object.assign(debounced, { cancel })
}
