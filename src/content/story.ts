// The story view: eight chapters in life order. Each chapter is a yes-or-no
// question and the answer it got, so the answers read as a row of eight bits.
// The selfcheck asserts that row (see BYTE) and the numbers quoted below.
//
// Facts trace to ~/Documents/personal/experience.md, and the quoted 2022
// lines to the author's own learning log from that year. Images are
// referenced by key and resolved in media.ts, which keeps this file loadable
// under Node.

export type SceneId =
  | 'wave'
  | 'portrait'
  | 'avatar'
  | 'drift'
  | 'fork'
  | 'braid'
  | 'circuit'
  | 'ratio'
  | 'table'
  | 'robot'
  | 'garden'
  | 'loop'
  | 'psi'
  | 'exists'
  | 'pulse'
  | 'mirror'

export type Figure =
  | { kind: 'code'; code: string; caption: string }
  | { kind: 'readout'; from: string; to: string; caption: string }
  | { kind: 'image'; media: string; caption: string; link?: string; pixel?: boolean }

export interface Chapter {
  /** anchor id, also the target of links from the other views */
  id: string
  period: string
  title: string
  question: string
  bit: 0 | 1
  answer: string
  scene: SceneId
  body: string[]
  figures?: Figure[]
  /** anchor of the matching entry in the work view */
  work?: string
}

export const hero = {
  lede: 'John Wheeler had a phrase for the idea that reality is made of answered questions. He called it "it from bit." I came across it recently, and I can\'t tell you whether he was right about the universe, but it described my own life better than I expected.',
  invite: 'So here are eight yes-or-no questions, in the order I got them answered.',
}

export const premise = {
  quote:
    'That which we call reality arises in the last analysis from the posing of yes-no questions and the registering of equipment-evoked responses.',
  source: 'John Archibald Wheeler, "Information, Physics, Quantum: The Search for Links"',
  body: [
    'In my research we do a small version of this on purpose. We measure a quantum gas, which pulls a little information out of it and disturbs it at the same time, and then we use what we learned to steer it.',
    'Measure, model, act. Once I noticed that loop I started finding it in other places, like a robot on my counter and the way I ended up here at all. This page is built the same way, so each question below stays open until you scroll to it.',
  ],
  loop: ['measure', 'model', 'act'],
}

export const chapters: Chapter[] = [
  {
    id: 'bit-1',
    period: '2017 to 2020',
    title: 'Pomona',
    question: 'Was I where I was supposed to be?',
    bit: 0,
    answer: 'No.',
    scene: 'drift',
    body: [
      "I started college in 2017 at Cal Poly Pomona, as a business major I'd chosen for no real reason. It went about how you'd expect. I stopped going to class, and in 2019 the university academically disqualified me. After that I worked whatever jobs I could find, fell behind on rent, and moved back home.",
      "Then COVID arrived, and for a long stretch the only people I saw were my family. I didn't notice what that was doing to me until things reopened and I had to talk to strangers again. Ordering food felt like a test I hadn't studied for. Some of that has never fully gone away.",
      "So the first answer on this page is a no. I didn't get to choose it, and everything after it starts from there.",
    ],
  },
  {
    id: 'bit-2',
    period: '2020 to 2021',
    title: 'The fork bomb',
    question: 'Will one line of Bash really freeze a computer?',
    bit: 1,
    answer: 'Yes.',
    scene: 'fork',
    body: [
      "The turn started at Ono Hawaiian BBQ, when it partly reopened and I went back to work. A coworker there, Omar, saw something in me that I'd lost track of. He got me curious about computer science and the Internet of Things, and when the restaurant was slow we'd mess around on an old spare computer.",
      'The best thing we made was a fork bomb, a tiny program whose only job is to copy itself. Each copy makes more copies, and pretty quickly the machine has nothing left to give. We wrote one in C++ and then squeezed it down to a single line of Bash.',
      "We ran it. The screen froze, we laughed, and one reboot later the computer was fine. It was a small and slightly ridiculous thing to be proud of, but it was the first time in years that I'd wanted to know what would happen next. I still count that afternoon as the point where my life changed direction.",
    ],
    figures: [
      {
        kind: 'code',
        code: ':(){ :|:& };:',
        caption: "The classic one-liner. Please don't run it on a machine you need.",
      },
    ],
  },
  {
    id: 'bit-3',
    period: '2021 to 2024',
    title: 'Modesto',
    question: 'Did I have to choose between computer science, math, and physics?',
    bit: 0,
    answer: 'No.',
    scene: 'braid',
    body: [
      "In 2021 I enrolled at Modesto Junior College and took a light load on purpose, so I could rebuild the basics. By my second year I was all in. Getting back into C++ was hard at first, right up until a friend showed me Vim, and after that my curiosity got away from me.",
      'In October 2022 I started a learning log, in my words at the time, "to avoid potential memory loss due to brain overload." It reads like a list of rabbit holes. I rewrote my editor config in Lua, started the Rust book, dual-booted Ubuntu, and wondered about trying Arch Linux, which I run now. Back then I wrote, "hopefully I won\'t break my computer." A friend gave me a microcontroller kit, and my first programs on it turned an LED on, slept, and turned it off. One night a classmate was helping me set something up over Discord, and it turned into six or seven hours of reinstalling NVIDIA drivers. We gave up and hung up, and I stayed another half hour until it worked.',
      'Two entries from that log stand out to me now. In one, a professor had given me ideas for electronics projects, and I planned a 555 timer circuit that oscillates at 40 Hz, even though I couldn\'t read a schematic yet. I\'d read that MIT researchers were studying that frequency, and my mom wasn\'t sleeping well. In the other I\'d been looking at three.js demos, and I wrote that I was "motivated to make a creative personal portfolio." It took a few tries, and this is the latest one.',
      'Computer science was my major, but I liked math just as much, and physics too. I never managed to rank them, so I kept all three. I left Modesto with four associate degrees with honors, in computer science, mathematics, physics, and language and rationality.',
      "My best memories from those years are at a library table. A few of us started The Seedling Project, an educational site for STEM students, and we'd study physics, math, and programming together in between building it. I led the development on a team of twenty, and the project reached the finals of the college's Solve Community Challenges competition. In my last semester I also tutored computer science through the MESA program, because it had plenty of math and science tutors and nobody for programming.",
      'I transferred to San Jose State as a physics major, since physics was the one degree that let me keep all three.',
    ],
    work: 'education',
  },
  {
    id: 'bit-4',
    period: '2024 to 2025',
    title: 'Real hardware',
    question: 'Would the code still work on a real quantum computer?',
    bit: 1,
    answer: 'Yes.',
    scene: 'circuit',
    body: [
      'At San Jose State I got really into quantum computing. It sat right where physics and computer science overlap, and honestly, I also thought it was cool.',
      "The project I put the most into started as a picture of a circuit. It was Shor's 9-qubit code, which protects one fragile qubit by spreading its information across nine. I rebuilt it gate by gate in Qiskit and tested it on a simulator first. Then I sent it to a real IBM quantum computer.",
      "On that hardware the unprotected circuit came back with a fidelity of 0.487, which is about what a coin flip gets you. With Shor's code it came back at 0.846. Seeing a real machine give a better answer because of something I'd copied out of a diagram was a pretty surreal feeling.",
      'The next summer, in the Womanium and WISER quantum program, I added a quantum optimization algorithm called QAOA to an existing portfolio optimization pipeline and benchmarked it against CPLEX, a classical solver, on a 31-bond problem. The quantum step alone landed a median 5.6% from the optimum, and about 20 evaluations of a classical local search closed that to 0.02%. It was a small problem, so I wouldn\'t read too much into it. In both projects I enjoyed the same part, which was working through the math and mapping it to code until I could watch it run.',
    ],
    figures: [
      {
        kind: 'readout',
        from: '0.487',
        to: '0.846',
        caption: "Fidelity on IBM Quantum hardware, unprotected and then with Shor's 9-qubit code.",
      },
      {
        kind: 'image',
        media: 'qaoa',
        caption:
          'From the QAOA benchmark: optimizer iterations to the last improvement, by circuit depth.',
        link: 'https://github.com/zeapsu/WISER_Optimization_VG',
      },
    ],
    work: 'quantum',
  },
  {
    id: 'bit-5',
    period: '2026',
    title: 'The lab',
    question: 'Can it run 1,880 times faster and still give the same answer?',
    bit: 1,
    answer: 'Yes.',
    scene: 'ratio',
    body: [
      'In February 2026 I joined Dr. Hilary Hurst\'s theoretical physics group at San Jose State as a research assistant. We simulate a spinor Bose-Einstein condensate, a gas of atoms cold enough to behave like one quantum object, while it\'s being weakly measured. A weak measurement pulls a little information out of the gas and disturbs it a little in the process. We feed that measurement record back in to steer the gas. It\'s a closed feedback loop on a quantum system, and it\'s the closest thing to "it from bit" that I\'ve actually been able to run.',
      'Dr. Hurst wrote the original solver, and my work has been everything around it. I packaged her simulator and the research tools into a Python library called quantum_gases, and I built the interface we use to send batches of runs to the university cluster and pull the results back. I checked that ground states are normalized to an error of 2e-16 and that domain walls, the boundaries between regions of opposite spin, have widths that scale with interaction strength the way theory predicts. I also fitted how the number of domain walls depends on how fast the gas is quenched, and compared the exponent with Kibble-Zurek theory.',
      'The result I enjoy telling people about is a speedup. Building the kinetic matrix used to take 161 seconds at 2,048 grid points. After I vectorized it the same step takes 85.6 milliseconds, about 1,880 times faster, and the output is identical down to the last bit.',
      "In October 2026 I presented a poster on this work at the American Physical Society's Far West Section meeting. Right now I'm focused on using feedback to prepare a target state and keep it there.",
    ],
    figures: [
      {
        kind: 'readout',
        from: '161 s',
        to: '85.6 ms',
        caption:
          'Kinetic-matrix construction at 2,048 grid points, before and after. The output is bit-identical.',
      },
    ],
    work: 'research',
  },
  {
    id: 'bit-6',
    period: 'October 2026',
    title: 'The stumble',
    question: 'Is a better tool the same thing as an answer?',
    bit: 0,
    answer: 'No.',
    scene: 'table',
    body: [
      'I like building tools, and early on in the lab I spent a lot of time on them. Dr. Hurst had a name for some of that, "productive procrastination," and honestly, she wasn\'t wrong.',
      'The APS meeting is where it caught up with me. Before the poster session there were talks from experimental groups, and one presenter put up a photo of their apparatus, a whole table covered in lasers and optics. Until then my simulations had only ever existed on a screen. Looking at that table was the first time they felt connected to something real.',
      'Then I presented my poster, and a professor from San Diego started suggesting ways to count the domain walls in my simulations. I stumbled. For a moment I wasn\'t sure that what I was about to say was even right. I worked through an explanation anyway, and his "ah" told me it made sense to him, so I knew more than I thought I did.',
      "The stumble still taught me something. I'd been focused so hard on one piece of the problem that I'd lost sight of the question it was supposed to serve. Part of that was how I'd been using AI. I started out afraid to use it, then used it for everything, then got a little obsessed with controlling it, and along the way I let it do some of my understanding for me. I've been taking that back. I work the math out by hand before I rely on a result, I have agents set exercises that I solve myself, and I'm trying to write more of my own first drafts, since writing is where a lot of my thinking happens.",
    ],
  },
  {
    id: 'bit-7',
    period: '2026',
    title: 'The dining table',
    question: 'Could something I built reach the people at my own dining table?',
    bit: 1,
    answer: 'Yes.',
    scene: 'robot',
    body: [
      "I'd wanted a homelab since community college, and in the spring of 2026 I finally got a Jetson Orin Nano, a small computer made for running AI models on the device itself. It has 8 GB of memory and it made me feel powerful, which is a little funny to admit. It has been on ever since. One of the things it runs is Delta, a personal finance dashboard I built that keeps my bank data in a file on my own machine and lets my own agent read the same numbers I see.",
      'Then came the robot. It\'s a Reachy Mini, a small desktop robot with big round eyes and two antennas, and I put it together with my girlfriend. The first time I showed my family, it was sitting on the living room counter, wired to my laptop and running the conversation app its makers provide. My parents and brothers were at the dining table. What followed was a long, ridiculous back and forth between them and the robot, and at some point they got it speaking Tagalog.',
      "Almost everything I'd built before that lived on a screen. Watching their faces showed me that the things I make can reach people, including people who will never read a line of my code.",
      "After that I wanted the robot untethered from my laptop and running headless from the Jetson, so I started Reachy Bridge, a controller for it. I should be clear about how it gets built. I direct coding agents to write most of the code, in a separate lane for each milestone, and I review and merge every change and test it on the powered robot myself. The hard parts were almost all where software meets hardware. The camera only streamed after we built a GStreamer plugin, webrtcsink, from source for the Jetson's ARM processor. When the speaker went silent after an operating system upgrade, the cause turned out to be the upgrade renumbering the sound cards, plus a volume setting in PipeWire. The controller began in Python and is now a single Rust binary with the dashboard built in, which cut its memory use from 61 MB to about 6 MB. Every power, wake, and handoff bug we've hit has a regression test in the simulator now.",
    ],
    figures: [
      {
        kind: 'image',
        media: 'reachy',
        caption: 'The Reachy Mini on its Jetson host, with ESP32 firmware running on the breadboard.',
      },
      {
        kind: 'image',
        media: 'delta',
        caption: 'Delta, running on sample data. No real account numbers appear in this screenshot.',
        link: 'https://github.com/zeapsu/Delta',
      },
    ],
    work: 'reachy-bridge',
  },
  {
    id: 'bit-8',
    period: 'Next',
    title: 'Unfinished',
    question: 'Is the proof finished?',
    bit: 0,
    answer: 'No.',
    scene: 'loop',
    body: [
      "Everything on this page comes back to one loop. You measure a system, you model it, and you act on it. In my research the system is a quantum gas inside a simulation, and on my counter it's a small robot. Engineers call the same thing sensing, estimation, and control.",
      "I want to take that loop out of software and into real machines. The thing I'd most like to build is a robot lab partner, one that works alongside scientists at a real bench, along with models built for science that other people can use. There's a long way between the robot I have now and one I'd trust next to a real experiment, and that distance is what I want to work on next.",
      "So the last answer is a no, which seems right for something I'm still in the middle of.",
    ],
  },
]

// A chapter-sized pause between bit 7 and bit 8 that asks no question.
export const interlude = {
  id: 'garden',
  title: 'The garden',
  scene: 'garden' as SceneId,
  body: [
    "Not everything I make is an answer to something. Gubba's Porch is a small Zen garden for the browser. It's real 3D drawn to look 8-bit, with models built in Blender, cel shading, and ordered dithering. I built the first version in one night because I needed to calm down.",
    "You pick a rake off the wall and draw lines in the sand. If you'd rather just watch, Gubba will get up and rake it for you.",
  ],
  figure: {
    kind: 'image',
    media: 'gubba',
    caption: "Gubba's Porch in its afternoon palette.",
    link: 'https://zeapsu.github.io/gubbas-porch/',
    pixel: true,
  } as Figure,
  cta: { label: 'Enter the garden', href: 'https://zeapsu.github.io/gubbas-porch/' },
  work: 'gubbas-porch',
}

// The eight answers in order. 01011010 is ASCII Z, and it is a palindrome.
export const BYTE = '01011010'

export const qed = {
  id: 'qed',
  body: [
    "Those are the eight answers in order. Read as a single byte they're the letter Z, the first letter of zeapsu, which is the name I use online and is mostly my last name spelled backwards. I'll admit I arranged the questions so it would come out that way, but I didn't have to change any of the answers.",
    "The byte also reads the same forwards and backwards, which I didn't plan and like a lot.",
    "In math there are two ways to prove that something exists. You can argue that it has to, or you can build one and point at it. I've always been better at the second way.",
  ],
  letter: 'Z',
}
