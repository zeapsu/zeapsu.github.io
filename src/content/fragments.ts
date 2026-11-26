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
    id: 'it-from-bit',
    tone: 'shout',
    text: 'It from bit.',
    note: "John Wheeler's phrase. I can't defend it. I don't know enough physics yet to say he was right, and it still follows me around.",
    scene: 'wave',
    at: [-0.16, -0.08, -2],
  },
  {
    id: 'who-asks',
    tone: 'say',
    text: "If everything real is an answered question, who's doing the asking?",
    scene: 'psi',
    at: [0.17, 0.06, 1.5],
  },
  {
    id: 'weak',
    tone: 'say',
    text: 'In the simulation we weakly measure the gas, and every measurement leaves it a slightly different gas.',
    note: 'I think paying attention to a person works the same way.',
    scene: 'wave',
    at: [-0.2, 0.1, 0],
    from: 'bit-5',
  },
  {
    id: 'fork',
    tone: 'code',
    text: ':(){ :|:& };:',
    note: 'Thirteen characters on a spare computer turned my life around. I still think about how small that was.',
    scene: 'fork',
    at: [0.14, -0.1, -4],
    from: 'bit-2',
  },
  {
    id: 'unobserved',
    tone: 'say',
    text: 'For a long time the only people who saw me were my family.',
    note: 'I went unobserved for so long that being looked at felt new.',
    scene: 'drift',
    at: [-0.05, 0.12, 0],
    from: 'bit-1',
  },
  {
    id: 'blink',
    tone: 'code',
    text: '1 -> sleep -> 0',
    note: "My first program on a microcontroller, in 2022, on a board a friend gave me. It turned an LED on, waited, and turned it off. A lot of what I've built since is a longer version of that.",
    scene: 'pulse',
    at: [0.16, -0.06, 2],
    from: 'bit-3',
  },
  {
    id: 'hop',
    tone: 'shout',
    text: 'CS. Math. Physics. Quantum. Robots.',
    note: 'In 2022 I wrote that my curiosity was "constantly getting the better of me." I used to think that was a flaw. Lately I think I\'ve been walking around one question and looking at it from different sides.',
    scene: 'braid',
    at: [-0.18, -0.04, 2],
    from: 'bit-3',
  },
  {
    id: 'afraid',
    tone: 'aside',
    text: 'Afraid of AI. Then using it. Then trying to control it. Now I mostly want to understand what I ship.',
    scene: 'table',
    at: [0.2, 0.08, -1.5],
    from: 'bit-6',
  },
  {
    id: 'blackbox',
    tone: 'say',
    text: '"It is ok not to fully understand a concept if you at least know how to use it."',
    note: 'I wrote that in 2022 while I was learning how adders work, and I called it the black-box mentality. I still lean on it. It is also the habit that caught up with me in front of my poster four years later.',
    scene: 'loop',
    at: [-0.19, 0.04, 1],
    from: 'bit-6',
  },
  {
    id: 'writing',
    tone: 'shout',
    text: 'Writing is thinking.',
    note: 'I gave some of mine away for a while and I want it back.',
    scene: 'wave',
    at: [0.04, -0.1, 0],
    from: 'bit-6',
  },
  {
    id: 'powerful',
    tone: 'say',
    text: 'An 8 GB computer the size of my hand, and it made me feel powerful.',
    scene: 'circuit',
    at: [-0.2, 0.06, 3],
    from: 'bit-7',
  },
  {
    id: 'tagalog',
    tone: 'say',
    text: 'My family at the dining table, laughing at a robot in Tagalog.',
    note: "Nothing I'd built had ever done that to a room.",
    scene: 'robot',
    at: [0.18, -0.06, -2],
    from: 'bit-7',
  },
  {
    id: 'forty',
    tone: 'say',
    text: "In 2022 I planned a 40 Hz oscillator because I'd read it might help my mom sleep.",
    note: "I couldn't read a schematic yet. I wanted to build it anyway.",
    scene: 'pulse',
    at: [-0.18, 0.08, -1.5],
    from: 'bit-3',
  },
  {
    id: 'partner',
    tone: 'say',
    text: "I don't want a robot that pretends to be my friend. I want one that holds the flashlight and knows when to stop and ask.",
    scene: 'loop',
    at: [0.17, 0.1, 1],
    from: 'bit-8',
  },
  {
    id: 'mirror',
    tone: 'code',
    text: 'zeaP | Paez',
    note: "My handle is my last name read backwards, with su tacked on for superuser. I've been signing things with a reflection for years, and I'm still not sure which of us is the model.",
    scene: 'mirror',
    at: [0, -0.14, 0],
  },
  {
    id: 'portfolio',
    tone: 'aside',
    text: '"I am motivated to make a creative personal portfolio as well as start 3D designing again."',
    note: "That's me on November 1, 2022, after looking at some three.js demos. It took a few tries, and you're looking at the latest one.",
    scene: 'psi',
    at: [-0.18, 0.06, 2],
    from: 'bit-3',
  },
  {
    id: 'music',
    tone: 'aside',
    text: 'R&B. UK garage. EDM. Dubstep. Jazz. Classical. JRPG soundtracks.',
    note: "Something is always playing. It's how I keep the noise in my head organized.",
    scene: 'wave',
    at: [0.19, 0.1, 2.5],
  },
  {
    id: 'grocery',
    tone: 'say',
    text: 'I genuinely enjoy grocery shopping.',
    note: 'Every aisle is a decision I actually get to finish.',
    scene: 'ratio',
    at: [-0.2, -0.08, -3],
  },
  {
    id: 'fishing',
    tone: 'say',
    text: 'Fishing is the opposite of a feedback loop. You measure almost nothing and act almost never.',
    note: 'It works on me anyway.',
    scene: 'garden',
    at: [0.16, 0.05, 1],
  },
  {
    id: 'promise',
    tone: 'code',
    text: 'It.Will.Get.Better',
    note: 'Underneath that I added "I Promise." I wrote it in 2022 about a half-finished website, and I read it differently now.',
    scene: 'drift',
    at: [0, -0.1, 0],
  },
  {
    id: 'night-garden',
    tone: 'say',
    text: 'I built a silly little Zen garden to take my mind off a stressful stretch.',
    note: "Gubba rakes it when I don't feel like it.",
    scene: 'garden',
    at: [-0.14, 0.1, -1],
    from: 'garden',
  },
  {
    id: 'proof',
    tone: 'shout',
    text: 'Proof of existence.',
    note: "Nobody asked me for one. I think I'm the one who wanted it.",
    scene: 'exists',
    at: [0.1, -0.08, 0],
  },
]

export const outro = {
  code: '01011010',
  body: 'Eight answers, one letter. The ordered version is on the other side.',
  cta: 'Cohere',
}
