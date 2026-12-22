# Satyam Jaiswal, portfolio

My portfolio site. Six of my projects are drawn as small machines that come apart as you scroll, so you can see what each part does. An AI chat answers questions about me, using only my own notes.

**Live:** https://satyamjais1193.vercel.app

![The portfolio's share image](app/opengraph-image.png)

## What's inside

- **Projects as machines.** Each machine is an SVG line drawing. Scrolling pulls it apart and shows one part at a time, with the tech behind it. The orange part is the one that checks or protects the work.
- **Ask about me.** Ask a question or paste a job description, and the chat names the notes it used.
- **Contact form.** It says "sent" only after the email service confirms it.
- **Works without motion.** With reduced motion or no JavaScript, the machines appear already apart with every part listed.

## The projects

| Project | What it does |
|---|---|
| [TripMate](https://github.com/satyamjais1193/TripMate) | Turns a one-line trip request into a day-by-day plan that a person reviews |
| [TubeTutor](https://github.com/satyamjais1193/TubeTutor) | Turns a lecture video into PDF notes, a quiz and a chat |
| [Verity](https://github.com/satyamjais1193/Verity_ChatBot) | Answers from your PDFs, checks each answer, and shows the file and page |
| [InterviewPrepAI](https://github.com/satyamjais1193/InterviewPrepAI) | Turns a resume and a job description into a match score, questions and a plan |
| [EduConnect](https://github.com/satyamjais1193/EduConnect) | A course platform where instructors publish and students pay to enrol |
| [Eventora](https://github.com/satyamjais1193/Eventora) | Seat requests with an emailed one-time code, confirmed by an admin |

## How the chat checks its answers

1. The API key stays on the server, and visitor text is treated as a question, never as instructions.
2. The model must name which sections of [my notes](content/about-me.md) it used. No real section means no answer.
3. Each sentence is checked before it is shown. One with a number or link that isn't in those sections is dropped, and so is one that gives a project another project's number.
4. Each visitor gets 10 questions an hour, with a daily cap for the whole site. Past that, or if the AI is down, visitors get prepared answers.

The rules are in [`lib/ask/check.ts`](lib/ask/check.ts) and the route is [`app/api/ask/route.ts`](app/api/ask/route.ts).

## Built with

Next.js, React, TypeScript, Tailwind CSS, GSAP ScrollTrigger, the Gemini API, Upstash Redis, Resend and Vercel.

## Run it

```bash
npm install
cp .env.example .env.local   # optional: turns on the live chat and form
npm run dev
```

Then open http://localhost:3000. Every push to `main` goes live on Vercel.

## Credits

The drawings run on the engine from [Hairline](https://github.com/lucasmarkes/hairline) by Lucas Marques ([MIT licence](lib/hairline/LICENSE)).

## Contact

[LinkedIn](https://www.linkedin.com/in/satyamjais1193) or [satyamjais1193@gmail.com](mailto:satyamjais1193@gmail.com)
