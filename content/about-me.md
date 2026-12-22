# About Satyam Jaiswal

## Availability
Can join now. Open to internships and full-time roles. Looking for an AI Engineer role.
Comfortable with any location and shift, with a slight preference for remote.

## Education
B.Tech in Computer Science and Engineering (Artificial Intelligence and Machine Learning), Vellore Institute of Technology (VIT), Bhopal, 2023 to 2027 (expected). CGPA 8.57/10.
Class 12, CBSE, Divine Public School, 2020 to 2021, 80.8%. Class 10, CBSE, St. Joseph's School, 2018 to 2019, 91.6%.

## Skills
- Languages and databases: Python, SQL, JavaScript, C++, HTML, CSS, MySQL, SQLite, MongoDB.
- Generative AI: large language models, LangChain, LangGraph, AI agents, multi-agent systems, tool calling, Model Context Protocol (MCP), prompt engineering, guardrails, human-in-the-loop, structured output.
- Retrieval: RAG, Self-RAG, vector embeddings, semantic search, FAISS.
- APIs: Google Gemini API, OpenAI API, Tavily Search API.
- Backend: FastAPI, Node.js, Express.js, REST APIs, Pydantic, JWT, role-based access control, Streamlit.
- Frontend: React, Next.js, Redux Toolkit, React Router, Tailwind CSS.
- Tools: Git, GitHub, Docker, Vercel, Render, BullMQ, Redis, Razorpay, Cloudinary, Puppeteer, Zod.
- Core CS: data structures and algorithms, OOP, DBMS, operating systems, computer networks.

## Problem solving (as of December 2026)
- 610+ LeetCode problems: 327 medium, 60 hard, 50+ SQL. Rating 1636, top 20.2% globally.
- 200+ data structures and algorithms problems on GeeksforGeeks.
- JEE Advanced 2022: rank 28,073 among 155,000 candidates (top 18%).

## Achievements
- LeetCode 365 Days Badge, earned June 2026.
- LeetCode 2026 badges: 50, 100 and 200 Days. LeetCode 2025 badges: 50, 100 and 200 Days.

## Contact
Email satyamjais1193@gmail.com. LinkedIn linkedin.com/in/satyamjais1193. GitHub github.com/satyamjais1193. Codolio codolio.com/profile/satyamjais1193. LeetCode leetcode.com/u/satyamjais1193.

## TripMate
Agentic AI travel planner. Turns a one-line trip request into a day-by-day plan that a person reviews before it is final.
Stack: Python, LangGraph, FastAPI, Gemini, MCP, SQLite, JavaScript, Docker, Render.

How a request travels:
1. The browser posts the request to FastAPI.
2. An input guardrail blocks off-topic or unsafe requests before any agent runs.
3. A supervisor picks which specialists are needed.
4. The chosen agents run one after another: flight, hotel, weather, budget, itinerary.
5. Flight, hotel and weather data come from three MCP servers.
6. The graph pauses, saved in SQLite, until the person approves the draft or asks for changes.
7. A final agent writes the plan.

Facts:
- A supervisor directs 5 specialist agents.
- A blocked request costs 1 LLM call instead of 7, 86% fewer.
- A plan arrives in under 3 minutes.
- 3 MCP servers: search, flight and weather.

Parts:
- Guardrail gate (this part checks the work): Turns away off-topic or unsafe requests before any agent spends a call.
- Supervisor: Picks only the specialists this trip needs.
- Five agents: Flight, hotel, weather, budget and itinerary run in turn and share one state.
- Three MCP servers: Bring in web search, flight data and weather.
- Human review: Holds the draft until a person approves it or sends it back with notes.

Hardest problem: A 502 outage in production. Blocking LLM calls ran on the async event loop, so health checks stalled during planning. Making the two planning routes synchronous moved that work to worker threads. In local tests health checks went from more than 10 seconds to under 50 ms.

Code: github.com/satyamjais1193/TripMate
Live demo: https://tripmate-y2yx.onrender.com

## TubeTutor
AI YouTube study assistant. Turns a lecture video of up to 2 hours into PDF notes, a quiz and a chat that answers only from the transcript.
Stack: Python, LangChain, LangGraph, Gemini, FAISS, Pydantic, Streamlit, PyMuPDF.

How a request travels:
1. A YouTube link becomes a video ID, then a cleaned transcript.
2. Notes: one LLM call, or chunk and combine beyond 6,000 words, then a PDF.
3. Quiz: Gemini returns a Pydantic object, a check node inspects it, and a failed quiz is written once more.
4. Chat: the transcript is split and indexed in FAISS, and the 4 closest chunks answer each question.

Facts:
- Lectures up to 2 hours, quizzes of 3 to 15 questions.
- Notes in about 11 seconds.
- Over 80% less prompt context on a 6,000-word transcript.
- English and Hindi captions in 6 language codes.

Parts:
- Transcript reel: Fetches English or Hindi captions and cleans them into plain text.
- Notes printer: Writes the notes, in parts for long lectures, then combines them.
- Top-4 index: Finds the four transcript chunks closest to a question.
- Quiz inspector (this part checks the work): Checks count, options and answers, and level balance on mixed quizzes.

Hardest problem: YouTube blocked the hosted app. Transcript requests failed from cloud servers. Sending them through rotating proxies, with up to 10 retries, restored access.

Code: github.com/satyamjais1193/TubeTutor
Live demo: https://tubetutor.streamlit.app

## Verity
Self-RAG PDF chatbot with citations. Answers questions from your PDFs, checks each answer against the passages, and shows the file and page.
Stack: Python, LangGraph, LangChain, Gemini, FAISS, SQLite, Streamlit, Tavily, Alpha Vantage.

How a request travels:
1. Each PDF is split into 600-character chunks in one FAISS index per chat.
2. The chat agent chooses among 4 tools. Document questions go to the Self-RAG graph.
3. 4 to 6 passages are retrieved and each is graded for relevance.
4. The answer is written from the relevant passages only.
5. One check asks whether every claim is supported, and rewrites once if not.
6. A second check asks whether the answer is useful. If not, it searches the web.
7. The reply shows file and page, or web links.

Facts:
- An 11-node Self-RAG workflow with 2 self-checks.
- Several PDFs in one chat, with file and page citations.
- Falls back to web search when the PDFs don't have the answer.

Parts:
- Document feed: Splits each PDF into chunks tagged with file and page.
- Retriever: Pulls the closest passages from this chat's own index.
- Grader: Keeps only the passages that help answer the question.
- Self-check (this part checks the work): Asks whether each claim is supported and whether the answer is useful.
- Citation stamp: Lists the file and page, or web link, behind the answer.

Code: github.com/satyamjais1193/Verity_ChatBot
Live demo: https://veritychatbot-bxa6yfewkrnnj6a6y6pzef.streamlit.app

## InterviewPrepAI
Interview preparation platform. Turns one resume upload and a job description into a match score, likely questions, skill gaps and a day-wise plan.
Stack: React, Node.js, Express, MongoDB, Gemini, Zod, JWT, BullMQ, Redis, Puppeteer.

How a request travels:
1. Express reads the text out of the uploaded resume.
2. The request joins a BullMQ queue and the browser gets a job ID at once.
3. A worker calls Gemini with a 6-field schema that shapes the reply.
4. The report is saved in MongoDB.
5. The browser polls the job and then opens the report.

Facts:
- A match score from 0 to 100.
- A 6-field schema removes manual parsing of AI replies.
- Leaving out 7 large fields cuts the saved-reports response by over 90%.

Parts:
- Upload hopper: Takes the resume and job description and reads the PDF's text.
- Job queue: Holds the slow AI work and retries it with backoff.
- Schema mould (this part checks the work): Fixes the shape Gemini's reply must take.
- Match scale: Stores the match score, limited to 0 to 100.
- Slim report list: Leaves the large fields out of the saved-reports list.

Hardest problem: AI calls held requests open for about 30 seconds. Report and resume-PDF generation moved to a background queue, with retries when Gemini fails.

Code: github.com/satyamjais1193/InterviewPrepAI
Live demo: https://interview-prep-ai-khaki-eight.vercel.app

## EduConnect
EdTech platform. A course platform where instructors publish lessons and students pay to enrol.
Stack: React, Redux Toolkit, Node.js, Express, MongoDB, JWT, Razorpay, Cloudinary, Tailwind CSS.

How a request travels:
1. A student signs in and gets a JWT.
2. Middleware checks the token, then the account's role.
3. The server totals the course prices and opens a Razorpay order.
4. After payment the browser returns a signature, which the server recomputes with HMAC-SHA256.
5. Only a matching signature enrols the student and sends the email.

Facts:
- 36 REST API routes, 9 MongoDB models, 3 user roles.
- Rejects forged payment signatures.
- Email codes expire in 5 minutes, reset links in 1 hour.

Parts:
- Three doors: Student, instructor and admin routes each check the account's role.
- Classrooms: Instructors build courses in sections and lessons.
- Checkout: Prices the courses on the server and opens a payment order.
- Payment turnstile (this part checks the work): Recomputes the payment signature and opens only when it matches.
- Register: Adds the course to the student and starts tracking progress.

Hardest problem: Stopping forged payments from enrolling students. The server recomputes Razorpay's HMAC-SHA256 signature and enrols only when it matches.

Code: github.com/satyamjais1193/EduConnect
No live demo.

## Eventora
Event booking platform. People request seats with an emailed one-time code, and an admin confirms each booking.
Stack: React, Vite, Tailwind CSS, Node.js, Express, MongoDB, JWT, Nodemailer.

How a request travels:
1. A verified user opens an event and asks for a code.
2. The code arrives by email and expires after 5 minutes.
3. A correct code creates a pending booking.
4. An admin confirms it and marks it paid or not paid.
5. Confirming takes a seat and emails the user.

Facts:
- One-time codes for sign-up and for each booking.
- Bookings wait for an admin's confirmation.

Parts:
- Event board: Lists events, filtered by category or title.
- Code lock (this part checks the work): A booking goes through only with the emailed one-time code.
- Pending tray: Every request starts as pending and unpaid.
- Admin lever: An admin confirms the booking and records payment.
- Seat rack: A seat leaves the rack only on confirmation.

Code: github.com/satyamjais1193/Eventora
No live demo.
