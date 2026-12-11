// The prelude: six lines from the story, out of order and without context,
// shown on the dark ground before the story starts. Each one is real DOM
// text; `at` is where it sits in the viewport when it is in focus (fractions
// from center, then a tilt in degrees), and `from` is the chapter it comes
// from, which the story then tells in full.
import type { SceneId } from './story.ts'

export interface Fragment {
  id: string
  /** typographic scale: shout is display type, code is mono */
  tone: 'shout' | 'say' | 'code'
  text: string
  scene: SceneId
  at: [number, number, number]
  from: string
}

export const fragments: Fragment[] = [
  {
    id: 'makulit',
    tone: 'shout',
    text: 'Makulit.',
    scene: 'ripple',
    at: [-0.17, -0.06, -2],
    from: 'ch-1',
  },
  {
    id: 'vault',
    tone: 'say',
    text: 'Push, settle, jump.',
    scene: 'vault',
    at: [0.02, -0.12, 0],
    from: 'ch-2',
  },
  {
    id: 'fork',
    tone: 'code',
    text: ':(){ :|:& };:',
    scene: 'fork',
    at: [0.18, -0.04, -2.5],
    from: 'ch-4',
  },
  {
    id: 'procrastination',
    tone: 'say',
    text: 'Productive procrastination.',
    scene: 'table',
    at: [0.04, -0.1, 0],
    from: 'ch-5',
  },
  {
    id: 'tagalog',
    tone: 'say',
    text: 'A robot answering my family in Tagalog.',
    scene: 'robot',
    at: [0.19, 0.06, 2],
    from: 'ch-6',
  },
  {
    id: 'reborn',
    tone: 'shout',
    text: 'Reborn into a loop.',
    scene: 'loop',
    at: [-0.18, 0.04, -1.5],
    from: 'ch-7',
  },
]
