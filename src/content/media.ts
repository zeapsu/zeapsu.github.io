// Image keys used by the content files, resolved to real assets. Kept apart
// from story.ts and work.ts so those stay loadable under Node. `w`/`h` are
// intrinsic pixel sizes so the browser reserves space before the image loads.
// Every image here is a real artifact: a photo, a UI screenshot, or a plot.
import portrait from '../assets/portrait.jpg'
import avatar from '../assets/avatar.jpg'
import reachy from '../assets/hardware/reachy.jpg'
import jetson from '../assets/hardware/jetson.jpg'
import qaoa from '../assets/screenshots/qaoa.png'
import delta from '../assets/screenshots/delta-overview.webp'
import gubba from '../assets/screenshots/gubbas-porch.png'

export interface Media {
  src: string
  alt: string
  w: number
  h: number
}

export const media: Record<string, Media> = {
  portrait: { src: portrait, alt: 'Andry Paez', w: 1120, h: 1400 },
  avatar: {
    src: avatar,
    alt: 'The zeapsu avatar: a drawn figure in a dark shirt with a small psi on the chest.',
    w: 720,
    h: 720,
  },
  reachy: {
    src: reachy,
    alt: 'A Reachy Mini robot on its Jetson Orin Nano host, an ESP32 breadboard running pixel-art firmware beside it, and a code editor open on the monitor.',
    w: 1050,
    h: 1400,
  },
  jetson: {
    src: jetson,
    alt: 'A Jetson Orin Nano Developer Kit sitting on its box on a desk.',
    w: 1050,
    h: 1400,
  },
  qaoa: {
    src: qaoa,
    alt: 'Box plot from the QAOA benchmark: optimizer iterations to the last improvement against circuit depth, p = 1 to 5.',
    w: 616,
    h: 385,
  },
  delta: {
    src: delta,
    alt: 'The Delta overview page on sample data: net worth trend, spending this month, cash flow, and budgets.',
    w: 1600,
    h: 1125,
  },
  gubba: {
    src: gubba,
    alt: "Gubba's Porch: a pixel-art Zen garden with raked sand, three stones, a wall of rakes, and Gubba lounging beside it.",
    w: 1280,
    h: 720,
  },
}
