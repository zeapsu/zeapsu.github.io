// Identity, links, and the copy that belongs to no single view. Like every
// file in src/content this is plain data with no asset imports, so the
// selfcheck can load it under Node.

export const site = {
  title: 'Proof of Existence',
  name: 'Andry Paez',
  handle: 'zeapsu',
  url: 'https://zeapsu.github.io/',
  description:
    'Andry Paez, from Manteca and pole vault to Pomona, a fork bomb, a quantum gas, and a robot at the dining table. Work and CV are one click away.',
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

// The two grounds. The page opens on the dark one for the prelude and turns
// to paper where the story starts; the work view is always on paper. Each
// `ground` has to agree with the token blocks in index.css and with the
// pre-paint script in index.html (the selfcheck holds all three together).
export const modes = {
  coherence: { ground: '#ece7dc' },
  decoherence: { ground: '#060609' },
} as const

export type ModeId = keyof typeof modes
export type ViewId = 'story' | 'work'

export const closing = {
  title: 'Off the clock',
  body: [
    "Outside of work I'm into fishing, pickleball, Marvel, scary movies, and hanging out with the cats. I also genuinely enjoy grocery shopping.",
    "There's music on all day, anything from UK garage, EDM, and dubstep to jazz, classical, or a JRPG soundtrack, depending on the hour.",
  ],
  contact:
    "I'm open to research and engineering work in robotics, AI systems, and scientific software. If any of this is close to what you do, I'd like to hear from you.",
}
