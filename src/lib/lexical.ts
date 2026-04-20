/*
 * Server-side Lexical → HTML renderer.
 *
 * The Payload admin stores rich text as a Lexical JSON AST. We serialise to a
 * plain HTML string at build time using Payload's official converter and
 * inject it into Astro components via `set:html`.
 *
 * No React. No client JS. Runs purely in the Astro build.
 */

import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import {
  convertLexicalToHTML,
  defaultHTMLConverters,
} from '@payloadcms/richtext-lexical/html'

export function lexicalToHtml(data: unknown): string {
  if (!data || typeof data !== 'object') return ''
  const editorState = data as SerializedEditorState
  if (!editorState.root) return ''
  return convertLexicalToHTML({
    converters: defaultHTMLConverters,
    data: editorState,
  })
}
