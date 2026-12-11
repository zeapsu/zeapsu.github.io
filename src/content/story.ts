// The story view: seven chapters in life order, followed by an interlude
// before the closing. Each chapter has a period, a title, a scene for the
// point field, its body paragraphs, optional figures, and optional links
// into the work view.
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
  | 'ripple'
  | 'vault'

export type Figure =
  | { kind: 'code'; code: string; caption: string }
  | { kind: 'readout'; from: string; to: string; caption: string }
  | { kind: 'image'; media: string; caption: string; link?: string; pixel?: boolean }

export interface Chapter {
  /** anchor id, also the target of links from the other views */
  id: string
  period: string
  title: string
  scene: SceneId
  body: string[]
  figures?: Figure[]
  /** anchors of matching entries in the work view, with link labels */
  work?: { id: string; label: string }[]
}

export const hero = {
  lede: "Most people only meet the last few years of someone's life, usually flattened into a resume. I'm also pretty bad at telling my own story live, so this is the longer version of how I ended up here.",
  invite: 'If you just came for the projects, the research, or the PDFs, the work view is one click away.',
}

export const chapters: Chapter[] = [
  {
    id: 'ch-1',
    period: 'Manteca',
    title: 'Makulit',
    scene: 'ripple',
    body: [
      "Growing up, the word everyone in my family used for me was makulit. In Tagalog it means restless, stubborn, always pushing buttons and touching everything you were just told not to touch. I threw tantrums when I didn't get my way, and I gave my mom a permanent scar on her knee because I bolted across the road and she fell chasing me while carrying my little brother.",
      'The first dream I remember was becoming a surgeon, probably from something I saw on TV. After that I wanted to be an aeronautical engineer so I could be an engineer like my dad. That pattern never really left. My interests are shallow but genuine, and they usually come from whoever is around me.',
      "We're a Filipino family, so there was always karaoke, and there are a lot of old photos of my brothers and me with instruments in a pretend band. When we weren't doing that, we were fighting over one shared computer and console to play Guild Wars, Mabinogi, and Dark Souls until we finally worked out a sharing system that held. Family trips were the same kind of fun, from Legoland and Orlando for Disney World and Universal to hiking Yosemite, plus the time I almost drowned when too many of us on a platform boat moved to one side and it started tipping. Everyone made it out fine, and the boat did too. I lost a slipper in the lake.",
      'My first real obsession started at a family friend\'s garage party when Madcon\'s "Beggin\'" came on and a friend, let\'s call him Nico, started breakdancing. I thought it was the coolest thing I had ever seen. After that I taught myself toprocks, the 6-step, freezes, and eventually a windmill. I practiced at school, did mock battles at a family friend\'s house, taught other kids how to b-boy and b-girl, and even performed at a school assembly, which feels kind of embarrassing looking back.',
    ],
  },
  {
    id: 'ch-2',
    period: 'Sierra High',
    title: 'A full heart',
    scene: 'vault',
    body: [
      "In junior high and high school, my whole social world was my youth group, YFL. After Camp Harmony I joined our Manteca household, held meetings with neighboring groups in Stockton, Tracy, and Modesto, went to yearly retreats in Copperopolis, and played guitar and sang in music ministry. After meetings we'd b-boy, make beats on FL Studio and Ableton, or shoot short films with friends. One afternoon we explored an abandoned building in Manteca because it looked haunted, tripped an alarm, and rode home in the back of a police car. Sounds bad, and now it's just a funny memory.",
      "I was really invested in my faith back then, even with my doubts. The shift started in a car ride back from adoration, when a kuya in YFL couldn't really answer some discrepancies I'd been noticing in Catholic teachings. That planted a seed that kept growing over time, and later being away from youth group in Southern California probably sped it up. Eventually I became agnostic, and today I appreciate having the freedom to explore different belief systems.",
      'At school, music and track took up the rest of my time. I played guitar, learned drums, and played marching and concert tuba all four years, which meant football games, competitions, and making marching-band trap remixes where I treated the tuba like an 808 bass. I also love singing because of R&B singers and their runs. To me that is simply the coolest and most soothing thing a voice can do.',
      'Track was where I fell in love with pole vault, to the point where I genuinely considered pursuing it for the rest of my life if I could. I used to stay after practice watching the two best vaulters at our school right next to the long jump pit. One day a teammate got me to try it and brought me over to Coach Miller. After some basic drills I went through "push, settle, jump" and cleared six feet on my very first try, and Coach Miller called me a natural, which, honestly, was pretty canon. I trained with those two vaulters trying to beat their record, won a bunch of meets, and made it to the section Masters meet, where I got psyched out and scratched out because it landed on the same day as Sierra High School graduation.',
      'Looking back, my heart was full.',
    ],
  },
  {
    id: 'ch-3',
    period: 'Pomona, 2017',
    title: 'School came last',
    scene: 'drift',
    body: [
      "I left for Cal Poly Pomona in 2017 as a business major I'd picked for no real reason. I grew up pretty sheltered, so it was my first real time away from home. For the first week in the dorms I was shy. Then my roommate, call him Devon, pulled me out of my shell and became one of my best friends there.",
      "Everything flipped fast. We got up to things in the dorms that would put a college movie to shame, and I'll leave it there. I rushed a fraternity, dropped with most of my pledge brothers, tried and failed to start our own, then pledged and crossed into another one out in Fullerton. I met really great people and made a ton of memories, while school slipped to dead last and the faith I'd grown up with faded into the background.",
      'The one assignment from Pomona I still remember is a philosophy paper from December 2018. I read Turing and Searle and wrote about whether "true AI" was a myth or actually possible, arguing it was only a matter of time because "we humans are a race that, time after time, exceed our own limitations." I didn\'t know how to write real code yet, and I was failing business school, so I turned it in and moved on.',
      'In 2019 Pomona academically disqualified me. I moved into a house with my dorm mates, worked at Stater Bros and whatever other jobs I could find, and let my lifestyle and irresponsibility get ahead of my rent. Eventually my roommates had enough of the late bills, I had to move out, and I went back home to Manteca right as COVID hit.',
      'It felt weird. In Southern California I was out every day with dorm mates, fraternity brothers, sorority sisters, clubs, and events. Back home I mostly stayed in my room seeing only my family. Online MMORPGs filled part of that gap. I met people in PSO2 I still think about, Dragon Raja had a great community, I made a good friend in Iruna Online, and a friend from PSO2 actually bought me Final Fantasy XIV and its expansion.',
    ],
  },
  {
    id: 'ch-4',
    period: 'Modesto, 2020',
    title: 'Starting over from the back room',
    scene: 'fork',
    body: [
      "Things started moving again when Ono Hawaiian BBQ partly reopened and I picked up shifts there. During dead hours a coworker I'll call Sam talked to me about computer science and the Internet of Things, and we'd tinker on an old spare computer in the back. Our favorite experiment was a fork bomb, first in C++ and then shrunk down to one line of Bash. When we ran it the screen locked solid. We laughed, hit reboot, and the machine came right back up. It was a goofy thing to get excited about, and it broke a long dry spell where I hadn't been curious about much of anything.",
      "In 2021 I took the leap back to Modesto Junior College on a light load so I could rebuild the basics. At first I just went to class and kept to myself, a completely different person than I had been in Southern California. In my second semester I met a friend, let's call him Kai, who loved hacking and seemed to know everything about tech. Around the same time someone showed me Vim, a friend gave me a microcontroller kit whose first program blinked an LED, and my curiosity got completely away from me.",
      'In October 2022 I started a learning log, in my words back then, "to avoid potential memory loss due to brain overload." It reads like a list of rabbit holes. Rewriting my editor config in Lua, starting Rust, dual-booting Ubuntu, wondering about Arch Linux ("hopefully I won\'t break my computer"), and staying an extra half hour after hanging up on Discord until my NVIDIA drivers finally worked. One entry still stands out to me. I planned a 555 timer circuit oscillating at 40 Hz before I could even read a schematic, because I\'d read researchers were studying that frequency and my mom wasn\'t sleeping well.',
      'Slowly I started hanging around the library group where the STEM tutors and classmates sat, mostly sitting down at first and letting friends walk over. That is where I met my girlfriend, where a bunch of us started The Seedling Project and built it between studying, and where I ended up tutoring computer science through MESA in my last semester. I left Modesto with four associate degrees with honors and transferred to San Jose State as a physics major, because physics let me keep math and computer science in the picture too.',
    ],
    figures: [
      {
        kind: 'code',
        code: ':(){ :|:& };:',
        caption: "The classic one-liner. Please don't run it on a machine you need.",
      },
    ],
    work: [{ id: 'education', label: 'The record for this chapter' }],
  },
  {
    id: 'ch-5',
    period: 'San Jose, 2024',
    title: 'Real hardware, and drifting back',
    scene: 'table',
    body: [
      "My first two semesters at San Jose State were genuinely fun, mostly because of Dr. Betre's office hours with two classmates, and taking judo, which was the most different thing I'd tried in a long time. I even entered one tournament, went zero for two, and stayed undeterred.",
      "I also got into quantum computing, sent Shor's 9-qubit code to a real IBM quantum computer, and in February 2026 joined Dr. Hilary Hurst's theoretical physics group as a research assistant simulating a weakly measured spinor Bose-Einstein condensate. Dr. Hurst wrote the original solver, and I built the tooling and workflows around it.",
      'Honestly, Modesto was way more memorable than San Jose State. Somewhere in those two years I slowly started drifting back toward isolating myself. Early in the lab I gravitated toward tooling because building infrastructure felt safe, and Dr. Hurst fairly called part of that "productive procrastination."',
      "At the APS meeting in October 2026, an experimental speaker showed a photo of an optical table packed with lasers and lenses, and the thing I'd been simulating in Python finally felt real. At my poster afterward, a professor started throwing out ideas for counting domain walls. I froze for a second, doubting whether my explanation held water, talked my way through it anyway, and realized I understood more of the physics than I'd been giving myself credit for.",
      "Around the same time I had to admit how I'd been using AI. I went from afraid of it, to using it for everything, to letting it do too much of my thinking and writing for me. I've been taking that back by working the math out by hand and writing my own first drafts again.",
    ],
    work: [
      { id: 'research', label: 'The research record' },
      { id: 'quantum', label: 'Quantum projects' },
    ],
  },
  {
    id: 'ch-6',
    period: 'Home, 2026',
    title: 'Out from behind the monitor',
    scene: 'robot',
    body: [
      "I'd wanted a homelab since community college, and in spring 2026 I finally got a Jetson Orin Nano. It has 8 GB of memory and fits in my hand, and it made me feel powerful, which is a little funny to admit. One of the first things I put on it was Delta, a personal finance dashboard that keeps my data on my own machine.",
      'Next came a Reachy Mini, a desktop robot with big round eyes and twin antennas that my girlfriend and I assembled together. The first night I brought it out for my family, it sat plugged into my laptop on the kitchen counter while my parents and brothers crowded around the dining table testing the conversation app. Within minutes they were cracking jokes with it and getting it to answer back in Tagalog.',
      "Everything I'd built before lived on a screen. This was the first thing my family actually wanted to play with. Reachy Bridge came out of getting the robot off my laptop and onto the Jetson. I direct coding agents, and I review, merge, and test every change on the powered robot myself. What I want to work on long term is turning something like this into a lab partner a scientist would trust next to real hardware.",
    ],
    figures: [
      {
        kind: 'image',
        media: 'reachy',
        caption: 'The Reachy Mini on its Jetson host, with ESP32 firmware running on the breadboard.',
      },
    ],
    work: [
      { id: 'reachy-bridge', label: 'The hardware work' },
      { id: 'delta', label: 'Delta' },
    ],
  },
  {
    id: 'ch-7',
    period: 'Back in Manteca',
    title: 'Reborn into a loop',
    scene: 'loop',
    body: [
      "Since graduating, I've been back in my room in Manteca more than I'd like, and it echoes the stretch after Pomona closely enough that right now feels a bit sad sometimes. In a weird way, it feels like I've been reborn into a loop. Back in Pomona I was literally exuding confidence. Now I'm timid again, and it takes me a while to warm up to people.",
      "I'm definitely more responsible than I was back then, though not everything got left behind. Some old habits carried over, and a few old battles just showed up in different forms. I'm still learning how to connect properly again, and my girlfriend has helped a lot with that.",
      "In math you can prove something exists two ways. You argue it has to, or you build one and point at it. I've always been better at building. This one's still in progress.",
    ],
  },
]

// A breather after the seventh chapter, before the closing.
export const interlude = {
  id: 'garden',
  period: 'A breather',
  title: 'The garden',
  scene: 'garden' as SceneId,
  body: [
    "Not everything I make is supposed to prove a point. Gubba's Porch is a small Zen garden for the browser, real 3D drawn to look 8-bit with Blender models, cel shading, and ordered dithering. It started as a silly side project to blow off steam during a stressful stretch.",
    'You pick a rake off the wall and draw lines in the sand, or let Gubba get up and rake it for you.',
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
