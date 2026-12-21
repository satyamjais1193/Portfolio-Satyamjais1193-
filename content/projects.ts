// Project facts, taken only from the two resumes and the public repos.
// `source` says where a claim can be checked: "resume", "code" or both.
// Code links are pinned to a commit so later pushes never move the lines.

export type Layer = {
  id: string;
  name: string;
  /** What the linked code uses. */
  tech: string[];
  line: string;
  file: string;
  lines: [start: number, end: number];
  /** A name that appears inside those lines. Shown beside the link. */
  symbol: string;
  /** The part that checks or protects the work: accent colour, own movement. */
  check?: true;
};

export type Fact = { text: string; source: "resume" | "code" | "resume+code" };

export type Project = {
  slug: string;
  name: string;
  kind: string;
  summary: string;
  stack: string[];
  /** How one request travels through it. */
  flow: string[];
  /** Left out where Satyam has not confirmed one. */
  hardestProblem?: { title: string; story: string; source: Fact["source"] };
  repo: string;
  commit: string;
  live: string | null;
  facts: Fact[];
  layers: Layer[];
};

const GITHUB = "https://github.com/satyamjais1193";

export const codeUrl = (project: Project, layer: Layer) =>
  `${project.repo}/blob/${project.commit}/${layer.file}#L${layer.lines[0]}-L${layer.lines[1]}`;

export const projects: Project[] = [
  {
    slug: "tripmate",
    name: "TripMate",
    kind: "Agentic AI travel planner",
    summary:
      "Turns a one-line trip request into a day-by-day plan that a person reviews before it is final.",
    stack: ["Python", "LangGraph", "FastAPI", "Gemini", "MCP", "SQLite", "JavaScript", "Docker", "Render"],
    flow: [
      "The browser posts the request to FastAPI.",
      "An input guardrail blocks off-topic or unsafe requests before any agent runs.",
      "A supervisor picks which specialists are needed.",
      "The chosen agents run one after another: flight, hotel, weather, budget, itinerary.",
      "Flight, hotel and weather data come from three MCP servers.",
      "The graph pauses, saved in SQLite, until the person approves the draft or asks for changes.",
      "A final agent writes the plan.",
    ],
    hardestProblem: {
      title: "A 502 outage in production",
      story:
        "Blocking LLM calls ran on the async event loop, so health checks stalled during planning. Making the two planning routes synchronous moved that work to worker threads. In local tests health checks went from more than 10 seconds to under 50 ms.",
      source: "resume+code",
    },
    repo: `${GITHUB}/TripMate`,
    commit: "e9c889bf579e7f4f73d893ca4d5489b184df10ba",
    live: "https://tripmate-y2yx.onrender.com",
    facts: [
      { text: "A supervisor directs 5 specialist agents.", source: "resume+code" },
      { text: "A blocked request costs 1 LLM call instead of 7, 86% fewer.", source: "resume+code" },
      { text: "A plan arrives in under 3 minutes.", source: "resume" },
      { text: "3 MCP servers: search, flight and weather.", source: "resume+code" },
    ],
    layers: [
      {
        id: "gate",
        name: "Guardrail gate",
        tech: ["LangGraph", "Gemini"],
        line: "Turns away off-topic or unsafe requests before any agent spends a call.",
        file: "backend.py",
        lines: [148, 203],
        symbol: "supervisor_agent",
        check: true,
      },
      {
        id: "supervisor",
        name: "Supervisor",
        tech: ["LangGraph", "Gemini"],
        line: "Picks only the specialists this trip needs.",
        file: "backend.py",
        lines: [205, 275],
        symbol: "supervisor_prompt",
      },
      {
        id: "agents",
        name: "Five agents",
        tech: ["Gemini", "MCP"],
        line: "Flight, hotel, weather, budget and itinerary run in turn and share one state.",
        file: "backend.py",
        lines: [319, 534],
        symbol: "flight_agent",
      },
      {
        id: "mcp",
        name: "Three MCP servers",
        tech: ["MCP", "Tavily"],
        line: "Bring in web search, flight data and weather.",
        file: "mcp_client.py",
        lines: [109, 146],
        symbol: "MultiServerMCPClient",
      },
      {
        id: "review",
        name: "Human review",
        tech: ["LangGraph"],
        line: "Holds the draft until a person approves it or sends it back with notes.",
        file: "backend.py",
        lines: [540, 563],
        symbol: "human_approval_agent",
      },
    ],
  },
  {
    slug: "tubetutor",
    name: "TubeTutor",
    kind: "AI YouTube study assistant",
    summary:
      "Turns a lecture video of up to 2 hours into PDF notes, a quiz and a chat that answers only from the transcript.",
    stack: ["Python", "LangChain", "LangGraph", "Gemini", "FAISS", "Pydantic", "Streamlit", "PyMuPDF"],
    flow: [
      "A YouTube link becomes a video ID, then a cleaned transcript.",
      "Notes: one LLM call, or chunk and combine beyond 6,000 words, then a PDF.",
      "Quiz: Gemini returns a Pydantic object, a check node inspects it, and a failed quiz is written once more.",
      "Chat: the transcript is split and indexed in FAISS, and the 4 closest chunks answer each question.",
    ],
    hardestProblem: {
      title: "YouTube blocked the hosted app",
      story:
        "Transcript requests failed from cloud servers. Sending them through rotating proxies, with up to 10 retries, restored access.",
      source: "resume+code",
    },
    repo: `${GITHUB}/TubeTutor`,
    commit: "885b9cdfa3e054256d32d5cd0e8e83573131c2d3",
    live: "https://tubetutor.streamlit.app",
    facts: [
      { text: "Lectures up to 2 hours, quizzes of 3 to 15 questions.", source: "resume+code" },
      { text: "Notes in about 11 seconds.", source: "resume" },
      { text: "Over 80% less prompt context on a 6,000-word transcript.", source: "resume" },
      { text: "English and Hindi captions in 6 language codes.", source: "resume+code" },
    ],
    layers: [
      {
        id: "transcript",
        name: "Transcript reel",
        tech: ["youtube-transcript-api"],
        line: "Fetches English or Hindi captions and cleans them into plain text.",
        file: "transcript.py",
        lines: [109, 155],
        symbol: "fetch_transcript",
      },
      {
        id: "notes",
        name: "Notes printer",
        tech: ["LangChain", "Gemini"],
        line: "Writes the notes, in parts for long lectures, then combines them.",
        file: "notes.py",
        lines: [76, 119],
        symbol: "generate_notes",
      },
      {
        id: "index",
        name: "Top-4 index",
        tech: ["FAISS", "LangChain"],
        line: "Finds the four transcript chunks closest to a question.",
        file: "chat.py",
        lines: [21, 45],
        symbol: "build_vector_store",
      },
      {
        id: "inspector",
        name: "Quiz inspector",
        tech: ["LangGraph", "Pydantic"],
        line: "Checks count, options and answers, and level balance on mixed quizzes.",
        file: "quiz.py",
        lines: [103, 136],
        symbol: "validate_node",
        check: true,
      },
    ],
  },
  {
    slug: "verity",
    name: "Verity",
    kind: "Self-RAG PDF chatbot with citations",
    summary:
      "Answers questions from your PDFs, checks each answer against the passages, and shows the file and page.",
    stack: ["Python", "LangGraph", "LangChain", "Gemini", "FAISS", "SQLite", "Streamlit", "Tavily", "Alpha Vantage"],
    flow: [
      "Each PDF is split into 600-character chunks in one FAISS index per chat.",
      "The chat agent chooses among 4 tools. Document questions go to the Self-RAG graph.",
      "4 to 6 passages are retrieved and each is graded for relevance.",
      "The answer is written from the relevant passages only.",
      "One check asks whether every claim is supported, and rewrites once if not.",
      "A second check asks whether the answer is useful. If not, it searches the web.",
      "The reply shows file and page, or web links.",
    ],
    repo: `${GITHUB}/Verity_ChatBot`,
    commit: "d2792aa38742502a90fda3cc23b72fecf46220db",
    live: "https://veritychatbot-bxa6yfewkrnnj6a6y6pzef.streamlit.app",
    facts: [
      { text: "An 11-node Self-RAG workflow with 2 self-checks.", source: "resume+code" },
      { text: "Several PDFs in one chat, with file and page citations.", source: "resume+code" },
      { text: "Falls back to web search when the PDFs don't have the answer.", source: "resume+code" },
    ],
    layers: [
      {
        id: "feed",
        name: "Document feed",
        tech: ["LangChain", "FAISS"],
        line: "Splits each PDF into chunks tagged with file and page.",
        file: "langraph_rag_backend.py",
        lines: [149, 206],
        symbol: "ingest_pdf",
      },
      {
        id: "retriever",
        name: "Retriever",
        tech: ["LangGraph", "FAISS"],
        line: "Pulls the closest passages from this chat's own index.",
        file: "self_rag.py",
        lines: [277, 282],
        symbol: "retrieve",
      },
      {
        id: "grader",
        name: "Grader",
        tech: ["Gemini", "Pydantic"],
        line: "Keeps only the passages that help answer the question.",
        file: "self_rag.py",
        lines: [284, 294],
        symbol: "is_relevant",
      },
      {
        id: "self-check",
        name: "Self-check",
        tech: ["Gemini", "Pydantic"],
        line: "Asks whether each claim is supported and whether the answer is useful.",
        file: "self_rag.py",
        lines: [327, 347],
        symbol: "check_support",
        check: true,
      },
      {
        id: "citation",
        name: "Citation stamp",
        tech: ["Python"],
        line: "Lists the file and page, or web link, behind the answer.",
        file: "self_rag.py",
        lines: [410, 440],
        symbol: "_sources",
      },
    ],
  },
  {
    slug: "interviewprepai",
    name: "InterviewPrepAI",
    kind: "Interview preparation platform",
    summary:
      "Turns one resume upload and a job description into a match score, likely questions, skill gaps and a day-wise plan.",
    stack: ["React", "Node.js", "Express", "MongoDB", "Gemini", "Zod", "JWT", "BullMQ", "Redis", "Puppeteer"],
    flow: [
      "Express reads the text out of the uploaded resume.",
      "The request joins a BullMQ queue and the browser gets a job ID at once.",
      "A worker calls Gemini with a 6-field schema that shapes the reply.",
      "The report is saved in MongoDB.",
      "The browser polls the job and then opens the report.",
    ],
    hardestProblem: {
      title: "AI calls held requests open for about 30 seconds",
      story: "Report and resume-PDF generation moved to a background queue, with retries when Gemini fails.",
      source: "code",
    },
    repo: `${GITHUB}/InterviewPrepAI`,
    commit: "19770d29887feea4c3f315a3f4a3adb320594ac2",
    live: "https://interview-prep-ai-khaki-eight.vercel.app",
    facts: [
      { text: "A match score from 0 to 100.", source: "resume+code" },
      { text: "A 6-field schema removes manual parsing of AI replies.", source: "resume+code" },
      { text: "Leaving out 7 large fields cuts the saved-reports response by over 90%.", source: "resume" },
    ],
    layers: [
      {
        id: "upload",
        name: "Upload hopper",
        tech: ["Express", "pdf-parse"],
        line: "Takes the resume and job description and reads the PDF's text.",
        file: "Backend/src/controllers/interview.controller.js",
        lines: [12, 45],
        symbol: "generateInterViewReportController",
      },
      {
        id: "queue",
        name: "Job queue",
        tech: ["BullMQ", "Redis"],
        line: "Holds the slow AI work and retries it with backoff.",
        file: "Backend/src/queues/ai.queue.js",
        lines: [11, 21],
        symbol: "aiQueue",
      },
      {
        id: "schema",
        name: "Schema mould",
        tech: ["Zod", "Gemini"],
        line: "Fixes the shape Gemini's reply must take.",
        file: "Backend/src/services/ai.service.js",
        lines: [10, 32],
        symbol: "interviewReportSchema",
        check: true,
      },
      {
        id: "score",
        name: "Match scale",
        tech: ["MongoDB"],
        line: "Stores the match score, limited to 0 to 100.",
        file: "Backend/src/models/interviewReport.model.js",
        lines: [78, 82],
        symbol: "matchScore",
      },
      {
        id: "reports",
        name: "Slim report list",
        tech: ["Express", "MongoDB"],
        line: "Leaves the large fields out of the saved-reports list.",
        file: "Backend/src/controllers/interview.controller.js",
        lines: [96, 103],
        symbol: "getAllInterviewReportsController",
      },
    ],
  },
  {
    slug: "educonnect",
    name: "EduConnect",
    kind: "EdTech platform",
    summary: "A course platform where instructors publish lessons and students pay to enrol.",
    stack: ["React", "Redux Toolkit", "Node.js", "Express", "MongoDB", "JWT", "Razorpay", "Cloudinary", "Tailwind CSS"],
    flow: [
      "A student signs in and gets a JWT.",
      "Middleware checks the token, then the account's role.",
      "The server totals the course prices and opens a Razorpay order.",
      "After payment the browser returns a signature, which the server recomputes with HMAC-SHA256.",
      "Only a matching signature enrols the student and sends the email.",
    ],
    hardestProblem: {
      title: "Stopping forged payments from enrolling students",
      story: "The server recomputes Razorpay's HMAC-SHA256 signature and enrols only when it matches.",
      source: "resume+code",
    },
    repo: `${GITHUB}/EduConnect`,
    commit: "6bd4e47e1be280a58810a17257feb51e0544981f",
    live: null,
    facts: [
      { text: "36 REST API routes, 9 MongoDB models, 3 user roles.", source: "resume+code" },
      { text: "Rejects forged payment signatures.", source: "resume+code" },
      { text: "Email codes expire in 5 minutes, reset links in 1 hour.", source: "resume+code" },
    ],
    layers: [
      {
        id: "doors",
        name: "Three doors",
        tech: ["Express", "MongoDB"],
        line: "Student, instructor and admin routes each check the account's role.",
        file: "server/middleware/auth.js",
        lines: [45, 98],
        symbol: "isStudent",
      },
      {
        id: "courses",
        name: "Classrooms",
        tech: ["Express"],
        line: "Instructors build courses in sections and lessons.",
        file: "server/routes/Course.js",
        lines: [58, 84],
        symbol: "createCourse",
      },
      {
        id: "checkout",
        name: "Checkout",
        tech: ["Razorpay", "MongoDB"],
        line: "Prices the courses on the server and opens a payment order.",
        file: "server/controllers/payments.js",
        lines: [14, 72],
        symbol: "capturePayment",
      },
      {
        id: "turnstile",
        name: "Payment turnstile",
        tech: ["Razorpay", "Node.js"],
        line: "Recomputes the payment signature and opens only when it matches.",
        file: "server/controllers/payments.js",
        lines: [93, 106],
        symbol: "expectedSignature",
        check: true,
      },
      {
        id: "enrol",
        name: "Register",
        tech: ["MongoDB"],
        line: "Adds the course to the student and starts tracking progress.",
        file: "server/controllers/payments.js",
        lines: [142, 199],
        symbol: "enrollStudents",
      },
    ],
  },
  {
    slug: "eventora",
    name: "Eventora",
    kind: "Event booking platform",
    summary:
      "People request seats with an emailed one-time code, and an admin confirms each booking.",
    stack: ["React", "Vite", "Tailwind CSS", "Node.js", "Express", "MongoDB", "JWT", "Nodemailer"],
    flow: [
      "A verified user opens an event and asks for a code.",
      "The code arrives by email and expires after 5 minutes.",
      "A correct code creates a pending booking.",
      "An admin confirms it and marks it paid or not paid.",
      "Confirming takes a seat and emails the user.",
    ],
    repo: `${GITHUB}/Eventora`,
    commit: "a485fb68f7f2746197c22e5f2233ca9d49e37d19",
    live: null,
    facts: [
      { text: "One-time codes for sign-up and for each booking.", source: "code" },
      { text: "Bookings wait for an admin's confirmation.", source: "code" },
    ],
    layers: [
      {
        id: "events",
        name: "Event board",
        tech: ["Express", "MongoDB"],
        line: "Lists events, filtered by category or title.",
        file: "server/controllers/eventController.js",
        lines: [3, 14],
        symbol: "getEvents",
      },
      {
        id: "code-lock",
        name: "Code lock",
        tech: ["Express", "MongoDB"],
        line: "A booking goes through only with the emailed one-time code.",
        file: "server/controllers/bookingController.js",
        lines: [24, 28],
        symbol: "validOTP",
        check: true,
      },
      {
        id: "pending",
        name: "Pending tray",
        tech: ["Express", "MongoDB"],
        line: "Every request starts as pending and unpaid.",
        file: "server/controllers/bookingController.js",
        lines: [39, 45],
        symbol: "pending",
      },
      {
        id: "confirm",
        name: "Admin lever",
        tech: ["Express", "MongoDB"],
        line: "An admin confirms the booking and records payment.",
        file: "server/controllers/bookingController.js",
        lines: [55, 72],
        symbol: "confirmBooking",
      },
      {
        id: "seats",
        name: "Seat rack",
        tech: ["MongoDB"],
        line: "A seat leaves the rack only on confirmation.",
        file: "server/controllers/bookingController.js",
        lines: [74, 75],
        symbol: "availableSeats",
      },
    ],
  },
];
