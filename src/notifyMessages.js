import { tx } from './i18n.js'
// Daily cycle notes: warm, brief, no medical claims. Every note = greeting + one kind line + a check-in + an invite into the app.
// Edit freely; keep each pool at 7+ lines so consecutive days never repeat.
export const GREET = {
  morning: n => tx("Good morning, {0} 🌸", [n]),
  afternoon: n => tx("Hi {0}, just checking in 💜", [n]),
  evening: n => tx("Good evening, {0} 🌙", [n]),
}
export const LINES = {
  'period-morning': [
    tx("Go gently today. Your body is doing real work."),
    tx("A warm drink and a slow start are more than allowed."),
    tx("Today can be soft. Small steps count."),
    tx("Keep something warm close by and take it easy."),
    tx("Rest is productive today, love."),
    tx("Comfy clothes, water nearby, kindness on."),
    tx("You don’t have to push through. Let today be lighter."),
    tx("Your period is here. Be extra kind to yourself."),
  ],
  'period-afternoon': [
    tx("A quick sip of water and a stretch could feel nice."),
    tx("A warm pad and five slow breaths can be a lovely pause."),
    tx("Halfway through the day. You’re doing well."),
    tx("If you can, step outside for a little fresh air."),
    tx("A gentle snack and a moment to sit down are welcome."),
    tx("Loosen your shoulders, unclench your jaw, breathe out."),
    tx("It’s okay to say no to one thing today."),
    tx("A little movement, like a slow walk, can feel soothing."),
  ],
  'period-evening': [
    tx("Time to wind down. Something warm and an early night?"),
    tx("You made it through today. That’s enough."),
    tx("A cosy blanket and a calm playlist are calling."),
    tx("Let the evening be slow and soft."),
    tx("Lights low, screens down, rest well tonight."),
    tx("Thank your body for today, and let it rest."),
    tx("A warm shower and a gentle stretch before bed may help."),
    tx("Tomorrow is a fresh, gentle start."),
  ],
  follicular: [
    tx("Fresh energy is often rising this week."),
    tx("A lovely time to start something new."),
    tx("Ideas may flow easily now. Jot one down."),
    tx("Your inner spring is here. Plan something you love."),
    tx("A good week to try a new class, recipe or route."),
    tx("Curious and lighter? Follow that feeling today."),
    tx("Little plans, big possibilities. Enjoy the lift."),
    tx("Say yes to something that excites you this week."),
  ],
  ovulation: [
    tx("Many feel bright and confident around now. Enjoy it."),
    tx("Your inner summer is here. Let yourself shine."),
    tx("A lovely day for big conversations and connection."),
    tx("Your fertile window may be open around now."),
    tx("Glowing and social? Make space for joy today."),
    tx("You might notice extra energy. Use it kindly."),
    tx("Share your ideas today. You’ve got this."),
    tx("Feeling confident? Wear something that makes you smile."),
  ],
  luteal: [
    tx("Your inner autumn is here. Slower is wise."),
    tx("Cravings are normal now. Be gentle with yourself."),
    tx("A cosy evening and fewer plans may feel just right."),
    tx("Finish, tidy and protect your peace this week."),
    tx("Feeling more sensitive? That’s okay. Go easy."),
    tx("An earlier night could feel lovely this week."),
    tx("Nourishing food and a slow walk are good friends now."),
    tx("Kindness first, to-do list second."),
  ],
  pre: [
    tx("Heads-up: your period may arrive in a day or two."),
    tx("Your period may be close. Pack something soft for you."),
    tx("A gentle heads-up: your period could start soon."),
    tx("Your period may be on its way. Stock up on comfort."),
    tx("Nearly period time. Plan a little extra rest."),
    tx("Your period may arrive soon. Be kind to yourself."),
    tx("A soft reminder: your period could be a day or two away."),
  ],
}
export const CHECKINS = [
  tx("How are you feeling today?"),
  tx("How’s your body feeling?"),
  tx("How’s your heart today?"),
  tx("How’s your energy right now?"),
  tx("How are you, really?"),
  tx("What do you need most today?"),
  tx("How did you sleep?"),
  tx("What would feel good right now?"),
]
export const INVITES = {
  relief: [tx("Tap for relief tips."), tx("Tap for gentle comfort ideas."), tx("Tap for a soothing step-by-step."), tx("Tap to find what may help."), tx("Tap for cosy self-care ideas.")],
  cycle: [tx("Learn what’s happening in your body today."), tx("Tap to see your phase today."), tx("Tap to learn about this phase."), tx("See what your cycle is up to."), tx("Tap for today’s cycle tips.")],
}
