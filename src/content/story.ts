// The story view: seven chapters in life order, with one interlude before the
// last. Each chapter has a period, a title, a scene for the point field, its
// body paragraphs, optional figures, and optional links into the work view.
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
      'The first dream I remember was becoming a surgeon, probably from something I saw on TV. After that I wanted to be an aeronautical engineer so I could be an engineer like my dad. That pattern stuck around for a long time. My interests were shallow at first, always sparked by whoever was in the room with me, and still completely genuine once they caught.',
      "Home was loud in a good way. In a Filipino family, music is just part of the furniture, and there are plenty of old photos of my brothers and me gathered around instruments in a pretend band. When we weren't doing that, we were fighting over one shared computer and console to play Guild Wars, Mabinogi, and Dark Souls until we finally worked out a sharing system that held. Family trips were the same kind of chaotic fun, from theme parks and Yosemite hikes to the afternoon we packed too many people onto a platform boat, shifted to one side at once, and nearly tipped it into the lake. Everyone made it out fine, though one of my slippers is still down there.",
      'My first real obsession started at a family friend\'s garage party when Madcon\'s "Beggin\'" came on and a friend of mine, let\'s call him Nico, started breakdancing. I thought it was the coolest thing I had ever seen. After that I taught myself toprocks, the 6-step, freezes, and eventually a windmill. I practiced at school, did mock battles at a family friend\'s house, taught other kids how to b-boy and b-girl, and even performed at a school assembly, which feels pretty embarrassing to think about now.',
    ],
  },
  {
    id: 'ch-2',
    period: 'Sierra High & Copperopolis',
    title: 'A full heart',
    scene: 'vault',
    body: [
      "By junior high and high school, almost my whole world ran through three places, and the biggest one was my youth group, YFL. After my first youth camp I joined our local household in Manteca, went to yearly retreats in Copperopolis, and played guitar and sang in music ministry. After meetings, a friend I'll call Gabe and I would mess around making beats in FL Studio and Ableton, and another friend, call him Eli, and I started filming short films together. One afternoon we decided to explore an abandoned building in Manteca because it looked haunted, tripped an alarm, and ended up riding home in the back of a police car. It sounds worse than it was, and now it's just a funny memory.",
      "I was really invested in my faith back then, even with my doubts. Eventually a long conversation with an older leader in the group couldn't resolve some discrepancies I'd been noticing in what we were taught, and that was the moment I stepped away into agnosticism. Looking back, I appreciate having the room to question things and explore different ideas on my own.",
      'At school, music and track took up everything else. I played marching and concert tuba all four years, which meant football games, competitions, and making marching-band trap remixes where I treated the tuba like an 808 bass. Somewhere along the way I also fell in love with singing because of R&B runs. The first time I really listened to one, I thought it was the coolest and most soothing thing a voice could do.',
      'Track was where I found pole vault. I used to stay after practice watching two of the best vaulters at our school, let\'s call them Dante and Leo, right next to the long jump pit. One day a teammate we\'ll call Marco talked me into trying it and brought me over to Coach Miller. After a few basic drills I went through "push, settle, jump" and cleared my very first attempt, and Coach Miller called me a natural. That felt like a canon moment. I trained with Dante and Leo trying to chase their record, won a bunch of meets, and made it all the way to the California Master\'s meet, where I got completely psyched out and scratched out because it fell on the same day as Sierra High School graduation.',
      'Even with all the small detours and embarrassments, the honest summary of those years is simple. My heart was full.',
    ],
  },
  {
    id: 'ch-3',
    period: 'Pomona & Fullerton',
    title: 'First time away from home',
    scene: 'drift',
    body: [
      "When I left for Cal Poly Pomona in 2017 as a business major I'd picked for no real reason, it was my first time living away from home after growing up fairly sheltered. For the first week in the dorms I was shy. Then my roommate, let's call him Devon, pulled me out of my shell, and everything flipped fast.",
      "Suddenly I was exuding confidence. Dorm life was chaotic in ways that probably don't belong on a public website. I rushed a fraternity, dropped with most of my pledge brothers, tried and failed to start our own, and then pledged and crossed into another one out in Fullerton. I met really great people and made a ton of memories. The problem was that school dropped to dead last, and the faith I'd grown up with barely crossed my mind anymore.",
      'Even in the middle of all that, there was one odd clue that didn\'t fit the rest of my transcript. In December 2018, for a philosophy class, I read Turing and Searle and wrote a paper asking whether "true AI" was a myth or a real possibility. I argued it was only a matter of time, because "we humans are a race that, time after time, exceed our own limitations." I didn\'t know how to write real code yet, and I was failing business school, so I turned the paper in and forgot about it.',
      'Then the bill came due. In 2019 Pomona academically disqualified me. I moved into a house with my dorm mates, worked at Stater Bros and whatever other jobs I could find, and kept letting my lifestyle and irresponsibility get ahead of my rent. Eventually my roommates had enough of the late bills, I moved back home to Manteca, and right after that COVID hit.',
      "Going from being out every single day with dorm mates and fraternity brothers to sitting in my room seeing only my family was strange in a way I didn't fully register until things reopened. Online MMORPGs like PSO2, Dragon Raja, Iruna Online, and Final Fantasy XIV (a friend I met in PSO2 actually bought the game and its expansion for me) kept a real sense of community alive on my screen. Out in the real world, ordering food from a stranger suddenly felt like a test I hadn't studied for.",
    ],
  },
  {
    id: 'ch-4',
    period: 'Ono & Modesto',
    title: 'Starting over from the back room',
    scene: 'fork',
    body: [
      "Things finally budged when Ono Hawaiian BBQ partly reopened and I picked up shifts again. A coworker, let's call him Sam, noticed a spark in me that I hadn't felt in a while. During dead hours he talked to me about computer science and the Internet of Things, and we'd tinker on an old spare computer in the back. Our favorite experiment was a fork bomb, first in C++ and then shrunk down to one line of Bash. When we ran it the screen locked solid. We laughed, hit reboot, and the machine came right back up. It was a goofy thing to get excited about, and it broke a long dry spell where I hadn't been curious about much of anything.",
      "In 2021 I took the leap back to Modesto Junior College on a light load so I could rebuild the basics. At first I just went to class and kept to myself, a completely different person than I had been in Southern California. In my second semester I met a guy I'll call Kai, a huge tech nerd who loved hacking and seemed to know everything. Around the same time someone showed me Vim, a friend gave me a microcontroller kit whose first program blinked an LED, and my curiosity got completely away from me.",
      'In October 2022 I started a learning log, in my words back then, "to avoid potential memory loss due to brain overload." It reads like a list of rabbit holes. Rewriting my editor config in Lua, starting Rust, dual-booting Ubuntu, wondering about Arch Linux ("hopefully I won\'t break my computer"), and staying an extra half hour after hanging up on Discord until my NVIDIA drivers finally worked. One entry still stands out to me. I planned a 555 timer circuit oscillating at 40 Hz before I could even read a schematic, because I\'d read researchers were studying that frequency and my mom wasn\'t sleeping well.',
      'Gradually I found my way back into a real room of people. I started hanging around the library group where the STEM tutors and classmates sat, mostly sitting down at first and letting friends walk over. That is where I met my girlfriend, where a bunch of us started The Seedling Project and built it between studying, and where I ended up tutoring computer science through MESA in my last semester. I left Modesto with four associate degrees with honors and transferred to San Jose State in physics, because physics was the one major that let me keep computer science, math, and physics together.',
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
    period: 'San Jose',
    title: 'Real hardware, and drifting back',
    scene: 'table',
    body: [
      "My first two semesters at San Jose State were genuinely fun, mostly because of Dr. Betre's office hours with two classmates, let's call them Maya and Luis, and taking judo, which was the most different thing I'd tried in a long time. I also fell hard into quantum computing, rebuilding Shor's 9-qubit error-correction code from a circuit diagram and sending it to a real IBM quantum computer just to see if something I'd wired up from a picture would actually hold up on physical hardware.",
      "In February 2026 I joined Dr. Hilary Hurst's theoretical physics group as a research assistant, simulating a weakly measured spinor Bose-Einstein condensate. Dr. Hurst wrote the original solver, and my work became everything around it, packaging the simulator, running batches on the university cluster, checking the physics, and speeding up the slow parts.",
      'Still, if I\'m being honest, Modesto stayed warmer in my memory than San Jose State. Somewhere in those two years I slowly started drifting back toward isolating myself. Early in the lab I gravitated toward tooling because building infrastructure felt safe, and Dr. Hurst fairly called part of that "productive procrastination."',
      "That landed at the APS meeting in October 2026. An experimental speaker put up a slide of an optical table packed with lasers and lenses, and my condensate finally clicked out of Python arrays and into the real world. At my poster afterward, a professor started throwing out ideas for counting domain walls. I froze for a second, doubting whether my explanation even held water, talked my way through it anyway, and realized I understood more of the physics than I'd been giving myself credit for. Around the same time I had to admit how I'd been using AI. I went from afraid of it, to using it for everything, to letting it do too much of my thinking and writing for me. I've been taking that back by working the math out by hand and writing my own first drafts again.",
    ],
    work: [
      { id: 'research', label: 'The research record' },
      { id: 'quantum', label: 'Quantum projects' },
    ],
  },
  {
    id: 'ch-6',
    period: 'The dining table',
    title: 'Out from behind the monitor',
    scene: 'robot',
    body: [
      "I'd wanted a homelab since community college, and in spring 2026 I finally got a Jetson Orin Nano. It has 8 GB of memory and fits in my hand, and it made me feel powerful, which is a little funny to admit. One of the first things I put on it was Delta, a personal finance dashboard that keeps my data on my own machine.",
      'Next came a Reachy Mini, a desktop robot with big round eyes and twin antennas that my girlfriend and I assembled together. The first night I brought it out for my family, it sat plugged into my laptop on the kitchen counter while my parents and brothers crowded around the dining table testing the conversation app. Within minutes they were cracking jokes with it and getting it to answer back in Tagalog.',
      "Almost everything I'd built since 2021 had lived behind a monitor. Watching my family light up around the table made it obvious that the things I build can land in the same room as people who will never care about the code underneath. Getting the robot off my laptop and onto the Jetson turned into Reachy Bridge, steering coding agents while I review, merge, and debug every change on the powered hardware myself. Long term, closing the gap between a desk robot and a physical lab partner scientists can actually trust beside real hardware is the work that pulls me forward.",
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
      "Since graduating, I've been back in my room in Manteca more than I'd like, and it echoes the stretch after Pomona closely enough that right now feels a little heavy sometimes. In a weird way, it feels like I've been reborn into a loop. Back in Pomona I was exuding confidence without even trying. Now I'm timid again, and it takes me a while to warm up to people.",
      "I'm definitely more responsible than I was back then, though not everything got left behind. Some old habits carried over, and a few old battles just showed up in different forms. I'm still learning how to connect properly again, and my girlfriend has helped a lot with that.",
      "Still, putting all of this next to each other makes one thing clearer. The makulit kid touching everything in the room, the teenager turning a marching tuba into an 808 and clearing a pole vault on try one, the guy who crashed in Pomona, and the person rebuilding himself through physics and robots aren't separate people. In math there are two ways to prove something exists. You can argue that it has to, or you can build one and point at it. I've always been better at the second way, even if this one is still unfinished.",
    ],
  },
]

// A chapter-sized pause between the sixth and seventh chapters.
export const interlude = {
  id: 'garden',
  period: 'Between chapters',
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
