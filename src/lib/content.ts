/**
 * All copy for the prototype, in English (from the Figma design). The guide only shows information listed here:
 * it never generates care or medical advice.
 */

export type TopicId = "forgetting" | "dressing" | "medicine" | "moving" | "night" | "contact" | "calm" | "other";
export type AidId =
  | "tessa" | "calendar" | "medido"
  // Aid types from the Vilans Hulpmiddelenwijzer page "Dementie en technologie" (texts rewritten in English)
  | "memoryApps" | "videoCall" | "carePlatform" | "gps" | "alarm" | "keyFinder" | "medicineApp"
  | "dementiaTablet" | "seniorPhone" | "keySafe" | "remoteDispenser" | "lifestyle" | "motionAlarm"
  | "oneButtonVideo" | "robotPet";

/** Dementia stage an aid fits, as Vilans groups them (there is no sharp line between stages). */
export type Stage = "early" | "middle" | "late";

export const VILANS_URL = "https://www.hulpmiddelenwijzer.nl/situatie/dementie/dementie-en-technologie";

export const TOPICS: { id: TopicId; icon?: string; emoji?: string; tint?: string }[] = [
  { id: "forgetting", icon: "/fr/icon-forgetting.svg" },
  { id: "dressing", icon: "/fr/icon-dressing.svg" },
  { id: "medicine", icon: "/fr/icon-medicine.svg" },
  { id: "moving", icon: "/fr/icon-moving.svg" },
  { id: "night", icon: "/fr/icon-night.svg" },
  { id: "contact", emoji: "📞", tint: "bg-[#fbe3dc]" },
  { id: "calm", emoji: "🧸", tint: "bg-[#fff2d9]" },
  { id: "other", icon: "/fr/icon-forgetting.svg" },
];

export type ArrangedBy = "vitalis" | "family" | "check";

export const AIDS: Record<AidId, {
  illustration?: string; emoji?: string; arrangedBy: ArrangedBy; tint: string; stages: Stage[]; source?: string;
}> = {
  tessa: { illustration: "/fr/ill-tessa.svg", arrangedBy: "vitalis", tint: "bg-mint", stages: ["early", "middle"] },
  calendar: { illustration: "/fr/ill-calendar.svg", arrangedBy: "family", tint: "bg-[#fff2d9]", stages: ["early", "middle"] },
  medido: { illustration: "/fr/ill-medido.svg", arrangedBy: "vitalis", tint: "bg-[#fbe3dc]", stages: ["early", "middle"] },
  memoryApps: { emoji: "📱", arrangedBy: "check", tint: "bg-mint", stages: ["early"], source: VILANS_URL },
  videoCall: { emoji: "🎥", arrangedBy: "check", tint: "bg-[#e2ecf8]", stages: ["early"], source: VILANS_URL },
  carePlatform: { emoji: "💬", arrangedBy: "check", tint: "bg-mint", stages: ["early"], source: VILANS_URL },
  gps: { emoji: "📍", arrangedBy: "check", tint: "bg-[#fbe3dc]", stages: ["early", "middle"], source: VILANS_URL },
  alarm: { emoji: "🆘", arrangedBy: "check", tint: "bg-[#fbe3dc]", stages: ["early", "middle"], source: VILANS_URL },
  keyFinder: { emoji: "🔑", arrangedBy: "check", tint: "bg-[#fff2d9]", stages: ["early"], source: VILANS_URL },
  medicineApp: { emoji: "⏰", arrangedBy: "check", tint: "bg-[#fff2d9]", stages: ["early"], source: VILANS_URL },
  dementiaTablet: { emoji: "🖼️", arrangedBy: "check", tint: "bg-[#e2ecf8]", stages: ["middle"], source: VILANS_URL },
  seniorPhone: { emoji: "☎️", arrangedBy: "check", tint: "bg-[#e2ecf8]", stages: ["middle"], source: VILANS_URL },
  keySafe: { emoji: "🔐", arrangedBy: "check", tint: "bg-[#fff2d9]", stages: ["middle"], source: VILANS_URL },
  remoteDispenser: { emoji: "💊", arrangedBy: "check", tint: "bg-[#fbe3dc]", stages: ["middle"], source: VILANS_URL },
  lifestyle: { emoji: "🏠", arrangedBy: "check", tint: "bg-mint", stages: ["late"], source: VILANS_URL },
  motionAlarm: { emoji: "🚶", arrangedBy: "check", tint: "bg-[#e2ecf8]", stages: ["late"], source: VILANS_URL },
  oneButtonVideo: { emoji: "📺", arrangedBy: "check", tint: "bg-[#e2ecf8]", stages: ["late"], source: VILANS_URL },
  robotPet: { emoji: "🦭", arrangedBy: "check", tint: "bg-mint", stages: ["late"], source: VILANS_URL },
};

/** Which aids the guide can suggest per topic, best match first. Topics without aids go to the care team. */
export const SUGGESTIONS: Partial<Record<TopicId, AidId[]>> = {
  forgetting: ["tessa", "calendar", "keyFinder", "memoryApps", "medicineApp", "medido"],
  medicine: ["medido", "remoteDispenser", "medicineApp", "tessa"],
  moving: ["gps", "alarm", "keySafe", "motionAlarm"],
  night: ["motionAlarm", "lifestyle", "alarm", "gps"],
  contact: ["videoCall", "dementiaTablet", "oneButtonVideo", "seniorPhone", "carePlatform"],
  calm: ["robotPet", "memoryApps", "tessa"],
};

const STAGE_ORDER: Record<Stage, number> = { early: 0, middle: 1, late: 2 };

/**
 * Order a topic's aids by the answer to "Does she still do most daily things on her own?":
 * mostly on her own → early-stage aids first; a lot of help → later-stage aids first; not sure → as listed.
 */
export function rankAids(ids: AidId[], independence: "own" | "help" | "unsure"): AidId[] {
  if (independence === "unsure") return ids;
  const score = (id: AidId) => {
    const st = AIDS[id].stages.map((x) => STAGE_ORDER[x]);
    return independence === "own" ? Math.min(...st) : -Math.max(...st);
  };
  return [...ids].sort((a, b) => score(a) - score(b)); // stable: ties keep the listed order
}

/** Words that make a free-text question a medical question the guide must not answer. */
const MEDICAL_WORDS = [
  "pill", "pills", "dose", "dosage", "side effect", "together with", "prescription", "mg",
  "sleeping pill", "antibiotic", "painkiller", "medication", "medicines",
];

const TOPIC_WORDS: Record<TopicId, string[]> = {
  forgetting: ["forget", "forgets", "forgetting", "appointment", "remember", "memory", "remind", "keys", "wallet"],
  dressing: ["dress", "clothes", "stocking", "socks", "shoes"],
  medicine: ["medicine", "medicines", "pills", "on time"],
  moving: ["walk", "fall", "fell", "moving", "stairs", "gets lost", "get lost", "got lost", "outside", "door"],
  night: ["night", "sleep", "wander", "bed"],
  contact: ["call", "phone", "video", "in touch", "contact", "see her", "far away", "facetime", "whatsapp"],
  calm: ["restless", "lonely", "alone", "bored", "anxious", "calm", "agitated", "sad"],
  other: [],
};

export function isMedicalQuestion(text: string): boolean {
  const t = text.toLowerCase();
  // "Taking medicine on time" is a routine topic; a question about pills/doses/combining is medical.
  const asksQuestion = t.includes("?") || /\b(can|should|may|is it)\b/.test(t);
  return MEDICAL_WORDS.some((w) => t.includes(w)) && asksQuestion;
}

export function detectTopic(text: string): TopicId {
  const t = text.toLowerCase();
  let best: TopicId = "other";
  let bestHits = 0;
  for (const [id, words] of Object.entries(TOPIC_WORDS) as [TopicId, string[]][]) {
    const hits = words.filter((w) => t.includes(w)).length;
    if (hits > bestHits) {
      best = id;
      bestHits = hits;
    }
  }
  return best;
}

type Copy = {
  nav: { brand: string; guide: string; links: string[]; guideName: string; guideSub: string; home: string };
  welcome: {
    kicker: string; titleA: string; titleB: string; lead: string; question: string;
    topics: Record<TopicId, string>; askPlaceholder: string; micLabel: string; send: string;
    trust: string[]; bubble: string; allAids: string;
  };
  listening: { live: string; hint: string; stop: string; empty: string; noVoice: string; typeInstead: string; done: string; useThis: string; again: string; errors: Record<string, string> };
  question: {
    kicker: string; title: string; why: string;
    answers: { id: "own" | "help" | "unsure"; emoji: string; label: string }[];
  };
  results: { kicker: string; titleA: string; titleB: string; lead: string; best: string; watch: string; open: string; none: string; more: string };
  aid: Record<AidId, { name: string; short: string; tagline: string; what: string; how: string; why: string; note?: string; caption?: string }>;
  arrangedBy: Record<ArrangedBy, string>;
  stages: Record<Stage, string>;
  detail: {
    back: string; duration: string; note: string; whatTitle: string; howTitle: string; whyTitle: string; noteTitle: string;
    ask: string; together: string; togetherDone: string; play: string; source: string; sourceLink: string;
  };
  allAids: { kicker: string; title: string; lead: string; back: string; sourceNote: string };
  howItWorks: { kicker: string; title: string; lead: string; steps: { title: string; body: string }[]; start: string; walk: string; noteTitle: string; note: string };
  help: { kicker: string; title: string; lead: string; faq: { q: string; a: string }[]; contactTitle: string; contactBody: string; contact: string };
  walk: { kicker: string; titleA: string; titleB: string; hint: string; discover: string; back: string; railLabel: string; srNote: string; open: string; rooms: Record<"living" | "kitchen" | "hall" | "bedroom" | "study", string> };
  ask: {
    back: string; titleA: string; titleB: string; lead: string; contactLead: string; chose: string; forWhom: string; room: string;
    privacy: string; name: string; phone: string; phonePlaceholder: string; reach: string; call: string; email: string;
    message: string; messageDefault: string; send: string; prototypeNote: string; required: string;
  };
  sent: { kicker: string; titleA: string; titleB: string; steps: { title: string; sub: string }[]; again: string };
  notSure: { title: string; body: string; why: string; contact: string; other: string; noAidTitle: string; noAidBody: string };
  test: {
    badge: string; start: string; finish: string; participant: string; results: string; saved: string; hide: string;
  };
};

export const COPY: Copy = {
    nav: {
      brand: "Vitalis", guide: "Family guide",
      links: ["How it works", "All aids", "Care team", "Help"],
      guideName: "Vitalis guide", guideSub: "AI · not a real person",
      home: "Vitalis Family guide, back to the start",
    },
    welcome: {
      kicker: "FOR FAMILY OF VITALIS RESIDENTS",
      titleA: "Let’s find what makes her days ",
      titleB: "easier.",
      lead: "Short demonstrations show how each aid works, so you can choose one and try it together.",
      question: "What’s difficult right now?",
      topics: {
        forgetting: "Forgetting things", dressing: "Getting dressed", medicine: "Taking medicine",
        moving: "Moving around", night: "Safe at night", contact: "Staying in touch", calm: "Restless or lonely",
        other: "Something else",
      },
      askPlaceholder: "Ask me anything, or press the mic and just talk…",
      micLabel: "Talk to the guide",
      send: "Send",
      trust: ["Aid info from Vitalis and the Vilans Hulpmiddelenwijzer", "No login needed", "You and your loved one decide"],
      allAids: "See all aids the guide knows →",
      bubble: "Hi! I’m your Vitalis guide 👋 Tell me what’s hard for your loved one, and I’ll show you what could help.",
    },
    listening: {
      live: "LISTENING",
      hint: "Say what is going on, for example: “My mother keeps forgetting her appointments.”",
      stop: "Tap when you’re done",
      empty: "I didn’t catch that. Try again, or type it instead.",
      noVoice: "Speaking doesn’t work in this browser. Type what’s going on instead.",
      typeInstead: "Type instead",
      done: "Done",
      useThis: "Use this",
      again: "Try again",
      errors: {
        "not-allowed": "The browser blocked the microphone. Click the icon left of the address bar, allow the microphone and try again — or type instead.",
        "audio-capture": "No microphone was found, or your computer blocks it for this browser (Mac: System Settings → Privacy & Security → Microphone). Type instead.",
        network: "Speaking needs an internet connection in this browser (Chrome sends the audio to Google to turn it into text). Type instead.",
        "no-speech": "I didn’t hear anything. Try again closer to the microphone, or type instead.",
      },
    },
    question: {
      kicker: "ONE QUICK QUESTION",
      title: "Does she still do most daily things on her own?",
      why: "This helps me suggest aids that match her independence.",
      answers: [
        { id: "own", emoji: "🙂", label: "Yes, mostly on her own" },
        { id: "help", emoji: "🤝", label: "No, she gets a lot of help" },
        { id: "unsure", emoji: "🤔", label: "I’m not sure" },
      ],
    },
    results: {
      kicker: "YOUR SUGGESTIONS",
      titleA: "{n} ideas for ",
      titleB: "your mother",
      lead: "Tap one to see how it works. The care team always checks if it really fits.",
      best: "BEST MATCH",
      watch: "Watch",
      open: "Read more",
      more: "Show more ideas ({n})",
      none: "None of these fit? Talk to the care team →",
    },
    aid: {
      tessa: {
        name: "Tessa",
        short: "A small talking plant that reminds her of appointments and daily tasks.",
        tagline: "A friendly helper that says reminders out loud, in her own room.",
        what: "A small speaker that looks like a plant. It talks to your mother and reminds her of things.",
        how: "At the right time Tessa says the reminder out loud: “You have the hairdresser at 2 o’clock.”",
        why: "She stays more in control of her own day.",
        caption: "CC  “It looks like a plant, but it can talk.”",
      },
      calendar: {
        name: "Dementia calendar",
        short: "A clear clock that shows the day, the date and the part of the day.",
        tagline: "A clock that tells her what day it is, at a glance.",
        what: "A clear clock that shows the day, the date and the part of the day.",
        how: "Details still to be confirmed with Vitalis.",
        why: "Details still to be confirmed with Vitalis.",
        caption: "CC  “Today is Tuesday, in the afternoon.”",
      },
      medido: {
        name: "Medido",
        short: "A machine that gives the right medicine at the right time.",
        tagline: "A dispenser that gives the right medicine at the right time.",
        what: "A machine that gives the right medicine at the right time.",
        how: "Details still to be confirmed with Vitalis.",
        why: "Details still to be confirmed with Vitalis.",
        caption: "CC  “Beep. Time for your morning medicine.”",
      },
      memoryApps: {
        name: "Memory & relaxation apps",
        short: "Apps on a phone or tablet that support memory or help her relax.",
        tagline: "Apps for memory support or relaxing, on her own phone or tablet.",
        what: "Apps you download on a smartphone or tablet, made to support memory or to relax.",
        how: "She opens the app herself. This works best when she already used a phone or tablet before. Alzheimer Nederland keeps a list of useful apps.",
        why: "In the early stage she can still use them on her own.",
      },
      videoCall: {
        name: "Video calling",
        short: "See and hear each other with FaceTime, WhatsApp or a similar app.",
        tagline: "Calls where you can see each other, between visits.",
        what: "A video call on a phone, tablet or computer, with family or a care worker.",
        how: "You call her with an app such as FaceTime or WhatsApp, and you can see and hear each other.",
        why: "It feels closer than a phone call, also on days you can’t visit.",
      },
      carePlatform: {
        name: "Care communication platform",
        short: "One shared place where family and care staff send each other messages.",
        tagline: "Family and care staff on the same page, without phoning around.",
        what: "An online platform where you, your family and care staff write to each other and plan together.",
        how: "Someone in the family creates an account and invites the others. Everyone reads and replies when it suits them.",
        why: "Everyone knows what is going on, at a moment that suits them.",
      },
      gps: {
        name: "GPS tracker",
        short: "A small tracker, so family can see where she is if she gets lost.",
        tagline: "She keeps going out on her own, and help can find her.",
        what: "A small GPS transmitter she carries in her clothes, belt, shoe or bag.",
        how: "Family or carers see her location on a phone or a web page. Some versions have an alarm button, so she can talk to a contact person.",
        why: "She can keep going out alone, and you can help when she loses her way.",
        note: "Whoever has access can see where she is. Talk about this together first.",
      },
      alarm: {
        name: "Personal alarm",
        short: "A button on her wrist or around her neck to call for help, for example after a fall.",
        tagline: "One press on the red button, and someone answers.",
        what: "A wristband or pendant with a red alarm button.",
        how: "She presses the button. Someone from the alarm centre sees her details and talks to her through a speaker, then sends help.",
        why: "A safe feeling, especially when she is alone.",
      },
      keyFinder: {
        name: "Key finder",
        short: "A small tag that beeps, so keys or a wallet are easy to find.",
        tagline: "Whistle or press a button, and the keys answer.",
        what: "A small tag attached to keys, a wallet or other things she often loses.",
        how: "She whistles or presses a button, and the tag answers with a sound or a light.",
        why: "Less searching and less stress.",
      },
      medicineApp: {
        name: "Medicine reminder app",
        short: "An app that beeps or buzzes when it’s time for her medicine.",
        tagline: "A sound or buzz at the right moment.",
        what: "An app on a phone or tablet that reminds her to take her medicine.",
        how: "Her medicines and times are entered once, by her or together with family or a carer. At each time the phone gives a sound or a vibration.",
        why: "Fewer forgotten doses.",
      },
      dementiaTablet: {
        name: "Tablet for dementia",
        short: "A simple tablet with big buttons for photos, games and video calls.",
        tagline: "For when a normal tablet gets too hard.",
        what: "A tablet made for people with mild dementia: a touch screen, a short menu and big buttons.",
        how: "She looks at photos, plays games and makes video calls. Family can manage it from a distance, for example to add appointments and medicine reminders.",
        why: "She keeps in touch, even when a normal tablet gets too complicated.",
      },
      seniorPhone: {
        name: "Senior mobile phone",
        short: "A simple mobile phone, often with an emergency button.",
        tagline: "Fewer options, so it stays easy to use.",
        what: "A mobile phone with fewer options than a normal one, so it is easier to use.",
        how: "Most have an emergency button that reaches family or an alarm centre with one press. Some have internet, so WhatsApp works too.",
        why: "She can still call and be called on her own.",
      },
      keySafe: {
        name: "Key safe or smart lock",
        short: "Lets carers get in quickly when she can’t open the door herself.",
        tagline: "After an alarm, help can get in fast.",
        what: "A small safe with the house key next to the front door, or an electronic lock on the inside of the door.",
        how: "Carers open it with a code, a key or an app on their phone. The motor lock can’t be seen from outside.",
        why: "When she uses a personal alarm, help can get in without her opening the door.",
      },
      remoteDispenser: {
        name: "Dispenser with remote check",
        short: "A medicine dispenser that warns home care if a dose isn’t taken out.",
        tagline: "Care staff notice quickly when a dose is missed.",
        what: "A medicine dispenser that gives a signal, offers the bag of pills and opens it, and is checked from a distance.",
        how: "She presses a button to confirm she took the bag out. If she doesn’t, care staff get a message through an online portal.",
        why: "A missed dose is noticed the same day.",
        note: "The button only shows the bag was taken out, not that the pills were swallowed.",
      },
      lifestyle: {
        name: "Lifestyle monitoring",
        short: "Sensors in her home that notice changes in her daily pattern.",
        tagline: "A quiet eye on her day, without buttons to press.",
        what: "Sensors in the home that follow her daily activity.",
        how: "Family or care staff check on a phone, tablet or computer. The system reports unusual changes, like wandering at night, and can warn when she leaves the home.",
        why: "For when she no longer remembers or uses an alarm button.",
        note: "When home care uses it, the Care and Coercion Act (Wzd) applies: she or her representative must agree first.",
      },
      motionAlarm: {
        name: "Motion alarm",
        short: "Warns you when she gets up or starts moving, for example at night.",
        tagline: "You don’t have to stay alert all night.",
        what: "An alarm system that notices movement.",
        how: "When she starts moving, you get a warning and can check if everything is all right.",
        why: "Less risk of falls and other accidents, and more rest for you.",
        note: "When home care uses it, the Care and Coercion Act (Wzd) applies: she or her representative must agree first.",
      },
      oneButtonVideo: {
        name: "One-button video screen",
        short: "A screen with one button: family calls in and it answers by itself.",
        tagline: "She sees family without having to work anything.",
        what: "A computer screen with only one button, for the volume and on/off.",
        how: "Family calls in with an app. A ringtone sounds, it counts down from 10, and the video call starts by itself. Family can also send messages and photos.",
        why: "Contact stays possible when using a phone or tablet no longer works.",
      },
      robotPet: {
        name: "Robot pet",
        short: "A soft robot animal that reacts to talking, cuddling and stroking.",
        tagline: "Something to hold and talk to.",
        what: "A robot animal, for example a seal, a dog or a dinosaur, for people who need social contact.",
        how: "It reacts to talking, cuddling and stroking. Some breathe calmly, make sounds or blink.",
        why: "It can have a calming effect.",
        note: "Be there the first time: some people become scared or angry.",
      },
    },
    arrangedBy: { vitalis: "Vitalis arranges it", family: "Family buys it", check: "Ask the care team" },
    stages: { early: "Early stage", middle: "Middle stage", late: "Late stage" },
    detail: {
      back: "←  Back to suggestions",
      duration: "1:00 · shown by your guide",
      note: "Watch it together with your mother on your next visit: copying someone is easier than reading a manual.",
      whatTitle: "What is it?", howTitle: "How does it work?", whyTitle: "Why might it help?", noteTitle: "Good to know",
      source: "Source: Vilans Hulpmiddelenwijzer, “Dementie en technologie” (in Dutch).",
      sourceLink: "Read the original page →",
      ask: "Ask the care team to try this",
      together: "Watch together on a visit",
      togetherDone: "Saved: watch it together on your next visit ✓",
      play: "Play the demonstration",
    },
    ask: {
      back: "←  Back",
      titleA: "Send it to the ", titleB: "care team",
      lead: "They check if it fits your mother and contact you to plan a trial.",
      contactLead: "A nurse from her care team reads your question and contacts you.",
      chose: "YOU CHOSE", forWhom: "for Mrs. de Vries", room: "Apartment 214",
      privacy: "🔒  Only the care team of Mrs. de Vries sees this.",
      name: "Your name", phone: "Phone number", phonePlaceholder: "06 12 34 56 78 (example)",
      reach: "How should we reach you?", call: "📞  Phone call", email: "✉️  Email",
      message: "Message (optional)",
      messageDefault: "Can we try {aid} for my mother? What’s hard right now: {topic}.",
      send: "Send to the care team",
      prototypeNote: "Prototype: nothing is sent and nothing is stored.",
      required: "Please fill in your name.",
    },
    sent: {
      kicker: "REQUEST SENT",
      titleA: "Sent! ", titleB: "The care team has it.",
      steps: [
        { title: "They review your request", sub: "Timing to confirm with Vitalis" },
        { title: "They call you", sub: "To plan a trial together" },
        { title: "You try it with your mother", sub: "She makes the final choice" },
      ],
      again: "Back to start",
    },
    notSure: {
      title: "I’d rather not guess on this one.",
      body: "Questions about medicine always go to a nurse from the care team. They know your mother’s situation.",
      why: "🛡️  The guide only shows aid information from Vitalis and the Vilans Hulpmiddelenwijzer. It never gives medical advice.",
      contact: "Contact the care team",
      other: "Ask something else",
      noAidTitle: "I don’t have checked aids for this yet.",
      noAidBody: "The care team can tell you what is possible for your mother. I’d rather send you to them than guess.",
    },
    howItWorks: {
      kicker: "HOW IT WORKS",
      title: "From “what’s hard” to trying an aid together",
      lead: "The guide helps you find care aids that could make your loved one’s days easier. It never decides for you: you, your loved one and the care team choose together.",
      steps: [
        { title: "Tell the guide what’s hard", body: "Tap a topic, type a sentence or press the microphone and just talk, for example: “My mother keeps forgetting her appointments.”" },
        { title: "Answer one quick question", body: "Does she still do most daily things on her own? Your answer puts the aids that fit her stage first." },
        { title: "See a few ideas", body: "You get up to three suggestions, and more if you want. Each one shows what it is, how it works and why it might help." },
        { title: "Watch it together", body: "Some aids have a short demonstration. Watch it with your loved one on your next visit: copying someone is easier than reading a manual." },
        { title: "Ask the care team", body: "Send a request with one tap. The care team checks if it really fits and contacts you to plan a trial." },
      ],
      start: "Start with the guide",
      walk: "Or take a walk through all aids",
      noteTitle: "What the guide does not do",
      note: "It gives no medical advice. Questions about medicine always go to a nurse from the care team. In this prototype nothing you type is sent or stored.",
    },
    help: {
      kicker: "HELP",
      title: "Questions and answers",
      lead: "Can’t find your answer? The care team is happy to help.",
      faq: [
        { q: "Is the guide a real person?", a: "No. The guide is an AI character in a test prototype. It only shows information about aids from Vitalis and the Vilans Hulpmiddelenwijzer, and it never gives medical advice." },
        { q: "Can I ask about medicine?", a: "The guide can show aids that help with taking medicine on time. Questions about pills, doses or side effects always go to a nurse from the care team, because they know your loved one’s situation." },
        { q: "Who pays for an aid?", a: "Each aid has a label: “Vitalis arranges it”, “Family buys it” or “Ask the care team”. The care team can tell you what applies to your loved one. The Vilans Hulpmiddelenwijzer also explains which laws and insurers may cover aids (in Dutch)." },
        { q: "Speaking to the guide doesn’t work. What can I do?", a: "Allow the microphone when the browser asks (or via the icon left of the address bar). In Chrome, speaking needs an internet connection. You can always type instead." },
        { q: "What happens with my name and phone number?", a: "In this prototype, nothing is sent and nothing is stored. In a real version, only your loved one’s care team would see your request." },
        { q: "Does my loved one have to use the aid?", a: "No. Trying an aid is always a choice you make together. Your loved one makes the final decision." },
      ],
      contactTitle: "Still have a question?",
      contactBody: "Send a short message to the care team. A nurse reads it and contacts you.",
      contact: "Contact the care team",
    },
    walk: {
      kicker: "WALK WITH YOUR GUIDE",
      titleA: "A walk through", titleB: "what could help",
      hint: "Scroll to walk",
      discover: "Discover",
      back: "←  Back",
      railLabel: "Jump to a room",
      srNote: "A visual walk through her home, past every aid. The page All aids lists the same aids as a plain list.",
      open: "Take a walk through all aids",
      rooms: { living: "Living room", kitchen: "Kitchen", hall: "Front door", bedroom: "Bedroom", study: "Keeping in touch" },
    },
    allAids: {
      kicker: "ALL AIDS",
      title: "Every aid the guide knows",
      lead: "Grouped by the stage of dementia they usually fit. There is no sharp line between stages: everyone is different. The care team checks what really fits your mother.",
      back: "←  Back to the guide",
      sourceNote: "Aids marked “Ask the care team” come from the Vilans Hulpmiddelenwijzer (dementia and technology). Vitalis has not confirmed yet whether it offers them.",
    },
    test: {
      badge: "TEST MODE", start: "Start session", finish: "Finish", participant: "Participant code",
      results: "Results", saved: "Session saved", hide: "Hide panel",
    },
  };
