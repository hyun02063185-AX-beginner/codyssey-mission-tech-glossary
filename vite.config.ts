import { existsSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { parseStoryboardV04 } from './src/b32Story/parseStoryboardV04'
import { parseStoryboardV05 } from './src/b32Story/parseStoryboardV05'
import { parseQuestsV06 } from './src/b32Story/parseQuestsV06'

const content = new URL('./content/', import.meta.url)
const mission = new URL('mission-stories/main-m06/', content)

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    react(),
    ...(mode === 'b32-v04' || mode === 'b32-v05' || mode === 'b32-v06' ? [{
      name: `validate-${mode}-storyboard`,
      apply: 'build' as const,
      buildStart() {
        const assets = {
          termExists: (id: string) => existsSync(new URL(`terms/${id}.md`, content)),
          readSvg: (name: string) => {
            const path = new URL(`assets/${name}`, mission)
            return existsSync(path) ? readFileSync(path, 'utf8') : undefined
          },
        }
        if (mode === 'b32-v04') {
          parseStoryboardV04(readFileSync(new URL('storyboard-v0.4.md', mission), 'utf8'), assets)
        } else {
          const lesson = parseStoryboardV05(readFileSync(new URL('storyboard-v0.5.md', mission), 'utf8'), assets)
          if (mode === 'b32-v06') parseQuestsV06(readFileSync(new URL('quests-v0.6.md', mission), 'utf8'), lesson.screens, assets.termExists)
        }
      },
    }] : []),
  ],
  test: { exclude: ['**/node_modules/**', 'playwright/**'] },
}))
