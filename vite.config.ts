import { existsSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { parseStoryboardV04 } from './src/b32Story/parseStoryboardV04'
import { parseStoryboardV05 } from './src/b32Story/parseStoryboardV05'
import { parseQuestsV06 } from './src/b32Story/parseQuestsV06'
import { parseLearningV07, readLabIdsV07 } from './src/b32Story/parseLearningV07'
import { parseLearningV08 } from './src/b32Story/parseLearningV08'

const content = new URL('./content/', import.meta.url)
const mission = new URL('mission-stories/main-m06/', content)
const validateV08 = (mode: string) => ['production', 'development', 'b32-v08'].includes(mode)
const validateLearning = (mode: string) => validateV08(mode) || mode === 'b32-v07'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    react(),
    ...(validateLearning(mode) || mode === 'b32-v04' || mode === 'b32-v05' || mode === 'b32-v06' ? [{
      name: `validate-${validateV08(mode) ? 'b32-v08' : mode}-storyboard`,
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
          if (mode === 'b32-v06' || validateLearning(mode)) {
            const previous = parseQuestsV06(readFileSync(new URL('quests-v0.6.md', mission), 'utf8'), lesson.screens, assets.termExists)
            if (validateLearning(mode)) {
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
                if (id === 'Lab08') {
                  const output = read('assets/evidence/lab-v0.3-owner-2026-11-25.txt')
                    .split('## Lab 08 ·')[1]?.split('## Lab 09 ·')[0] ?? ''
                  return ['COMMIT', 'PR'].every(kind => output.includes('=== 검토용 초안: ' + kind + ' ===')) &&
                    (output.match(/AI API 요청 횟수: 1/g) ?? []).length === 2
                }
                if (id === 'Lab03-MM') return lab.includes('===== git diff (끝 2줄) =====')
                return ['COMMIT_SYSTEM', 'PR_SYSTEM'].includes(id) && prompts.includes(id + ' = """')
              }
              const sources = {
                ...assets, screens: lesson.screens, labIds: readLabIdsV07(lab), hasRecord,
                legacyIds: [...lesson.screens, ...previous.stages].map(screen => screen.id),
              }
              if (validateV08(mode)) parseLearningV08(read('learning-v0.8.md'), sources)
              else parseLearningV07(read('learning-v0.7.md'), sources)
            }
          }
        }
      },
    }] : []),
  ],
  test: { exclude: ['**/node_modules/**', 'playwright/**'] },
}))
