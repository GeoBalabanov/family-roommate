# Family Roommate · Vitalis Family guide

A working prototype for **Vitalis Woonzorg Groep**, made in the Fontys ICT Human Centered Design industry project.

Family members of Vitalis residents say (or type) what is hard for their loved one. The guide suggests care aids that fit her stage of dementia, shows how one works, and lets them ask the care team for a trial.

**Live:** https://family-roommate.vercel.app

## What it does

- **Talk or type:** the browser's speech recognition turns what you say into text; keyword matching picks one of 8 topics.
- **One question:** "Does she still do most daily things on her own?" reorders the aids by dementia stage.
- **18 aids:** 3 from Vitalis (Tessa, Medido, dementia calendar) and 15 aid types from the [Vilans Hulpmiddelenwijzer](https://www.hulpmiddelenwijzer.nl/), rewritten in English. Aids Vitalis has not confirmed are marked "Ask the care team".
- **Safe by design:** medical questions are never answered; they go to the care team.
- **The walk:** scroll through her home (living room, kitchen, front door, bedroom, a corner for keeping in touch); every aid is an object in a room that you can click. Inspired by Cartier's "Into the Wild" page and feedback from Stan.
- **Test mode:** a built-in panel records which screens a participant reaches and when, to measure the project's quality criteria. Results are on `/results`. It is hidden by default: add `?test=1` to the URL to show it.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Check the code with `npx tsc --noEmit` and `npm run lint`.

## Where things are

| Path | What it holds |
|---|---|
| `src/lib/content.ts` | Every text, topic, aid, source and the topic matching |
| `src/lib/testlog.ts` | Test sessions: storing and summarising them |
| `src/components/FamilyGuide.tsx` | The guide: all screens, microphone and navigation |
| `src/components/AidWalk.tsx` | The 3D walk through all aids |
| `src/app/` | Pages: guide, How it works, All aids, Help, Results |
| `public/fr/` | Guide clips, aid photos and illustrations |
| `docs/lighthouse/` | Lighthouse reports, before and after the speed fixes |

## Privacy

Nothing typed into the request form is sent or stored. The test log keeps only screen names and times, in the browser's localStorage.

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Vercel
