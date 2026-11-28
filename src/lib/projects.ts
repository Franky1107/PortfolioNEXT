/**
 * YOUR PROJECTS — shown as cards on the homepage and as case studies at
 * /projects/<slug>. Facts come from the resume; add or edit freely.
 *   image:   a path in /public, or leave it out to show the generated artwork
 *   hue:     colour of the generated artwork (0–360)
 *   metrics: one or two real numbers/facts shown on the card — keep them true
 *   links:   GitHub repo and/or live demo (both optional)
 */
export type Project = {
  slug: string;
  name: string;
  type: string;
  year: string;
  status?: "In progress";
  description: string;
  stack: string[];
  metrics: { value: string; label: string }[];
  links: { repo?: string; live?: string };
  image?: string;
  hue: number;
  caseStudy: {
    context?: string;
    problem: string;
    approach: string[];
    outcome: string[];
    next?: string[];
  };
};

export const PROJECTS: Project[] = [
  {
    slug: "order-lifecycle-integrity",
    name: "Order Lifecycle Integrity System",
    type: "Data Engineering",
    year: "2026",
    description:
      "A scalable PySpark pipeline that tracks every order through its lifecycle and flags duplicates, missing stages and invalid transitions, with Power BI dashboards on top.",
    stack: ["PySpark", "Python", "Window functions", "Power BI"],
    metrics: [{ value: "3", label: "anomaly types caught automatically" }],
    links: {},
    image: "/projects/orders.jpg",
    hue: 350,
    caseStudy: {
      problem:
        "Orders move through many stages — placed, paid, shipped, delivered — and the event data behind them is messy. Duplicate events, skipped stages and impossible jumps (delivered before shipped) quietly break every report built on top.",
      approach: [
        "Built the pipeline in PySpark so the same code scales from a sample file to a full dataset.",
        "Used window functions partitioned by order and ordered by event time to compare each event with the one before it.",
        "Encoded the valid stage transitions as rules, and tagged every order with the anomalies it breaks.",
        "Published the cleaned data and the anomaly flags to Power BI dashboards for non-engineers to explore.",
      ],
      outcome: [
        "Three classes of problems detected automatically: duplicates, missing stages and invalid transitions.",
        "Interactive dashboards that show where in the lifecycle orders go wrong.",
      ],
    },
  },
  {
    slug: "ai-summarizer-pro",
    name: "AI Summarizer Pro",
    type: "AI Application",
    year: "2025",
    description:
      "Turns long text, webpages and documents into short, faithful summaries — shipped as a Chrome extension and a web app during my internship at SquidSquare.",
    stack: ["React", "Node.js", "LLM APIs", "JWT", "MongoDB Atlas"],
    metrics: [
      { value: "200+", label: "users" },
      { value: "2", label: "platforms: extension + web" },
    ],
    links: {},
    image: "/projects/summarizer.jpg",
    hue: 210,
    caseStudy: {
      context: "Built as a Software Developer Intern at SquidSquare Pvt Ltd (May – Jul 2025).",
      problem:
        "People lose time reading long pages and documents just to find the few points that matter. The tool had to work wherever they read — on any webpage, and on their own files.",
      approach: [
        "Combined LLM summarisation with extractive techniques, so summaries stay close to the source text.",
        "Shipped it twice from one backend: a Chrome extension for selected text and webpages, and a web app for documents.",
        "Added JWT authentication and stored user data in MongoDB Atlas for secure, scalable handling.",
      ],
      outcome: ["Used by 200+ users to cut down reading time.", "Available across browser and web, from the same Node.js service."],
    },
  },
  {
    slug: "video-conferencing",
    name: "Video Conferencing App",
    type: "Web Application",
    year: "",
    description: "Real-time video calls with chat and screen sharing, built on WebRTC and Socket.io for low-latency communication.",
    stack: ["WebRTC", "Socket.io", "Node.js", "React"],
    metrics: [{ value: "3", label: "real-time features: video, chat, screen share" }],
    links: {},
    image: "/projects/video.jpg",
    hue: 160,
    caseStudy: {
      problem: "Video calls only feel natural when audio, video and chat arrive with almost no delay — any lag makes conversation awkward.",
      approach: [
        "Used WebRTC for peer-to-peer media, so audio and video travel directly between participants.",
        "Used Socket.io as the signalling channel to connect peers and to carry chat messages.",
        "Added screen sharing on top of the same peer connections.",
      ],
      outcome: ["A working real-time platform with video calls, chat and screen sharing."],
    },
  },
  {
    slug: "notes-api",
    name: "Notes API",
    type: "Backend · Built in public",
    year: "2026",
    status: "In progress",
    description:
      "One FastAPI service that grows phase by phase — from in-memory CRUD to MongoDB, auth, async, tests and Docker — documented in the repo as I learn.",
    stack: ["FastAPI", "Python", "Pydantic", "MongoDB"],
    metrics: [{ value: "10", label: "phase roadmap" }],
    links: { repo: "https://github.com/Franky1107/FastAPI" },
    hue: 32,
    caseStudy: {
      problem:
        "Tutorials teach FastAPI in disconnected snippets. I wanted one real service that keeps growing, so every new concept has to fit into code that already works.",
      approach: [
        "Started with routes, Pydantic models, status codes and error handling over an in-memory store.",
        "Moving the data into MongoDB, then restructuring with routers, settings and separate create/update/output models.",
        "Each phase ends with a NOTES.md update in the repo summarising what I learned.",
      ],
      outcome: ["A public repo that shows how the API evolved, commit by commit."],
      next: [
        "Auth with hashed passwords and JWT, per-user notes",
        "Async MongoDB, background tasks, middleware and logging",
        "pytest + TestClient, then Docker, CI with GitHub Actions and deployment",
        "PDF uploads that feed the RAG notes app",
      ],
    },
  },
  {
    slug: "rag-notes",
    name: "Chat With My Notes",
    type: "AI · RAG",
    year: "2026",
    status: "In progress",
    description: "Upload your notes as PDFs and ask questions about them — answers come from your own material, retrieved with RAG and written by Gemini.",
    stack: ["Python", "RAG", "Gemini API"],
    metrics: [{ value: "PDF", label: "first supported format" }],
    links: {},
    hue: 270,
    caseStudy: {
      problem: "Revising from a pile of notes is slow: the answer is in there somewhere, but searching PDFs by keyword rarely finds it.",
      approach: [
        "Learning retrieval-augmented generation by building it: split notes into chunks, embed them and retrieve the most relevant ones for each question.",
        "Pass the retrieved chunks to Gemini so answers stay grounded in the notes instead of the model’s memory.",
        "Starting with PDF notes only, to keep the first version small.",
      ],
      outcome: ["In progress — the backend will grow out of the Notes API."],
      next: ["More file types beyond PDF", "Showing which page each answer came from"],
    },
  },
];

export const projectBySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug);
