/*
 * Read-only Payload REST client.
 *
 * Pairs with a headless Payload CMS (moonco-site-starter or similar). This
 * Astro site fetches collection + global content over REST at build time and
 * renders static HTML — no Payload runtime in the Astro process.
 */

const PAYLOAD_URL =
  import.meta.env.PAYLOAD_URL ?? 'http://localhost:3000'

export type Media = {
  id: string | number
  alt?: string | null
  filename?: string | null
  url?: string | null
  width?: number | null
  height?: number | null
}

type QueryValue = string | number | boolean | undefined | null
type Query = Record<string, QueryValue | Record<string, QueryValue>>

function encodeQuery(query: Query | undefined): string {
  if (!query) return ''
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value == null) continue
    if (typeof value === 'object') {
      for (const [opKey, opVal] of Object.entries(value)) {
        if (opVal == null) continue
        params.append(`${key}[${opKey}]`, String(opVal))
      }
    } else {
      params.append(key, String(value))
    }
  }
  const s = params.toString()
  return s ? `?${s}` : ''
}

async function payloadFetch<T = unknown>(
  path: string,
  query?: Query,
): Promise<T> {
  const url = `${PAYLOAD_URL}${path}${encodeQuery(query)}`
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Payload ${res.status} ${res.statusText} for ${url}`)
  }
  return (await res.json()) as T
}

export async function findGlobal<T = unknown>(slug: string): Promise<T | null> {
  try {
    return await payloadFetch<T>(`/api/globals/${slug}`, { depth: 2 })
  } catch {
    return null
  }
}

export async function findBySlug<T = unknown>(
  collection: string,
  slug: string,
  query: Query = {},
): Promise<T | null> {
  try {
    const res = await payloadFetch<{ docs: T[] }>(`/api/${collection}`, {
      depth: 2,
      limit: 1,
      'where[slug][equals]': slug,
      ...query,
    })
    return res.docs[0] ?? null
  } catch {
    return null
  }
}

export async function findMany<T = unknown>(
  collection: string,
  query: Query = {},
): Promise<T[]> {
  try {
    const res = await payloadFetch<{ docs: T[] }>(`/api/${collection}`, {
      depth: 2,
      limit: 100,
      ...query,
    })
    return res.docs ?? []
  } catch {
    return []
  }
}

export async function findMediaByFilename(): Promise<Record<string, Media>> {
  const docs = await findMany<Media>('media', { limit: 200 })
  const map: Record<string, Media> = {}
  for (const doc of docs) {
    if (doc.filename) map[doc.filename] = doc
  }
  return map
}

/*
 * Payload stores media.url as a relative proxy path. When BLOB_PUBLIC_HOST is
 * set (Vercel Blob public hostname of the CMS project), we bypass the proxy
 * and serve directly from the blob edge — faster and avoids a known proxy 404.
 */
const BLOB_PUBLIC_HOST = import.meta.env.BLOB_PUBLIC_HOST ?? null

export function mediaUrl(m: Media | null | undefined): string | null {
  if (!m) return null
  const u = m.url
  if (!u) return null
  if (u.startsWith('http://') || u.startsWith('https://')) return u
  if (BLOB_PUBLIC_HOST && m.filename) return `${BLOB_PUBLIC_HOST}/${m.filename}`
  return `${PAYLOAD_URL}${u}`
}
