import { watchEffect } from 'vue'

export type MetaTag = {
  name?: string
  property?: string
  'http-equiv'?: string
  content?: string
}

export type MetaLink = {
  rel: string
  href: string
}

export type PageMeta = {
  title?: string
  meta?: MetaTag[]
  link?: MetaLink[]
}

type MetaSource = PageMeta | (() => PageMeta)

function resolveKey(tag: MetaTag): string | undefined {
  if (tag.name) {
    return `name=${tag.name}`
  }

  if (tag.property) {
    return `property=${tag.property}`
  }

  if (tag['http-equiv']) {
    return `http-equiv=${tag['http-equiv']}`
  }

  return undefined
}

function applyTag(tag: MetaTag) {
  const key = resolveKey(tag)

  if (!key) {
    return
  }

  const [attribute, value] = key.split('=')
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${value}"]`
  )

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute ?? '', value ?? '')
    document.head.append(element)
  }

  element.setAttribute('content', tag.content ?? '')
}

function applyLink(link: MetaLink) {
  let element = document.head.querySelector<HTMLLinkElement>(
    `link[rel="${link.rel}"]`
  )

  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', link.rel)
    document.head.append(element)
  }

  element.setAttribute('href', link.href)
}

/**
 * Lightweight replacement for Quasar's `useMeta`.
 *
 * Accepts the same `{ title, meta, link }` shape that `SeoService.setMeta`
 * returns and keeps the document head in sync. A function source is re-run
 * reactively, like `useMeta(() => ...)`.
 */
export function usePageMeta(source: MetaSource) {
  watchEffect(() => {
    const value = typeof source === 'function' ? source() : source

    if (!value) {
      return
    }

    if (value.title) {
      document.title = value.title
    }

    value.meta?.forEach(applyTag)
    value.link?.forEach(applyLink)
  })
}
