import { deepStrictEqual } from "node:assert"
import { test } from "node:test"
import { FullSlug, SimpleSlug } from "../../util/path"
import { addFolderLinks, isNotesGraphPage } from "./graphFolderLinks"

test("shows only notes pages except indexes of top-level folders", () => {
  const slugs = [
    "index",
    "works/index",
    "notes/index",
    "notes/physics/index",
    "notes/mathematics/index",
    "notes/mathematics/heat_equation",
    "notes/mathematics/sde/index",
    "notes/mathematics/sde/example",
  ] as FullSlug[]

  deepStrictEqual(slugs.filter(isNotesGraphPage), [
    "notes/mathematics/heat_equation",
    "notes/mathematics/sde/index",
    "notes/mathematics/sde/example",
  ])
})

test("connects pages only to an existing index in the same folder", () => {
  const slugs = [
    "index",
    "home",
    "notes/computer/index",
    "notes/computer/process",
    "notes/computer/memory",
    "notes/computer/nested/index",
    "notes/computer/nested/page",
    "notes/other/page",
  ] as FullSlug[]
  const links = [{ source: "notes/computer/process", target: "notes/computer/" }] as {
    source: SimpleSlug
    target: SimpleSlug
  }[]

  addFolderLinks(slugs, links)

  deepStrictEqual(links, [
    { source: "notes/computer/process", target: "notes/computer/" },
    { source: "/", target: "home" },
    { source: "notes/computer/", target: "notes/computer/memory" },
    { source: "notes/computer/nested/", target: "notes/computer/nested/page" },
  ])
})
