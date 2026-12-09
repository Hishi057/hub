import { FullSlug, SimpleSlug, simplifySlug } from "../../util/path"

type GraphLink = { source: SimpleSlug; target: SimpleSlug }

export function isNotesGraphPage(slug: FullSlug): boolean {
  return slug.startsWith("notes/") && slug !== "notes/index" && !/^notes\/[^/]+\/index$/.test(slug)
}

export function addFolderLinks(slugs: FullSlug[], links: GraphLink[]): void {
  const pages = new Set(slugs)
  const connected = new Set(links.map(({ source, target }) => [source, target].sort().join("\0")))

  for (const slug of slugs) {
    const segments = slug.split("/")
    if (segments.pop() === "index") continue

    const index = [...segments, "index"].join("/") as FullSlug
    if (!pages.has(index)) continue

    const source = simplifySlug(index)
    const target = simplifySlug(slug)
    const key = [source, target].sort().join("\0")
    if (source !== target && !connected.has(key)) {
      links.push({ source, target })
      connected.add(key)
    }
  }
}
