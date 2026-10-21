import { tx } from './i18n.js'
export const QUOTES = [
  { q: tx("Caring for myself is not self-indulgence, it is self-preservation…"), a: 'Audre Lorde', s: 'A Burst of Light' },
  { q: tx("You may not control all the events that happen to you, but you can decide not to be reduced by them."), a: 'Maya Angelou', s: 'Letter to My Daughter' },
  { q: tx("how you love yourself is how you teach others to love you"), a: 'Rupi Kaur', s: 'milk and honey' },
  { q: tx("Owning our story and loving ourselves through that process is the bravest thing we’ll ever do."), a: 'Brené Brown', s: 'The Gifts of Imperfection' },
  { q: tx("Almost everything will work again if you unplug it for a few minutes, including you."), a: 'Anne Lamott' },
  { q: tx("Your body isn’t asking you to be perfect. It’s asking you to listen."), a: null },
  { q: tx("Soft is not the same as weak. Soft is how strong things grow."), a: null },
]
export const todayIndex = () => Math.floor(Date.now() / 864e5) % QUOTES.length
