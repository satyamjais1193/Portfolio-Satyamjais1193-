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
  {
    question: "Tell me about him",
    answer:
      "Satyam is a final-year B.Tech student in AI and Machine Learning at VIT Bhopal, graduating in 2027 with a CGPA of 8.57/10 so far. He builds AI agents, RAG systems and full-stack web apps, and has solved 610+ LeetCode problems. He is looking for an AI Engineer role and can join now.",
    sources: ["Education", "Skills", "Problem solving", "Availability"],
  },
  {
    question: "Why should we hire him?",
    answer:
      "His projects show three things. He builds AI that checks its work, like Verity's 2 self-checks. He fixes real production problems: he ended a 502 outage in TripMate by moving blocking calls to worker threads. And he covers the full stack, with React and Node.js in InterviewPrepAI and EduConnect.",
    sources: ["Verity", "TripMate", "InterviewPrepAI", "EduConnect"],
  },
];

/** Asked by the widgets in the empty chat. Facts as in about-me.md. */
export const projectQuestions: (Starter & { slug: string })[] = [
  {
    slug: "tripmate",
    question: "What is TripMate?",
    answer:
      "TripMate turns a one-line trip request into a day-by-day plan. A guardrail blocks off-topic requests first, then a supervisor picks from 5 specialist agents. A person reviews the draft before it is final. A blocked request costs 1 LLM call instead of 7.",
    sources: ["TripMate"],
  },
  {
    slug: "tubetutor",
    question: "What is TubeTutor?",
    answer:
      "TubeTutor turns a lecture video of up to 2 hours into PDF notes, a quiz and a chat that answers only from the transcript. A check inspects each quiz, and a failed one is written once more.",
    sources: ["TubeTutor"],
  },
  {
    slug: "verity",
    question: "What is Verity?",
    answer:
      "Verity is a chatbot that answers questions from your PDFs and shows the file and page. It grades the passages it finds, answers only from the relevant ones, and checks whether every claim is supported. If the PDFs don't have the answer, it searches the web.",
    sources: ["Verity"],
  },
  {
    slug: "interviewprepai",
    question: "What is InterviewPrepAI?",
    answer:
      "InterviewPrepAI turns one resume upload and a job description into a match score, likely questions, skill gaps and a day-wise plan. The slow AI work runs in a background queue, and a 6-field schema shapes Gemini's reply.",
    sources: ["InterviewPrepAI"],
  },
  {
    slug: "educonnect",
    question: "What is EduConnect?",
    answer:
      "EduConnect is a course platform where instructors publish lessons and students pay to enrol. The server recomputes each Razorpay payment signature and enrols the student only when it matches. It has 36 REST API routes and 3 user roles.",
    sources: ["EduConnect"],
  },
  {
    slug: "eventora",
    question: "What is Eventora?",
    answer:
      "Eventora is an event booking platform. People request a seat with a one-time code sent by email, and an admin confirms each booking. A seat is taken only on confirmation.",
    sources: ["Eventora"],
  },
];

export const practice: Starter = {
  question: "How strong is his problem solving?",
  answer:
    "Satyam has solved 610+ LeetCode problems, 327 of them medium and 60 hard. His contest rating is 1636, in the top 20.2% globally. He earned the 365 Days Badge in June 2026 and has solved 200+ problems on GeeksforGeeks.",
  sources: ["Problem solving", "Achievements"],
};

export const prepared: Starter[] = [...starters, ...projectQuestions, practice];
