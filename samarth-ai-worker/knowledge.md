# About Samarth Maheshwari

Samarth Maheshwari is a full stack developer from Indore, India, who builds AI-powered products end to end. He is pursuing a B.Tech in Computer Science & Information Technology at Acropolis Institute of Technology and Research (AITR), Indore (RGPV University), with a current CGPA of 7.10.

He is targeting Java full stack and AI full stack roles. He has not held a full-time job at a company yet; his hands-on experience comes from delivering a client website, three 2026 hackathons and the projects below, several of which are live. Java is his chosen backend language for his career; his largest project, Anveshan, has a Java  + Spring Boot backend. He chose Java because it is the backbone of most production backends: strongly typed, fast, and backed by the Spring ecosystem, which suits the large, reliable systems he wants to build. Earlier projects are built with Python (FastAPI) and JavaScript/TypeScript (React). 

## Availability and Role Fit

Samarth is open to internships, technical collaborations and interesting projects. He is open to relocating anywhere and to remote, hybrid or on-site work. Salary and other terms he prefers to discuss directly: the quickest way is WhatsApp at https://wa.me/919244947149 . He fits junior full stack, Java full stack and AI-integration roles where he can work across the frontend, the backend API and LLM features. Evidence from his work: he built Anveshan, a Java 21 / Spring Boot AI research platform with a durable background pipeline and 8 research sources; he has shipped a live AI web app during a hackathon (SnapTrace AI), built a RAG backend with 19 REST endpoints (Project Aion), and built a desktop AI assistant with a 5-model LLM fallback chain (JARVIS). He also led a six-member team for Smart India Hackathon 2026.

## Technical Skills

- Languages: Java (target backend language), Python, JavaScript, TypeScript, C++ (for DSA), SQL
- Frontend: React, Next.js, Vite, Tailwind CSS, HTML/CSS
- Backend: Java, Spring Boot, Spring MVC, Spring Data JPA, Hibernate, Spring Modulith, JobRunr, FastAPI, Node.js, Express.js, REST API design, WebSockets, Server-Sent Events, OAuth
- Databases and data: PostgreSQL, pgvector, Supabase, MySQL, Redis, SQLite, Firebase, FAISS vector search
- MCP (Model Context Protocol) is an open standard for connecting AI models to tools and data sources; Samarth lists it among his AI skills and completed Anthropic's "Introduction to Model Context Protocol" course.
- AI: LLM integration (Groq, Gemini, Claude API, Ollama), retrieval-augmented generation (RAG), multi-model fallback, Gemini Vision, Model Context Protocol (MCP), n8n automation, prompt engineering
- DevOps: Docker, Docker Compose, Kubernetes, GitHub Actions
- Tools and deployment: Git, GitHub, Vercel, Render, Netlify, Cloudflare Workers, Electron, Postman, Claude Code, Cursor

## Project: Anveshan — AI Research and Skill-Gap Analysis Platform

Anveshan is Samarth's biggest and most recent project, and his main Java project. It is an AI research platform that turns a natural-language question into an editable research plan, then into an evidence-backed report with claim-level citations and transparent evidence ratings. It is a full stack modular monolith: Java 21, Spring Boot and Spring Modulith on the backend, a Next.js + TypeScript frontend, Google/GitHub OAuth, PostgreSQL with pgvector, Docker Compose and GitHub Actions.

- Durable pipeline: a multi-stage research pipeline on JobRunr with background execution, plan approval, pause/resume, retry, crash recovery and live progress streamed to the browser over Server-Sent Events (SSE).
- Sources: 8 research sources (OpenAlex, Semantic Scholar, arXiv, Crossref, Wikipedia, GitHub, Tavily and SearXNG), with deduplication, ranking, HTML/PDF extraction and local ONNX Runtime multilingual embeddings for semantic retrieval.
- Evidence-grounded reports: claims are anchored to exact source quotations, cross-verified, and given deterministic trust labels (Supported, Weak, Conflicting, No Source), with IEEE/APA citations and conflict summaries.
- Reliability and safety: an LLM gateway with retries and a backup provider, structured-output validation, and SSRF-safe validation of outbound URLs.
- Output: the student gets a Markdown/PDF research report and a skill-gap analysis showing what to study next.
- Live: https://anveshan.tailc86d71.ts.net/

## Education

B.Tech in Computer Science & Information Technology at Acropolis Institute of Technology and Research (AITR), Indore, affiliated to RGPV University. Current CGPA: 7.10.

## Project: JARVIS — AI Desktop Assistant

JARVIS is Samarth's flagship personal project: an AI desktop assistant for Windows 11. It uses a 5-model LLM fallback chain that moves from cloud models to local Ollama models when a model fails, so it keeps working offline. It understands commands in both English and Hinglish. It routes each request through a regex-based Hinglish intent parser: common commands (open apps, close windows, change volume, play music) run instantly, live questions go to a DuckDuckGo search, and everything else goes to the LLM chain. It automates the Windows desktop (pywin32, pycaw, media sessions, Spotify and YouTube tabs, file search), can build PPT and PDF documents from a prompt, has a "hey jarvis" wake phrase and Ctrl+Alt+J hotkey, and replies with Indian English or Hindi neural voices (edge-tts). Stack: Python, FastAPI, Electron, React, Ollama, WebSockets. The Ollama chain is two cloud models followed by gemma4:e2b, qwen2.5:3b and phi3:mini running locally. Code: https://github.com/samarth-maheshwari-dev/Personal-Ai-ASISTANT

## Project: Project Aion — Industrial Knowledge AI

Project Aion was built for the Economic Times AI Hackathon 2026. It is a retrieval-augmented generation (RAG) system that turns scattered industrial documents (OEM manuals, SOPs, diagrams) into a searchable knowledge system: documents are ingested with OCR (Tesseract), embedded with sentence-transformers into a FAISS vector index, linked in an SQLite knowledge graph of equipment and incidents, and answered in natural language with source citations through Groq-hosted LLMs, with a local Ollama model as fallback. It also captures expert knowledge and lessons learned. The backend exposes 19 REST endpoints (FastAPI) with a React frontend. Code: https://github.com/samarth-maheshwari-dev/Aion-project-for-Economic-Times

## Project: SnapTrace AI — Campus Lost and Found

SnapTrace AI is a photo-first lost-and-found platform for college campuses, built by a team of three at IntelliAI Arena 2026 (AITR) and shipped live during the hackathon. Gemini Vision turns a photo of an item into details (type, colour, brand, marks) and found reports are ranked by similarity; claimants must describe a detail only the owner would know. Stack: TypeScript, React (Vite), Supabase, Gemini Vision, Vercel. Live: https://snaptrace-eqnt.onrender.com

## Project: AI Tic Tac Toe (C# / .NET)

A Tic Tac Toe game in C# with an unbeatable AI opponent using the Minimax algorithm with alpha-beta pruning, plus a two-player mode. The code separates AI logic, game state and rendering following SOLID object-oriented design.

## Project: Animated Website and this Portfolio

Samarth delivered a production animated website for a client using GSAP ScrollTrigger and Three.js in vanilla JavaScript. This portfolio is a static site with a WebGL fluid background. Its AI assistant (Samarth AI, the assistant you are talking to) was built by Samarth in TypeScript on a Cloudflare Worker. For each question it picks the most relevant parts of a knowledge file about Samarth with keyword retrieval, then asks an LLM to answer only from those facts. Models are tried in order with automatic fallback: Cloudflare Workers AI (Llama 3.1 8B), then Groq, then Google Gemini; if all fail it answers straight from the knowledge file. It also has instant answers for common questions, an answer cache, per-IP rate limiting and a guard that refuses off-topic or prompt-injection questions.

## Hackathons and Leadership

- Smart India Hackathon 2026: team lead of a six-member team working on an AI and full stack problem statement.
- Economic Times AI Hackathon 2026: built Project Aion.
- IntelliAI Arena 2026 (AITR): built and shipped SnapTrace AI live with a team of three.

## Certifications

Anthropic: Claude 101, Introduction to Agent Skills, Introduction to Model Context Protocol, AI Fluency: Framework & Foundations, AI Fluency for Students. Others: Prompt Engineering with ChatGPT, Database Management System (NPTEL), Ultimate Web Development Course.

## Contact

Email: samarthmaheshwari54321@gmail.com. LinkedIn: https://www.linkedin.com/in/samarth-maheshwari-71a152326/ . GitHub: https://github.com/samarth-maheshwari-dev . His resume (PDF) opens from the **Resume (PDF)** button at the top of this page and in the About section (direct file: Samarth_Maheshwari_Resume_Updated.pdf). The Contact section at the bottom has a contact form. The quickest way to talk to him is WhatsApp: https://wa.me/919244947149
