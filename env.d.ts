/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Базова адреса REST API. За замовчуванням https://dummyjson.com */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
