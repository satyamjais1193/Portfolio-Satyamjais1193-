// Skills and tools. Each one is in about-me.md or in the code of Satyam's own
// public repos. The projects beside a skill come from projects.ts; `also` adds
// ones checked in the repo that its stack list leaves out.

import { projects } from "./projects";

type Entry = string | { name: string; stack?: string; also?: string[] };

export type Skill = { name: string; projects: string[] };
export type SkillSet = { id: string; name: string; note: string; skills: Skill[]; projects: { slug: string; name: string }[] };

const RAG = ["tubetutor", "verity"];
const GEMINI = ["tripmate", "tubetutor", "verity", "interviewprepai"];
const WEB = ["interviewprepai", "educonnect", "eventora"];

const GROUPS: { id: string; name: string; note: string; entries: Entry[] }[] = [
  {
    id: "agents",
    name: "AI agents and LLMs",
    note: "Agents, their tools and the checks around them",
    entries: [
      "LangChain",
      "LangGraph",
      { name: "Multi-agent systems", also: ["tripmate"] },
      "MCP",
      { name: "Tool calling", also: ["verity"] },
      { name: "Guardrails", also: ["tripmate"] },
      { name: "Prompt engineering", also: GEMINI },
      { name: "Structured output", also: ["tubetutor", "verity", "interviewprepai"] },
      { name: "Gemini API", stack: "Gemini" },
      "OpenAI API",
    ],
  },
  {
    id: "retrieval",
    name: "Retrieval",
    note: "Finding the right passage before answering",
    entries: [
      { name: "RAG", also: RAG },
      { name: "Self-RAG", also: ["verity"] },
      "FAISS",
      { name: "Semantic search", also: RAG },
      { name: "Vector embeddings", also: RAG },
    ],
  },
  {
    id: "frontend",
    name: "Frontend",
    note: "What people click, this site included",
    entries: ["React", "Next.js", "Redux Toolkit", { name: "React Router", also: WEB }, "Tailwind CSS", "Streamlit"],
  },
  {
    id: "backend",
    name: "Backend",
    note: "Routes, sign-in and queued jobs",
    entries: [
      "Node.js",
      "Express",
      "FastAPI",
      { name: "REST APIs", also: ["tripmate", ...WEB] },
      { name: "JWT auth", stack: "JWT" },
      { name: "Role-based access", also: ["educonnect", "eventora"] },
      { name: "Pydantic", also: ["tripmate", "verity"] },
      "Zod",
      "BullMQ",
    ],
  },
  {
    id: "databases",
    name: "Databases",
    note: "Documents, tables and a job queue's store",
    entries: ["MongoDB", "MySQL", "SQLite", "Redis"],
  },
  {
    id: "tools",
    name: "DevOps and tools",
    note: "Hosting, and the services I plug in",
    entries: ["Docker", { name: "Vercel", also: ["interviewprepai"] }, "Render", "Git", "GitHub", "Puppeteer", "Razorpay", "Cloudinary"],
  },
  {
    id: "languages",
    name: "Languages",
    note: "C++ for algorithms, the rest for building",
    entries: ["Python", "C++", { name: "JavaScript", also: WEB }, "SQL", "HTML", "CSS"],
  },
];

export const skillSets: SkillSet[] = GROUPS.map(({ entries, ...group }) => {
  const skills = entries.map((entry) => {
    const { name, stack = name, also = [] } = typeof entry === "string" ? { name: entry } : entry;
    const shown = projects.filter((p) => p.stack.includes(stack) || also.includes(p.slug));
    return { name, projects: shown.map((p) => p.slug) };
  });
  const used = projects.filter((p) => skills.some((s) => s.projects.includes(p.slug)));
  return { ...group, skills, projects: used.map(({ slug, name }) => ({ slug, name })) };
});
