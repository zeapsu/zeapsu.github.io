// Run: node src/content/jobs.selfcheck.ts
// Content, voice, and token invariants for the site. CI runs this before
// every deploy. The file keeps its old name because the deploy workflow
// calls it by path.
import assert from 'node:assert'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { site, modes, closing } from './site.ts'
import { hero, premise, chapters, interlude, qed, BYTE } from './story.ts'
import { intro as fragIntro, fragments, outro } from './fragments.ts'
import * as work from './work.ts'

const root = fileURLToPath(new URL('../../', import.meta.url))
const read = (rel: string) => readFileSync(root + rel, 'utf8')
const html = read('index.html')
const css = read('src/index.css')

// Every string a visitor can read, per view.
const storyText = JSON.stringify([hero, premise, chapters, interlude, qed, closing])
const fragText = JSON.stringify([fragIntro, fragments, outro])
const workText = JSON.stringify(work)
const allText = [storyText, fragText, workText, JSON.stringify(site)].join('\n')

// 1. The story is eight chapters whose answers read as one byte.
assert.deepStrictEqual(
  chapters.map((c) => c.id),
  [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `bit-${n}`),
)
assert.strictEqual(chapters.map((c) => c.bit).join(''), BYTE, 'chapter bits spell BYTE')
assert.strictEqual(BYTE, '01011010')
assert.strictEqual(String.fromCharCode(parseInt(BYTE, 2)), qed.letter, 'BYTE is the ASCII code of the letter')
assert.strictEqual(qed.letter, site.handle[0].toUpperCase(), 'the letter is the first letter of the handle')
assert.strictEqual(BYTE, BYTE.split('').reverse().join(''), 'the copy says the byte is a palindrome')
assert.strictEqual(outro.code, BYTE)
for (const c of chapters) {
  assert.strictEqual(c.answer, c.bit ? 'Yes.' : 'No.', `${c.id} answer matches its bit`)
  assert.ok(c.question.endsWith('?'), `${c.id} is a question`)
  assert.ok(c.body.length >= 3, `${c.id} has a body`)
}

// 2. Voice. No em dashes or horizontal bars anywhere a visitor could see
// them, which in practice means every source file and the page shell.
const walk = (dir: string): string[] =>
  readdirSync(root + dir).flatMap((name) => {
    const rel = `${dir}/${name}`
    return statSync(root + rel).isDirectory() ? walk(rel) : [rel]
  })
// Built from code points so this file passes its own check.
const DASH = new RegExp(`[${String.fromCharCode(0x2014, 0x2015)}]`)
const sources = [...walk('src').filter((f) => /\.(ts|tsx|css)$/.test(f)), 'index.html']
for (const f of sources) {
  assert.ok(!DASH.test(read(f)), `${f} contains an em dash`)
}
for (const [label, re] of [
  ['"quiet" as a mood word', /\bquiet/i],
  ['"Applied Math"', /applied math/i],
  ['judo', /\bjudo\b/i],
] as const) {
  assert.ok(!re.test(allText), `copy contains ${label}`)
}

// 3. Scope. Projects that were cut from the site stay cut, and nothing
// private leaks into the copy or the page shell.
for (const re of [/\bkalshi\b/i, /\bsage\b/i, /\bmoir.\b/i, /daily-hub/i, /\bhindsight\b/i, /dotfiles/i]) {
  assert.ok(!re.test(allText), `copy mentions a cut project: ${re}`)
}
const shipped = allText + '\n' + html
assert.ok(!/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/.test(shipped), 'looks like a phone number')
assert.ok(!/\b\d{1,3}(\.\d{1,3}){3}\b/.test(shipped), 'looks like an IP address')
assert.ok(!/tailnet|tailscale/i.test(shipped), 'mentions private network details')
// The one published address lives in site.ts and nowhere else.
const emails = sources.flatMap((f) => read(f).match(/[\w.+-]+@[\w-]+\.(com|net|org|edu|io)\b/g) ?? [])
assert.deepStrictEqual(emails, [site.email], 'exactly one address, defined once in site.ts')
assert.match(site.email, /^[\w.+-]+@[\w-]+\.com$/)

// 4. The numbers the site quotes. Each must appear in the story and in the
// work view, so the two can't drift apart.
for (const n of ['1,880', '161 s', '85.6 ms', '2,048', '2e-16', '0.487', '0.846', '5.6%', '0.02%', '61 MB', '31-bond']) {
  assert.ok(storyText.includes(n), `story quotes ${n}`)
  assert.ok(workText.includes(n), `work view quotes ${n}`)
}
// The original solver is credited to its author in both views.
assert.ok(storyText.includes('Dr. Hurst wrote the original solver'))
assert.ok(workText.includes('Dr. Hurst wrote the original solver'))
// The private controller is described without a link.
const bridge = work.entries.find((e) => e.id === 'reachy-bridge')
assert.ok(bridge && !bridge.links && /private/i.test(bridge.note ?? ''), 'reachy-bridge has no links and says it is private')

// 5. Links between views resolve.
const workIds = new Set([...work.entries.map((e) => e.id), 'experience', 'education', 'honors', 'tools'])
assert.strictEqual(work.entries.length, 5, 'five work entries')
for (const c of [...chapters, interlude]) {
  if (c.work) assert.ok(workIds.has(c.work), `${c.id} links to a missing work anchor ${c.work}`)
}
const storyIds = new Set([...chapters.map((c) => c.id), interlude.id, qed.id])
assert.strictEqual(new Set(fragments.map((f) => f.id)).size, fragments.length, 'fragment ids are unique')
for (const f of fragments) {
  if (f.from) assert.ok(storyIds.has(f.from), `fragment ${f.id} links to a missing chapter ${f.from}`)
  assert.ok(Math.abs(f.at[0]) <= 0.25 && Math.abs(f.at[1]) <= 0.2, `fragment ${f.id} sits on screen`)
}

// 6. Every scene has a field layer, and every media key has an asset.
// scenes.ts and media.ts import images, so they are read as text here.
const scenes = read('src/field/scenes.ts')
const layers = new Set(scenes.match(/export const LAYERS = \[([^\]]*)\]/)![1].match(/[\w-]+/g))
const used = [hero, ...chapters, interlude, ...fragments].flatMap((x) => ('scene' in x ? [x.scene] : []))
for (const s of new Set([...used, 'wave', 'portrait', 'avatar'])) {
  const names = s === 'portrait' || s === 'avatar' ? [`${s}-ink`, `${s}-light`] : [s]
  for (const n of names) assert.ok(layers.has(n), `scene ${s} has no layer ${n}`)
}
const mediaSrc = read('src/content/media.ts')
const mediaKeys = new Set([...mediaSrc.matchAll(/^ {2}'?([\w-]+)'?: \{/gm)].map((m) => m[1]))
const figures = [...chapters.flatMap((c) => c.figures ?? []), interlude.figure]
for (const f of figures) if (f.kind === 'image') assert.ok(mediaKeys.has(f.media), `figure media ${f.media}`)
for (const e of work.entries) for (const k of e.media ?? []) assert.ok(mediaKeys.has(k), `${e.id} media ${k}`)
for (const m of mediaSrc.matchAll(/from '(\.\.\/assets\/[^']+)'/g)) {
  assert.ok(existsSync(root + 'src/content/' + m[1]), `asset ${m[1]} exists`)
}

// 7. Each mode owns one page ground, and the stylesheet, the data, and the
// pre-paint script in index.html agree on it.
for (const [id, mode] of Object.entries(modes)) {
  const block = css.match(new RegExp(`:root\\[data-mode='${id}'\\]\\s*\\{([^}]*)\\}`))
  assert.ok(block, `index.css has a token block for ${id}`)
  assert.ok(block![1].includes(`--ground: ${mode.ground};`), `${id} css ground is ${mode.ground}`)
  assert.ok(html.includes(mode.ground), `index.html carries the ${id} ground`)
}
assert.match(html, new RegExp(`<meta name="theme-color" content="${modes.coherence.ground}"`))

// 8. The page shell matches the data, and everything it points at exists.
const title = `${site.title} · ${site.name}`
assert.ok(html.includes(`<title>${title}</title>`), 'document title')
assert.strictEqual(html.split(`content="${title}"`).length - 1, 2, 'og and twitter titles')
assert.strictEqual(html.split(`content="${site.description}"`).length - 1, 3, 'three descriptions')
assert.ok(html.includes(`content="${site.url}og.png"`), 'og image url')
const pub = (href: string) => root + 'public' + href
for (const href of [site.cv, ...site.resumes.map((r) => r.href), ...work.honors.flatMap((h) => h.credential ?? [])]) {
  assert.ok(existsSync(pub(href)), `public${href} exists`)
}
const og = readFileSync(pub('/og.png'))
assert.deepStrictEqual([og.readUInt32BE(16), og.readUInt32BE(20)], [1200, 630], 'og.png is 1200x630')

// 9. Outbound links are https, and none of them points at a private repo.
const hrefs = [...allText.matchAll(/https?:\/\/[^"\\\s]+/g)].map((m) => m[0])
for (const h of hrefs) {
  assert.ok(h.startsWith('https://'), `${h} is not https`)
  assert.ok(!/reachy|logs/i.test(h), `${h} looks like a private repository`)
}

console.log(`selfcheck passed: ${chapters.length} chapters, ${fragments.length} fragments, ${work.entries.length} work entries`)
