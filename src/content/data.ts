// All site copy lives here so it can be audited line-by-line against
// ~/Documents/personal/experience.md. Do not add claims that are not in that file.
import type { JobId } from './jobs'
import deltaShot from '../assets/screenshots/delta.png'
import qaoaShot from '../assets/screenshots/qaoa.png'
import reachyPhoto from '../assets/hardware/reachy.jpg'
import jetsonPhoto from '../assets/hardware/jetson.jpg'

export const identity = {
  name: 'Andry Paez',
  tagline: 'Physics grad who likes building AI systems on hardware I can point at.',
  email: 'andryypaez@gmail.com',
  github: 'https://github.com/zeapsu',
  linkedin: 'https://www.linkedin.com/in/andry-lloyd-paez',
}

export const research = {
  eyebrow: 'now',
  title: 'Simulating ultracold atoms at San Jose State',
  // Display-type pull-stat for the NOW section; the same fact stays in
  // `facts` in full (the stat is aria-hidden decoration of a stated fact).
  pullStat: {
    value: '1,880×',
    label: 'sine-DVR kinetic-matrix construction, 161 s to 85.6 ms, bit-identical',
  },
  body: "Research assistant in the Dept. of Physics & Astronomy, working on spinor Bose-Einstein condensate simulations under weak measurement and feedback with Dr. Hilary Hurst. I packaged Dr. Hurst's simulator and tools as the quantum_gases Python library and built the Spartan HPC interface for Slurm workflows on the SJSU cluster.",
  facts: [
    'Investigated weak measurement and feedback control of spin-domain structure in pseudospin-1/2 BEC simulations, with current focus on feedback-driven target-state preparation',
    'Reduced sine-DVR kinetic-matrix construction from 161 s to 85.6 ms at 2,048 grid points, with bit-identical output',
    'Checked ground-state normalization to 2e-16 error and recovered expected domain-wall width scaling with interaction strength',
    'Fitted domain-wall counts versus quench time in vacuum-noise-seeded interaction-quench ensembles and compared the exponent with Kibble-Zurek theory',
    'Built the notebook-facing Spartan HPC interface (SSH/Slurm submission, job status, validated JSON/HDF5 retrieval) and a rebuildable SQLite catalog',
    'Presented a poster on spin-domain formation under measurement and feedback at the 2026 APS Far West Section Meeting',
  ],
}

export interface Project {
  name: string
  blurb: string
  facts: string[]
  /** facet tags: which lenses feature/sort this project (rename-proof — the
   *  association lives on the project, not on a display-name lookup) */
  jobs: JobId[]
  link?: string
  // A real UI screenshot of the shipped project (private projects show
  // their UI only; privacy is conveyed by the absence of a link).
  image?: string
  imageAlt?: string
}

export const projects: Project[] = [
  {
    name: 'Reachy Bridge',
    jobs: ['robotics', 'ai-systems'],
    blurb:
      'Headless control console for a Reachy Mini robot hosted on a Jetson Orin Nano, built via agentic engineering with coding agents. Private repo, ask me about it.',
    facts: [
      'Directed coding agents in milestone-scoped lanes, then reviewed and merged each PR and verified changes on the powered robot',
      'Ported the Jetson-hosted controller from FastAPI to a Rust/axum binary with an embedded React/TypeScript dashboard (61 MB down to ~6 MB RSS)',
      'Real hardware debugging: built GStreamer webrtcsink from source for ARM64 and fixed silent audio after an OS upgrade via ALSA card mapping and PipeWire volume settings',
      'Added ARM64 CI and MuJoCo simulator regression tests covering known power, wake, and app-handoff bugs',
    ],
  },
  {
    name: 'Quantum computing work',
    jobs: ['physicist'],
    blurb: 'QAOA portfolio optimization and Shor 9-qubit error correction on IBM Quantum hardware.',
    facts: [
      'Added QAOA to an existing portfolio-optimization workflow and benchmarked against CPLEX on a 31-bond problem: 5.6% median gap from QAOA alone, 0.02% after about 20 local-search evaluations',
      "Implemented Shor's 9-qubit error-correcting code and ran it on IBM Quantum hardware via Qiskit Runtime, improving fidelity from 0.487 unprotected to 0.846 (36 percentage points)",
    ],
    link: 'https://github.com/zeapsu/WISER_Optimization_VG',
    image: qaoaShot,
    imageAlt:
      'QAOA benchmark boxplot: optimizer iterations to last improvement versus circuit depth, p = 1 to 5.',
  },
  {
    name: 'Delta',
    jobs: ['swe', 'ai-systems'],
    blurb: 'Self-hosted personal finance app for budgeting, cash flow, and net worth tracking, built with Next.js, Plaid, and Docker.',
    facts: [
      'Ships as cosign-signed container images and a Homebrew formula, designed to run cleanly on a home Jetson or Linux box',
      'Includes an MCP integration layer and synthetic demo mode for safe local inspection and testing',
    ],
    link: 'https://github.com/zeapsu/Delta',
    image: deltaShot,
    imageAlt: 'Delta personal finance dashboard showing synthetic demo cash flow and net worth overview.',
  },
  {
    name: "Gubba's Porch",
    jobs: ['swe'],
    blurb: 'A true-3D 8-bit Zen garden web game with custom Blender assets, cel-shading, dithering, and an autonomous wandering mode.',
    facts: [
      'Built custom low-poly 3D assets in Blender with stylized cel-shading and ordered dithering in the browser',
      'Packaged as a live GitHub Pages web app and installable mobile PWA',
    ],
    link: 'https://zeapsu.github.io/gubbas-porch/',
  },
]

// Quest log: education + work as a completed quest chain. The pre-2021
// years are rendered as one honest "time away" line — the Cal Poly stint is
// on experience.md's exclusions list, so it is named nowhere on the site.
export const questLog = {
  eyebrow: 'path',
  title: 'Background',
  intro:
    'The route here was not a straight line: community college to a physics degree to an RA position.',
  quests: [
    {
      period: 'before 2021',
      title: 'The long way round',
      detail: 'A few years finding the way to community college and physics.',
      status: 'done' as const,
    },
    {
      period: '2021 – 2024',
      title: 'Modesto Junior College',
      detail:
        'Four associate degrees, all with honors: Computer Science, Mathematics, Physics, and Language & Rationality. President’s List five times, GPA 3.73.',
      status: 'done' as const,
    },
    {
      period: '2024 – 2026',
      title: 'San Jose State University',
      detail:
        'B.S. Physics, GPA 3.80, Dean’s Scholar. Quantum mechanics, quantum information science, and computational methods.',
      status: 'done' as const,
    },
    {
      period: '2026 – present',
      title: 'Research Assistant, SJSU Physics',
      // Deduplicated: the full research story lives in the NOW section above.
      detail: 'Spinor Bose-Einstein condensate simulations with Dr. Hilary Hurst. The work in Now, above.',
      status: 'active' as const,
    },
  ],
}

// Skill field: one cloud, four wavelengths (the four jobs). The active
// facet's motes catch the light; the rest grey out. Tokens are the audited
// skill strings re-chunked to cloud size — every token traces to
// experience.md's skills/projects sections, nothing added.
export const skillTree: { job: JobId; branch: string; skills: string[] }[] = [
  {
    job: 'physicist',
    branch: 'Physics',
    skills: [
      'Quantum information',
      'Qiskit',
      'QAOA',
      'Shor-code error correction',
      'NumPy',
      'FFT/spectral methods',
      'Monte Carlo',
      'Gross-Pitaevskii simulation',
      'HDF5',
      'Slurm/HPC',
    ],
  },
  {
    job: 'ai-systems',
    branch: 'AI Systems',
    skills: [
      'Local inference',
      'llama.cpp (ARM64 CUDA source build)',
      'Ollama',
      'quantization-aware selection',
      'I-quants',
      'tool calling',
      'MCP',
      'multi-agent review gates',
      'agent harnesses',
      'faster-whisper',
      'edge deployment',
    ],
  },
  {
    job: 'swe',
    branch: 'Research Software Engineering',
    skills: [
      'Python',
      'TypeScript',
      'Rust (axum/Tauri)',
      'C/C++',
      'FastAPI',
      'Next.js/React',
      'WebSockets/SSE',
      'Docker',
      'SQLite',
      'CI',
      'pytest',
      'Playwright-driven verification',
    ],
  },
  {
    job: 'robotics',
    branch: 'Robotics',
    skills: [
      'edge inference',
      'voice + vision pipelines',
      'Jetson Orin Nano',
      'GStreamer',
      'ALSA/PipeWire',
      'MuJoCo sim testing',
      'systemd',
      'ESP32 firmware',
    ],
  },
]

// Achievements: understated trophy grid. Degrees/honors from the education
// section, certificates from the certificates section of experience.md.
// `credential` links the actual scan (public/certificates/) for the ones that
// have a real document behind them; the trophy becomes clickable when set.
export interface Achievement {
  title: string
  detail: string
  credential?: string
}

// Grouped by source so SJSU and MJC honors read separately. Degrees live in
// the Background timeline only (the MJC entry lists all four); this grid is
// honors and certificates, no duplication.
export const achievementGroups: { label: string; items: Achievement[] }[] = [
  {
    label: 'San Jose State',
    items: [
      { title: 'Dean’s Scholar', detail: 'Fall 2024 and Fall 2025' },
      { title: 'Sigma Pi Sigma', detail: 'Physics honor society (AIP/SPS), lifetime member, 2026' },
      {
        title: 'APS Far West Poster',
        detail: 'Domain Formation under Measurement and Feedback in a pseudospin-1/2 BEC, Oct 2026',
      },
    ],
  },
  {
    label: 'Modesto Junior College',
    items: [{ title: 'President’s List × 5', detail: '2021 – 2024' }],
  },
  {
    label: 'Programs & certificates',
    items: [
      {
        title: '2025 Quantum Program, WISER',
        detail: 'Quantum algorithms for portfolio optimization, 2025',
        credential: '/certificates/wiser-project-2025.jpg',
      },
      { title: 'QBronze169 Diploma', detail: 'QWorld, 2025', credential: '/certificates/qbronze169.jpg' },
      {
        title: 'PennyLane LCU Challenge',
        detail: 'Womanium & WISER, 2025',
        // SVG (vector): the source PDF renders cut off in-browser.
        credential: '/certificates/pennylane-lcu.svg',
      },
    ],
  },
]
// Flat view for the plain fallback.
export const achievements: Achievement[] = achievementGroups.flatMap((g) =>
  g.items.map((a) => ({ ...a, detail: `${g.label}: ${a.detail}` })),
)

export const contact = {
  body: 'Open to AI systems and research software roles. The quickest way to reach me:',
  // The download resolves to the active focus's resume (see `resumes`); this
  // line explains the focus-aware behavior.
  resumeNote: 'The resume matches the focus you pick above.',
}

// Job-aware resume downloads (public/resume/, opened in a new tab). One per
// job; the full CV is the default for the no-job plain-text path.
export const resumes: Record<JobId, string> = {
  physicist: '/resume/Andry_Paez_CV_2026.pdf',
  'ai-systems': '/resume/Andry_Paez_ai_systems.pdf',
  swe: '/resume/Andry_Paez_research_swe.pdf',
  robotics: '/resume/Andry_Paez_robotics.pdf',
}
// One source of truth for the CV path (also the physicist's resume).
export const resumeDefault = resumes.physicist

// Real hardware photos for the Roboticist figure. Deliberately real, never
// AI-painted (workbench honesty rule). `alt` is the full a11y description;
// `caption` is the terse visible line; `w`/`h` are intrinsic pixel dimensions
// so the browser reserves space and the lazy images don't shift layout.
export const hardware: { src: string; alt: string; caption: string; w: number; h: number }[] = [
  {
    src: reachyPhoto,
    alt: 'A Reachy Mini Lite on its Jetson Orin Nano, an ESP32 breadboard running pixel-art firmware, LazyVim open on the monitor.',
    caption: 'Reachy Mini on its Jetson host, ESP32 firmware on the breadboard.',
    w: 1050,
    h: 1400,
  },
  {
    src: jetsonPhoto,
    alt: 'A Jetson Orin Nano Developer Kit, the headless edge box that hosts the Reachy.',
    caption: 'The Jetson Orin Nano that runs it all.',
    w: 1050,
    h: 1400,
  },
]

// The closing sheet: who I am off the clock, then the contact essentials.
// Interests trace to experience.md's Personal section (cleared 2026-07-07).
export const about = {
  eyebrow: 'about',
  title: 'Off the clock',
  body: 'Away from the keyboard: fishing, combat sports, occasional MMOs, souls-like games, Marvel and scary movies, pickleball, and time with family and the cats. Music runs all day: R&B, UK garage, EDM, dubstep, jazz, classical, JRPG soundtracks. I genuinely enjoy grocery shopping.',
}
