// Answers written ahead of time from content/about-me.md. Starters never call
// the model, and they are what visitors get if the chat is busy or down.

export type Starter = { question: string; answer: string; sources: string[] };

export const starters: Starter[] = [
  {
    question: "What has he built with LangGraph?",
    answer:
      "Three projects. TripMate is a travel planner where a supervisor directs 5 specialist agents and pauses for a person to review the plan. TubeTutor uses a graph that writes a quiz, checks it and writes it once more if it fails. Verity runs an 11-node Self-RAG workflow that answers from PDFs with file and page citations.",
    sources: ["TripMate", "TubeTutor", "Verity"],
  },
  {
    question: "How does he stop AI from making things up?",
    answer:
      "By checking the work at each step. Verity grades every passage it retrieves, answers only from the relevant ones, then asks whether each claim is supported and rewrites once if not. TubeTutor inspects each quiz before showing it. TripMate holds the draft plan until a person approves it.",
    sources: ["Verity", "TubeTutor", "TripMate"],
  },
  {
    question: "What was his hardest bug?",
    answer:
      "A 502 outage in TripMate. Blocking LLM calls ran on the async event loop, so health checks stalled while a trip was being planned. Making two routes synchronous moved that work to worker threads. In local tests, health checks went from more than 10 seconds to under 50 ms.",
    sources: ["TripMate"],
  },
  {
    question: "Is he available?",
    answer:
      "Yes. Satyam can join now and is open to internships and full-time roles as an AI Engineer. He is comfortable with any location and shift, with a slight preference for remote.",
    sources: ["Availability"],
  },
];
