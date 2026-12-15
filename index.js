import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const name = 'dsh-pixai'
export const inject = ['skills']

/** Register the packaged workflow as a user- and model-invocable DSH skill. */
export function apply(ctx) {
  const skillUrl = new URL('./skills/dsh-pixai/SKILL.md', import.meta.url)
  const raw = readFileSync(skillUrl, 'utf8')
  // DSH's filesystem provider strips YAML frontmatter before exposing content.
  const content = raw.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '').trim()
  if (!content) throw new Error('dsh-pixai: packaged skill is empty')
  return ctx.skills.register({
    name: 'dsh-pixai',
    description: 'Generate PixAI images in a browser, refining and adapting prompts from user text or files.',
    source: 'bundled',
    path: fileURLToPath(skillUrl),
    resourceBase: { kind: 'directory', path: fileURLToPath(new URL('./skills/dsh-pixai/', import.meta.url)) },
    content,
    invocation: { modelInvocable: true, userInvocable: true },
  })
}
