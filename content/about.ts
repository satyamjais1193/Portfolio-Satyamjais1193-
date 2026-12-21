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

/** Newest first. School marks are left off on purpose. */
export const education = [
  { years: "2023 to 2027", level: "B.Tech, Computer Science (AI and Machine Learning)", place: "Vellore Institute of Technology (VIT), Bhopal", note: "CGPA 8.57/10. Graduating 2027." },
  { years: "2020 to 2021", level: "Class 12, CBSE", place: "Divine Public School", note: null },
  { years: "2018 to 2019", level: "Class 10, CBSE", place: "St. Joseph's School", note: null },
];

/** Dated: update the numbers and the date together. */
export const problemSolving = {
  asOf: "December 2026",
  leetcode: "610+ LeetCode problems: 327 medium, 60 hard, 50+ SQL. Rating 1636, top 20.2% globally.",
  geeksforgeeks: "200+ problems on GeeksforGeeks.",
  jee: "JEE Advanced 2022: rank 28,073 of 155,000.",
};
