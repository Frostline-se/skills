// Checks every skill the same way the app does. Run: node check.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const errors = []
const ids = readdirSync('skills')
for (const id of ids) {
  const file = `skills/${id}/SKILL.md`
  const bad = (why) => errors.push(`${file}: ${why}`)
  if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(id)) bad('the folder name may only have lowercase letters, digits and hyphens')
  if (['review', 'computer-use'].includes(id)) bad('belongs to the app and is not updated from here')
  if (!existsSync(file)) { bad('missing'); continue }
  const text = readFileSync(file, 'utf8')
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text)
  if (!m) { bad('must start with --- and the name and description'); continue }
  for (const key of ['name', 'description', 'name_en', 'description_en']) if (!new RegExp(`^${key}: *\\S`, 'm').test(m[1])) bad(`${key} is missing`)
  const min = /^min_app: *(.*)$/m.exec(m[1])
  if (min && !/^\d+\.\d+\.\d+$/.test(min[1].trim())) bad('min_app must look like 0.4.0')
  if (!text.slice(m[0].length).trim()) bad('has no instructions')
  if (text.length > 40_000) bad('is longer than 40,000 characters')
}
if (!ids.length) errors.push('there are no skills')
console.log(errors.length ? errors.join('\n') : `${ids.length} skills are fine`)
process.exit(errors.length ? 1 : 0)
