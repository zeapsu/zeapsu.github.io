// The work view: the record without the story, for someone arriving from a
// CV. Every line traces to ~/Documents/personal/experience.md and keeps that
// file's scope (no proxy metrics, no claims past what the sources support).

export interface WorkEntry {
  /** anchor id, linked from the story chapters */
  id: string
  title: string
  meta: string
  summary: string
  facts: string[]
  links?: { label: string; href: string }[]
  /** media keys resolved in media.ts */
  media?: string[]
  note?: string
}

export const intro = {
  line: 'Physics graduate and research assistant at San Jose State University.',
  body: "I work on measurement and feedback control in simulations of quantum gases, and at home I build the systems around a small robot. I'm interested in robotics, feedback control, and machine learning for physical systems.",
}

export const entries: WorkEntry[] = [
  {
    id: 'research',
    title: 'Measurement and feedback in spinor Bose-Einstein condensates',
    meta: 'Research assistant, Dept. of Physics & Astronomy, San Jose State University. Feb 2026 to present. Advisor: Dr. Hilary Hurst.',
    summary:
      'Simulations of a pseudospin-1/2 condensate under weak measurement and feedback, with a current focus on feedback-driven target-state preparation. Dr. Hurst wrote the original solver. I extended, packaged, tested, and scaled the code around it.',
    facts: [
      "Packaged Dr. Hurst's simulator and research tools as the installable quantum_gases Python library with command-line scripts",
      'Reduced sine-DVR kinetic-matrix construction from 161 s to 85.6 ms at 2,048 grid points, about 1,880x, with bit-identical output',
      'Built the notebook-facing Spartan HPC interface for SSH/Slurm submission, job status, and validated JSON/HDF5 retrieval, with a rebuildable SQLite catalog of saved HDF5 artifacts',
      'Checked ground-state normalization to 2e-16 error and recovered the expected domain-wall width scaling with interaction strength',
      'Fitted domain-wall counts versus quench time in vacuum-noise-seeded interaction-quench ensembles and compared the exponent with Kibble-Zurek theory',
      'Presented the poster "Domain Formation under Measurement and Feedback in a pseudospin-1/2 Bose-Einstein Condensate" (A. Paez and H. M. Hurst) at the APS Far West Section Meeting, October 2026',
    ],
  },
  {
    id: 'reachy-bridge',
    title: 'Reachy Bridge',
    meta: 'Headless robot controller. Jun 2026 to present. Agentic engineering with coding agents.',
    summary:
      'A controller for a Reachy Mini robot hosted on a headless Jetson Orin Nano. I direct coding agents in milestone-scoped lanes, review and merge each pull request, and test every change on the powered robot.',
    facts: [
      'Ported the Jetson-hosted controller from FastAPI to a single Rust/axum binary with an embedded React/TypeScript dashboard, cutting memory use from 61 MB to about 6 MB RSS',
      'Built the GStreamer webrtcsink plugin from source for ARM64 to stream the Jetson camera',
      'Traced silent audio after an OS upgrade to ALSA card remapping and a PipeWire volume setting',
      'Added ARM64 CI and MuJoCo simulator regression tests for known power, wake, and app-handoff bugs',
    ],
    media: ['reachy', 'jetson'],
    note: 'The repository is private. Ask me about it.',
  },
  {
    id: 'quantum',
    title: 'Quantum computing: QAOA and Shor\'s code',
    meta: 'Womanium and WISER quantum program, Aug 2025. San Jose State coursework, Dec 2024.',
    summary:
      'Two projects that took an algorithm from the math to something that runs, one on a benchmark against a classical solver and one on real quantum hardware.',
    facts: [
      'Added QAOA to an existing portfolio-optimization workflow and benchmarked it against CPLEX on a 31-bond problem: 5.6% median gap from QAOA alone, 0.02% after about 20 local-search evaluations',
      "Implemented Shor's 9-qubit error-correcting code in Qiskit and ran it on IBM Quantum hardware through Qiskit Runtime, improving fidelity from 0.487 unprotected to 0.846 (36 percentage points)",
    ],
    links: [{ label: 'QAOA repository', href: 'https://github.com/zeapsu/WISER_Optimization_VG' }],
    media: ['qaoa'],
  },
  {
    id: 'delta',
    title: 'Delta',
    meta: 'Self-hosted personal finance dashboard. Next.js, Plaid, SQLite, Docker.',
    summary:
      'Syncs bank, card, and brokerage accounts through Plaid into a SQLite file on your own machine, and shows spending, budgets, recurring charges, investments, and net worth.',
    facts: [
      'Ships as cosign-signed container images and a Homebrew formula, and runs on a home Jetson or any Linux box',
      'Includes an MCP server so the agent you already use reads the same numbers the dashboard shows',
      'Has a synthetic demo mode. The screenshot here uses sample data and contains no real account information',
    ],
    links: [{ label: 'Repository', href: 'https://github.com/zeapsu/Delta' }],
    media: ['delta'],
  },
  {
    id: 'gubbas-porch',
    title: "Gubba's Porch",
    meta: 'A 3D 8-bit Zen garden for the browser. Three.js, Blender.',
    summary:
      'A real 3D scene drawn at low resolution and resolved to a 32-color palette with cel shading and a 4x4 ordered dither. You rake the sand, or let Gubba do it.',
    facts: [
      'Custom low-poly models built in Blender, with ten rakes and an autonomous mode where Gubba tends the garden',
      'Runs as a GitHub Pages web app and an installable PWA. Mobile testing so far has been in emulation, not on physical devices',
    ],
    links: [
      { label: 'Play it', href: 'https://zeapsu.github.io/gubbas-porch/' },
      { label: 'Repository', href: 'https://github.com/zeapsu/gubbas-porch' },
    ],
    media: ['gubba'],
  },
]

export const experience = [
  {
    title: 'Research Assistant, Physics & Astronomy',
    where: 'San Jose State University',
    when: 'Feb 2026 to present',
    detail: 'Spinor Bose-Einstein condensate simulations with Dr. Hilary Hurst. See the first entry above.',
  },
  {
    title: 'Supplemental Instructor, Computer Science',
    where: 'Modesto Junior College, MESA Program',
    when: 'Jan to Jun 2024',
    detail:
      'Tutored students in programming and data structures, and helped them troubleshoot Linux and virtual machines.',
  },
]

export const education = [
  {
    title: 'B.S. Physics',
    where: 'San Jose State University',
    when: 'May 2026',
    detail: "GPA 3.80. Dean's Scholar, Fall 2024 and Fall 2025.",
  },
  {
    title: 'Four associate degrees, all with honors',
    where: 'Modesto Junior College',
    when: 'May 2024',
    detail:
      "A.S.-T in Computer Science, Mathematics, and Physics, and an A.A. in Language and Rationality. GPA 3.73. President's List five times.",
  },
]

export interface Honor {
  title: string
  detail: string
  credential?: string
}

export const honors: Honor[] = [
  { title: 'Sigma Pi Sigma', detail: 'Physics honor society, lifetime member, 2026' },
  { title: 'APS Far West Section Meeting', detail: 'Contributed poster, Oct 2026' },
  {
    title: 'Solve Community Challenges finalist',
    detail: 'The Seedling Project, Modesto Junior College, 2024',
  },
  { title: 'Integration Bee finalist', detail: 'Modesto Junior College, 2024' },
  {
    title: '2025 Quantum Program, WISER',
    detail: 'Quantum algorithms for portfolio optimization, 2025',
    credential: '/certificates/wiser-project-2025.jpg',
  },
  { title: 'QBronze169 Diploma', detail: 'QWorld, 2025', credential: '/certificates/qbronze169.jpg' },
  {
    title: 'PennyLane LCU Challenge',
    detail: 'Womanium and WISER, 2025',
    credential: '/certificates/pennylane-lcu.svg',
  },
]

export const tools = [
  {
    label: 'Scientific computing',
    items: ['Python', 'NumPy', 'SciPy', 'FFT/spectral methods', 'Monte Carlo', 'Qiskit', 'HDF5', 'Slurm/HPC'],
  },
  {
    label: 'Robotics and edge',
    items: [
      'Jetson Orin Nano',
      'GStreamer',
      'ALSA/PipeWire',
      'MuJoCo sim testing',
      'systemd',
      'ESP32 firmware',
      'llama.cpp (ARM64 CUDA source build)',
      'faster-whisper',
    ],
  },
  {
    label: 'Software',
    items: [
      'Rust (axum/Tauri)',
      'TypeScript',
      'C/C++',
      'FastAPI',
      'Next.js/React',
      'Docker',
      'SQLite',
      'CI',
      'pytest',
      'Playwright-driven verification',
    ],
  },
  {
    label: 'Working with agents',
    items: ['tool calling', 'MCP', 'multi-agent review gates', 'agent harnesses'],
  },
]
