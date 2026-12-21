// The About section. Skills come from the two resumes, grouped by what they
// are used for, each pointing at the projects that show them.

export const skillGroups: { use: string; skills: string; proof: string[] }[] = [
  { use: "Agents that act", skills: "LangGraph, multi-agent systems, tool calling, MCP, guardrails, human review", proof: ["tripmate"] },
  { use: "Answers from sources", skills: "RAG, Self-RAG, embeddings, semantic search, FAISS", proof: ["verity", "tubetutor"] },
  { use: "Output you can check", skills: "Structured output, Pydantic, Zod, prompt engineering", proof: ["tubetutor", "interviewprepai"] },
  { use: "Serving it", skills: "Python, FastAPI, REST APIs, Streamlit, Docker", proof: ["tripmate", "tubetutor"] },
  { use: "Full-stack web", skills: "JavaScript, React, Redux Toolkit, Node.js, Express, Tailwind CSS", proof: ["educonnect", "interviewprepai"] },
  { use: "Data and access", skills: "SQL, MySQL, SQLite, MongoDB, JWT, role checks, payments", proof: ["educonnect", "eventora"] },
];

export const coreSubjects = "C++, data structures and algorithms, OOP, DBMS, operating systems, computer networks";

/** Dated: update the numbers and the date together. */
export const problemSolving = {
  asOf: "December 2026",
  leetcode: "610+ LeetCode problems: 327 medium, 60 hard, 50+ SQL. Rating 1636, top 20.2% globally.",
  geeksforgeeks: "200+ problems on GeeksforGeeks.",
  jee: "JEE Advanced 2022: rank 28,073 of 155,000.",
};
