// Identity, links, and the copy that belongs to no single view. Like every
// file in src/content this is plain data with no asset imports, so the
// selfcheck can load it under Node.

export const site = {
  title: 'Proof of Existence',
  name: 'Andry Paez',
  handle: 'zeapsu',
  url: 'https://zeapsu.github.io/',
  description:
    'Andry Paez, told as eight yes-or-no questions: a fork bomb, four associate degrees, a quantum gas, and a robot at the dining table. Work and CV are one click away.',
  email: 'andryypaez@gmail.com',
  github: 'https://github.com/zeapsu',
  linkedin: 'https://www.linkedin.com/in/andry-lloyd-paez',
  cv: '/resume/Andry_Paez_CV_2026.pdf',
  // Role-tailored one-pagers; the CV above is the full record.
  resumes: [
    { label: 'Robotics', href: '/resume/Andry_Paez_robotics.pdf' },
    { label: 'AI systems', href: '/resume/Andry_Paez_ai_systems.pdf' },
    { label: 'Research software', href: '/resume/Andry_Paez_research_swe.pdf' },
  ],
}

// The two modes and the work view. `ground` is the page ground each one
// owns; it has to agree with the token blocks in index.css and with the
// pre-paint script in index.html (the selfcheck holds all three together).
export const modes = {
  coherence: {
    label: 'Coherence',
    ground: '#ece7dc',
    blurb: 'The story in order.',
  },
  decoherence: {
    label: 'Decoherence',
    ground: '#060609',
    blurb: 'The same person, out of order.',
  },
} as const

export type ModeId = keyof typeof modes
export type ViewId = 'story' | 'work'

export const closing = {
  title: 'Off the clock',
  body: [
    "Off the clock I'm into fishing, combat sports, souls-like games, the occasional MMO, and pickleball. I watch a lot of Marvel and a lot of scary movies, and I spend as much time as I can with my family and the cats.",
    "There's music on all day. It could be R&B, UK garage, EDM, dubstep, jazz, classical, or a JRPG soundtrack, depending on the hour. I also genuinely enjoy grocery shopping.",
  ],
  contact:
    "I'm open to research and engineering work in robotics, AI systems, and scientific software. If any of this is close to what you do, I'd like to hear from you.",
}
