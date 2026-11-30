import { existsSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { parseStoryboardV04 } from './src/b32Story/parseStoryboardV04'
import { parseStoryboardV05 } from './src/b32Story/parseStoryboardV05'
import { parseQuestsV06 } from './src/b32Story/parseQuestsV06'
import { parseLearningV07, readLabIdsV07 } from './src/b32Story/parseLearningV07'

const content = new URL('./content/', import.meta.url)
const mission = new URL('mission-stories/main-m06/', content)
const validateV07 = (mode: string) => mode === 'production' || mode === 'development' || mode === 'b32-v07'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    react(),
    ...(validateV07(mode) || mode === 'b32-v04' || mode === 'b32-v05' || mode === 'b32-v06' ? [{
      name: `validate-${validateV07(mode) ? 'b32-v07' : mode}-storyboard`,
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
          if (mode === 'b32-v06' || validateV07(mode)) {
            const previous = parseQuestsV06(readFileSync(new URL('quests-v0.6.md', mission), 'utf8'), lesson.screens, assets.termExists)
            if (validateV07(mode)) {
              const read = (name: string) => readFileSync(new URL(name, mission), 'utf8')
              const v04 = read('assets/evidence/repro-v0.4-claude-2026-11-28.txt')
              const v05 = read('assets/evidence/repro-v0.5-claude-2026-11-28.txt')
              const lab = read('lab-guide-v0.3-r1.md')
              const prompts = readFileSync(new URL('./src/b32Story/prompts-v04.txt', import.meta.url), 'utf8')
              const tokens = JSON.parse(read('assets/evidence/max-tokens-v0.5-claude-2026-11-28.json'))
              const hasRecord = (id: string) => {
                if (/^R\d+$/.test(id)) return new RegExp('^## ' + id + ' · ', 'm').test(Number(id.slice(1)) < 10 ? v04 : v05)
                if (id === 'R9-P2') return /^P2 .+?→ .+$/m.test(v04) && /^----- P2$/m.test(v04)
                if (id === 'token-results') return typeof tokens.draft === 'string' && tokens.total_units === 57 &&
                  Array.from({ length: tokens.total_units + 1 }, (_, i) => tokens.results[i]?.result).every(Boolean)
                if (id === 'Lab03') return lab.includes('===== git diff =====')
                if (id === 'Lab03-MM') return lab.includes('===== git diff (끝 2줄) =====')
                return ['COMMIT_SYSTEM', 'PR_SYSTEM'].includes(id) && prompts.includes(id + ' = """')
              }
              parseLearningV07(read('learning-v0.7.md'), {
                ...assets, screens: lesson.screens, labIds: readLabIdsV07(lab), hasRecord,
                legacyIds: [...lesson.screens, ...previous.stages].map(screen => screen.id),
              })
            }
          }
        }
      },
    }] : []),
  ],
  test: { exclude: ['**/node_modules/**', 'playwright/**'] },
}))
