// The second mode: the same material as the story, but as short fragments in
// no particular order. Each fragment is real DOM text; `at` is where it sits
// in the viewport when it is in focus (fractions from center, then a tilt in
// degrees), and `from` links back to the chapter it belongs to.
import type { SceneId } from './story.ts'

export interface Fragment {
  id: string
  /** typographic scale: shout is display type, aside and code are mono */
  tone: 'shout' | 'say' | 'aside' | 'code'
  text: string
  note?: string
  scene: SceneId
  at: [number, number, number]
  from?: string
}

export const intro = {
  title: 'Decoherence',
  body: "In physics, decoherence is what happens when a quantum system gets tangled up with everything around it and the clean pattern washes out. That's a fair description of my head most days.",
  hint: "The other side of this site is in order. This side isn't. Keep scrolling and things will come into focus one at a time.",
}

export const fragments: Fragment[] = [
  {
    id: 'makulit',
    tone: 'shout',
    text: 'Makulit.',
    note: "My family's word for a kid who couldn't keep his hands off anything. A lot of what I build now is just a safer version of that.",
    scene: 'ripple',
    at: [-0.17, -0.06, -2],
    from: 'ch-1',
  },
  {
    id: 'beggin',
    tone: 'say',
    text: 'A friend breakdancing to Madcon\'s "Beggin\'" in a garage, and suddenly I needed to learn a windmill.',
    note: 'Most of my obsessions started by catching whatever energy was already in the room.',
    scene: 'ripple',
    at: [0.18, 0.08, 1.5],
    from: 'ch-1',
  },
  {
    id: 'tuba',
    tone: 'say',
    text: 'Four years of marching tuba, mostly spent figuring out how to turn it into an 808 bass.',
    note: 'R&B runs are still my favorite thing a voice can do.',
    scene: 'pulse',
    at: [-0.2, 0.06, 1],
    from: 'ch-2',
  },
  {
    id: 'vault',
    tone: 'say',
    text: 'Push, settle, jump.',
    note: "I cleared my first pole vault on try one, made it to the California Master's meet, and scratched out on graduation day.",
    scene: 'vault',
    at: [0.02, -0.12, 0],
    from: 'ch-2',
  },
  {
    id: 'abandoned',
    tone: 'aside',
    text: 'Explored an abandoned building in Manteca for a short film. Tripped the alarm. Rode home in the back of a police car.',
    note: 'Sounds worse than it was. My heart was full back then.',
    scene: 'drift',
    at: [0.19, 0.1, -1.5],
    from: 'ch-2',
  },
  {
    id: 'turing',
    tone: 'say',
    text: '"We humans are a race that, time after time, exceed our own limitations."',
    note: "I wrote that in December 2018 for a philosophy paper on Turing and Searle while I was failing business school and couldn't write real code yet.",
    scene: 'circuit',
    at: [-0.18, 0.04, 2],
    from: 'ch-3',
  },
  {
    id: 'mmo',
    tone: 'aside',
    text: 'Guild Wars. Mabinogi. PSO2. Dragon Raja. Iruna Online. FFXIV.',
    note: 'Every game I remember fondly is really just a list of the people I met inside it.',
    scene: 'braid',
    at: [0.2, -0.06, 2.5],
    from: 'ch-3',
  },
  {
    id: 'fork',
    tone: 'code',
    text: ':(){ :|:& };:',
    note: 'Thirteen characters on a spare computer in the back of Ono Hawaiian BBQ broke a long dry spell.',
    scene: 'fork',
    at: [0.03, -0.12, -3],
    from: 'ch-4',
  },
  {
    id: 'blink',
    tone: 'code',
    text: '1 -> sleep -> 0',
    note: "My first program on a microcontroller in 2022. It turned an LED on, waited, and turned it off. A lot of what I've built since is a longer version of that.",
    scene: 'pulse',
    at: [-0.16, 0.06, 2],
    from: 'ch-4',
  },
  {
    id: 'forty',
    tone: 'say',
    text: "In 2022 I planned a 40 Hz oscillator because I'd read it might help my mom sleep.",
    note: "I couldn't read a schematic yet. I wanted to build it anyway.",
    scene: 'pulse',
    at: [0.18, -0.08, -1.5],
    from: 'ch-4',
  },
  {
    id: 'hop',
    tone: 'shout',
    text: 'CS. Math. Physics. Quantum. Robots.',
    note: 'In 2022 I wrote that my curiosity was "constantly getting the better of me." Lately I think I\'ve been walking around one question from different sides.',
    scene: 'braid',
    at: [-0.19, -0.04, 2],
    from: 'ch-4',
  },
  {
    id: 'portfolio',
    tone: 'aside',
    text: '"I am motivated to make a creative personal portfolio as well as start 3D designing again."',
    note: "November 1, 2022, after looking at three.js demos. It took a few tries, and you're looking at the latest one.",
    scene: 'psi',
    at: [0.2, 0.08, 1.5],
    from: 'ch-4',
  },
  {
    id: 'weak',
    tone: 'say',
    text: 'In the lab we weakly measure a quantum gas, and every measurement leaves it a slightly different gas.',
    note: 'Paying attention to a person works the same way.',
    scene: 'wave',
    at: [-0.2, 0.1, 0],
    from: 'ch-5',
  },
  {
    id: 'blackbox',
    tone: 'say',
    text: '"It is ok not to fully understand a concept if you at least know how to use it."',
    note: 'I wrote that in 2022 and called it the black-box mentality. It is also the habit that caught up with me in front of my poster four years later.',
    scene: 'table',
    at: [0.17, -0.04, 1],
    from: 'ch-5',
  },
  {
    id: 'writing',
    tone: 'shout',
    text: 'Writing is thinking.',
    scene: 'wave',
    at: [0.04, -0.1, 0],
    from: 'ch-5',
  },
  {
    id: 'it-from-bit',
    tone: 'shout',
    text: 'It from bit.',
    scene: 'wave',
    at: [-0.16, -0.08, -2],
  },
  {
    id: 'powerful',
    tone: 'say',
    text: 'An 8 GB computer the size of my hand, and it made me feel powerful.',
    scene: 'circuit',
    at: [0.2, 0.06, 3],
    from: 'ch-6',
  },
  {
    id: 'tagalog',
    tone: 'say',
    text: 'My family at the dining table, cracking jokes with a robot in Tagalog.',
    scene: 'robot',
    at: [-0.18, -0.06, -2],
    from: 'ch-6',
  },
  {
    id: 'night-garden',
    tone: 'say',
    text: 'I built a silly little Zen garden to take my mind off a stressful stretch.',
    note: "Gubba rakes it when I don't feel like it.",
    scene: 'garden',
    at: [0.16, 0.08, 1],
    from: 'garden',
  },
  {
    id: 'music',
    tone: 'aside',
    text: 'R&B. UK garage. EDM. Dubstep. Jazz. Classical. JRPG soundtracks.',
    note: "Something is always playing. It's how I keep the noise in my head organized.",
    scene: 'ripple',
    at: [-0.17, -0.08, -2],
  },
  {
    id: 'reborn',
    tone: 'shout',
    text: 'Reborn into a loop.',
    scene: 'loop',
    at: [0.18, 0.04, 1.5],
    from: 'ch-7',
  },
  {
    id: 'promise',
    tone: 'aside',
    text: '"It.Will.Get.Better"',
    note: 'A 2022 note about a half-finished website. Still holds up.',
    scene: 'drift',
    at: [-0.02, -0.1, 0],
  },
  {
    id: 'proof',
    tone: 'shout',
    text: 'Proof of existence.',
    note: 'In math you can prove something exists by building one and pointing at it. Still in progress.',
    scene: 'exists',
    at: [0.1, -0.08, 0],
    from: 'ch-7',
  },
]

export const outro = {
  code: 'zeapsu',
  body: 'Seven chapters, in order, on the other side.',
  cta: 'Cohere',
}
