import { tx } from './i18n.js'
// In-app Help & FAQ. Kept in one place so docs/USER_GUIDE.md can mirror it.
export const HELP = [
  { g: tx("Getting started"), qs: [
    [tx("Is Softflow free? Do I need an account?"), tx("Softflow is free to start, and there’s no account to make. Everything is free while we’re testing. Later, optional Plus and Pro plans will add extras, but tracking, predictions, relief guides, lessons and the breast check stay free.")],
    [tx("How do I log my period?"), tx("Tap “Log period” on Home or on the Cycle tab. Pick the start day, add an end day, flow and any symptoms if you want, then save. You can edit or delete it later in Cycle → History & logs.")],
    [tx("How do I log ovulation signs?"), tx("Tap “Log ovulation” and choose the signs you noticed, like egg-white mucus, a one-sided twinge, a temperature rise or a positive LH test. A logged ovulation makes your fertile window more personal.")],
    [tx("Can I use Softflow in French or Spanish?"), tx("Yes. Softflow follows your phone’s language and speaks English, French and Spanish. To switch, open Profile → Language, or pick it on the first welcome screen. Your logs stay exactly as they are.")],
    [tx("Does Softflow work offline?"), tx("Yes. After your first visit the app itself is saved on your phone, so logging, the calendar and the guides work without internet. Some photos and book covers need a connection the first time they load.")],
  ] },
  { g: tx("Your predictions"), qs: [
    [tx("How are my dates predicted?"), tx("Softflow learns from your own logged cycles, giving recent ones more weight and setting aside one-off odd gaps, like a missed log. Until you’ve logged a few periods, it leans on the cycle length in Profile. You see a likely window rather than one exact day, with a confidence level that grows as you log. Ovulation is counted back about 13 days from your next period, and a positive LH test, a temperature rise or peak mucus that you log makes it more personal. These are estimates, not birth control.")],
    [tx("My prediction looks off"), tx("Check your cycle and period length in Profile, and log your latest period start. Predictions are estimates and get closer as you log more cycles.")],
    [tx("Can I use Softflow as birth control?"), tx("Please don’t. Softflow is gentle education and estimates, not contraception or a medical device. Talk with your healthcare provider about birth control and fertility planning.")],
  ] },
  { g: tx("Reminders"), qs: [
    [tx("Reminders don’t arrive"), tx("Turn the reminder on in Profile and allow notifications when asked. If you said no before, allow Softflow under your phone’s Settings → Notifications. Reminders are planned from your last logged period, so keep it up to date.")],
    [tx("What are daily check-ins?"), tx("Every day, three short, kind check-ins (morning, afternoon and evening) that follow your phase. Each asks how you are, offers one small way to care for your body (water, rest, movement, food, breathing, sleep) and links to a lesson, relief guide, Haven or Grow. They’re on by default in the Android app; turn each one on or off, change its time or choose period days only in Profile → Daily check-ins.")],
    [tx("My check-ins arrive late or stop"), tx("Android may delay a note a few minutes to save battery. If they stop, open Softflow once (it plans the next weeks again) and allow Softflow in your phone’s battery settings.")],
    [tx("Why do reminders work differently on the web?"), tx("In the Softflow app, reminders are scheduled on your phone and arrive even when the app is closed. On the web, they can only show while Softflow is open or installed on your home screen.")],
  ] },
  { g: tx("Your data"), qs: [
    [tx("Where is my data?"), tx("Only on your phone. Softflow has no account and no server, so we can’t see, recover or reset your logs for you.")],
    [tx("Moving to a new phone"), tx("Open Profile → “Back up my data” to save a small file. On the new phone, open Profile → “Restore or start fresh” → “Restore from backup” and pick that file.")],
    [tx("Does Softflow collect usage data?"), tx("Only if “Share anonymous usage” is on in Profile: anonymous counts like “the app was opened” or “the Care tab was viewed”, with a random ID, no cookies and no IP address. Never your name, photo, dates, symptoms or notes. It’s off by default in the EU and UK, and you can switch it off any time.")],
    [tx("Does Softflow remember this device?"), tx("Only a tiny, anonymous marker: when Softflow was first opened and whether a free trial was used, so trials stay fair. On Android it’s a one-way hash of the device ID, and on iPhone it’s kept in the Keychain. It holds no name, logs or personal data.")],
    [tx("Merge or Replace?"), tx("When you restore, you’ll see what’s inside the file first. Merge adds the backup to what’s already on this phone. Replace swaps everything for the backup.")],
    [tx("How do I delete everything?"), tx("Profile → “Restore or start fresh” → “Delete all my data”. It removes every log, note, badge and setting from this device and can’t be undone, so back up first if you might want it later.")],
  ] },
  { g: tx("Care & reading"), qs: [
    [tx("I noticed a change in my breast"), tx("Most changes are harmless, but please book a visit with your healthcare provider so they can take a look. Softflow can guide a self-check, but it can’t diagnose.")],
    [tx("Free books won’t open"), tx("The free classics are bundled with Softflow. If one won’t open, close and reopen the app. Covers for the other books need an internet connection.")],
  ] },
]
