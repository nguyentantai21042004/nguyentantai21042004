export const profile = {
  name: "Nguyen Tan Tai",
  shortName: "Nguyen Tan Tai",
  location: "Ho Chi Minh City, VN",
  email: "nguyentantai.dev@gmail.com",
  portfolio: "https://tantai.id.vn",
  linkedinLabel: "linkedin.com/in/ngtantai2104",
  linkedin: "https://linkedin.com/in/ngtantai2104",
  github: "https://github.com/nguyentantai21042004",
  cvPath: "/CV-NGUYEN_TAN_TAI.pdf",
  avatarPath: "/avatar.jpg",
};

export const hero = {
  headline: "Backend & product engineer for B2B logistics",
  intro:
    "Backend and product engineer with 2+ years of production experience in Go and TypeScript. At Ahamove I ship across the core order, pricing and driver services and own the Fleet platform that runs B2B truck and van delivery in Vietnam's major cities: pricing, dispatch, carrier management and monthly settlement for 10,000+ orders a month. I work directly with operations, key-account and accounting teams to turn business rules into shipped software.",
};

export const proofPoints = [
  { value: "200+", label: "production releases of the Fleet platform" },
  { value: "80+", label: "production merge requests across 20+ backend services" },
  { value: "100%", label: "of B2B carrier statements exported from Fleet" },
  { value: "10,000+", label: "orders a month on the platform" },
];

export const navItems = [
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Stack", href: "#stack" },
  { label: "Contact", href: "#contact" },
];

export type ExperienceBullet = { label: string; text: string };

export type Experience = {
  id: string;
  company: string;
  role: string;
  period: string;
  blurb?: string;
  logoPath: string;
  bullets: ExperienceBullet[];
};

export const experiences: Experience[] = [
  {
    id: "ahamove",
    company: "Ahamove",
    role: "Software Engineer, Backend (Full time)",
    period: "Feb 2026 - Present",
    blurb: "On-demand and B2B logistics platform (bike, van, truck), Ho Chi Minh City.",
    logoPath: "/ahamove-logo.svg",
    bullets: [
      {
        label: "Core services (Go)",
        text: "shipped 80+ production merge requests across 20+ backend services (order, pricing, driver, routing): pooled-order cancellation rules, cargo requests, round-trip and smart routing, driver passcode login replacing SMS OTP, face check-in, asynchronous AI decal verification.",
      },
      {
        label: "B2B pricing engine (Go)",
        text: "designed contract pricing for truck and van customers: versioned rate cards per customer and carrier, per-ton and zone-by-weight fees, channel surcharges, COD commission, fee snapshots on every order.",
      },
      {
        label: "Truck rental",
        text: "built shift-based rental end to end (10h/12h shifts, checkpoint evidence, odometer overage billing, QR bill capture, distance-gated check-in), now the largest B2B service line.",
      },
      {
        label: "Fleet Management Portal (TypeScript, Node.js, Next.js, React, MongoDB, Redis, Elasticsearch)",
        text: "built from MVP and own the platform that operations and carriers use daily for enterprise carriers, driver teams and franchise fleets. 200+ production releases.",
      },
      {
        label: "Settlement",
        text: "moved rate-card management and monthly carrier settlement into Fleet: 180+ rate cards over 6,000+ routes; operations and accounting export 100% of B2B statements, with reimbursement and dispute workflows.",
      },
      {
        label: "Dispatch",
        text: "launched the driver-team model (open order pool, team-lead assignment, auto-assign rules): 15 teams and 500+ drivers onboarded, peaking at 2,000 orders a day in week one.",
      },
      {
        label: "Product",
        text: "drive product discovery with the product owner: gather requirements from truck operations, key-account and accounting teams, define business rules, write 40%+ of my own Jira tickets, track adoption with PostHog.",
      },
      {
        label: "New services and AI",
        text: "built a gamification service (Go, PostgreSQL, Kubernetes) and an e-contract service with a third-party e-sign provider from first commit to production; built an MCP server and AI assistant on Fleet data used daily by operations, key-account and accounting staff.",
      },
    ],
  },
  {
    id: "robo-hi",
    company: "ROBO-HI VIET NAM CO.,LTD",
    role: "Backend Developer (Part time)",
    period: "Oct 2025 - Dec 2025",
    logoPath: "/robo-hi-logo.png",
    bullets: [
      {
        label: "Dispatcher layer",
        text: "worked on the dispatcher layer between command systems and robot fleets on AWS (Node.js, TypeScript, MQTT).",
      },
      {
        label: "MQTT",
        text: "extended the MQTT connection layer for multiple concurrent connections; evaluated ROS 2 and ROS 1 as replacements for Redis Pub/Sub.",
      },
    ],
  },
  {
    id: "tanca",
    company: "TANCA.,JSC",
    role: "Backend Developer (Part time)",
    period: "Aug 2024 - Sep 2025",
    logoPath: "/tanca-logo.svg",
    bullets: [
      {
        label: "Microservices",
        text: "built and maintained Golang (Gin) microservices for a large HRM SaaS platform.",
      },
      {
        label: "Talent Management",
        text: "designed the Talent Management service: multi-level performance evaluations, talent matrices and AI-assisted career paths.",
      },
      {
        label: "Integrations",
        text: "built CSV integrations for enterprise clients such as Xi Măng Hạ Long and Decathlon.",
      },
    ],
  },
];

export type ProjectCategory = "all" | "backend" | "cloud" | "tools";

export type Project = {
  id: string;
  name: string;
  tagline: string;
  kind: string;
  year: string;
  category: Exclude<ProjectCategory, "all">;
  summary: string;
  problem: string;
  architecture: string;
  highlights: string[];
  services?: string[];
  stack: string[];
  repoUrl: string;
  secondaryRepoUrl?: string;
};

export const projectCategories: { id: ProjectCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "backend", label: "Backend" },
  { id: "cloud", label: "Cloud and infrastructure" },
  { id: "tools", label: "Developer tools" },
];

export type ProjectAction = "details" | "repo" | "repo_secondary";

export function projectTrackId(project: Pick<Project, "id">, action: ProjectAction): string {
  return `project_${project.id.replaceAll("-", "_")}_${action}`;
}

export const projects: Project[] = [
  {
    id: "smap",
    name: "SMAP",
    tagline: "Distributed social media analytics platform",
    kind: "Graduation thesis, HCMUT",
    year: "2025-2026",
    category: "backend",
    summary:
      "Social listening platform built as event-driven microservices in Go and Python on Kubernetes. Services talk through RabbitMQ queues, with retries, idempotent handlers and failure isolation built in.",
    problem:
      "Social media streams from several platforms arrive in irregular bursts, with duplicate comments and mixed languages. The platform has to absorb the bursts, deduplicate and analyze the content, and keep it searchable without one failing service stopping the rest.",
    architecture:
      "Separate services for identity, projects, ingestion, analysis, knowledge search, notifications and scraping, connected by event streams and work queues. Ingestion keeps raw posts in object storage, and analysis workers enrich them in Python and write embeddings to a vector store for retrieval-augmented search.",
    highlights: [
      "Work queues with dead-letter handling and idempotent consumers, so a failed message is retried or parked instead of blocking the pipeline.",
      "Retrieval-augmented search that combines vector similarity with LLM summaries.",
      "Prometheus metrics and Grafana dashboards, with Kubernetes autoscaling and rolling updates.",
    ],
    services: [
      "identity-srv",
      "project-srv",
      "ingest-srv",
      "analysis-srv",
      "knowledge-srv",
      "notification-srv",
      "scraper-srv",
      "shared-libs",
      "web-ui",
    ],
    stack: ["Go", "Python", "Kubernetes", "RabbitMQ", "Redis", "PostgreSQL", "MinIO", "Qdrant"],
    repoUrl: "https://github.com/smap-hcmut/report",
    secondaryRepoUrl: "https://github.com/smap-hcmut/analysis-srv",
  },
  {
    id: "kanban",
    name: "Kanban",
    tagline: "Real-time task board",
    kind: "Personal project",
    year: "2024",
    category: "backend",
    summary:
      "Task board where several people move cards on the same board and see each other's changes as they happen.",
    problem:
      "Shared boards drift out of sync when several people reorder cards at once, and large attachment uploads slow the API down. The board needs one agreed order per list and file uploads that bypass the application server.",
    architecture:
      "A Go (Gin) WebSocket hub keeps a connection pool per board and broadcasts every change. Changes are stored in PostgreSQL with row-level locking and sequence checks, and attachments go straight to MinIO through presigned URLs.",
    highlights: [
      "Broadcast hub built on goroutines and mutex-protected state.",
      "Optimistic updates in the Next.js client, rolled back when the server rejects a change.",
      "Presigned uploads, so attachments never pass through the API server's memory.",
    ],
    stack: ["Go (Gin)", "WebSocket", "Next.js", "PostgreSQL", "MinIO"],
    repoUrl: "https://github.com/nguyentantai21042004/kanban-api",
    secondaryRepoUrl: "https://github.com/nguyentantai21042004/kanban-web",
  },
  {
    id: "winnow",
    name: "Winnow",
    tagline: "Distributed technical reading warehouse",
    kind: "Personal project",
    year: "2026",
    category: "cloud",
    summary:
      "Reading warehouse for engineering research. It polls sources such as arXiv and technical blogs, triages new items by metadata, extracts full text for the ones worth reading, and links papers through their citations.",
    problem:
      "Engineering research is scattered across arXiv, conferences and blogs, and the volume buries foundational work. Winnow ranks incoming items by metadata first and only deep-parses the ones that pass, then builds a citation graph and a vector index over them.",
    architecture:
      "Two Postgres schemas on Neon: a core schema for authors, citations and triage logs, and a vector schema with a pgvector index for semantic search. Ingestion runs on Cloudflare Workers with Cloudflare Queues for rate limiting and background triage.",
    highlights: [
      "Serverless ingest on Cloudflare Workers (Hono), with queues handling rate limits and async triage.",
      "Custom arXiv LaTeX and HTML extractor, plus a Python service for PDF parsing.",
      "Citation resurfacing that walks reference graphs to find the prerequisite papers behind a new publication.",
    ],
    stack: [
      "TypeScript",
      "Cloudflare Workers",
      "Cloudflare Queues",
      "Hono",
      "Neon Postgres (pgvector)",
      "Python",
    ],
    repoUrl: "https://github.com/nguyentantai21042004/winnow",
  },
  {
    id: "caption-flow",
    name: "Caption Flow",
    tagline: "Apple Silicon video subtitle and AI summary tool",
    kind: "Personal project",
    year: "2026",
    category: "tools",
    summary:
      "Command-line tool for Apple Silicon that transcribes a video locally, burns subtitles into it, and writes a structured summary of the transcript.",
    problem:
      "Transcribing long lectures usually means paid cloud APIs or slow CPU-only models. Caption Flow runs whisper.cpp on the Metal GPU and only calls an LLM for the summary step.",
    architecture:
      "A Go CLI coordinates whisper.cpp on Metal for voice-activity detection and transcription, passes the subtitle cues to FFmpeg with VideoToolbox hardware encoding, and sends the transcript to an LLM router that falls back between DeepSeek and Gemini.",
    highlights: [
      "Transcription runs locally on the Metal GPU, with no per-minute API fees.",
      "Subtitle burning through FFmpeg hardware encoding.",
      "LLM client with exponential backoff, quota-aware provider switching and DOCX export of Vietnamese summaries.",
    ],
    stack: ["Go", "FFmpeg", "whisper.cpp", "Apple Metal", "DeepSeek API", "Gemini API"],
    repoUrl: "https://github.com/nguyentantai21042004/caption-flow",
  },
  {
    id: "homelab-iac",
    name: "Homelab IaC",
    tagline: "Bare-metal infrastructure automation",
    kind: "Personal project",
    year: "2026",
    category: "cloud",
    summary:
      "Infrastructure as code for a private on-premise cluster: Terraform creates the VMs on VMware ESXi, Ansible configures them, and a k3s Kubernetes cluster runs on top. It hosts personal staging services and the SMAP cluster.",
    problem:
      "Testing distributed systems, high-availability databases and network failures on commercial clouds costs money all the time. The homelab gives a production-like environment that can be rebuilt from code.",
    architecture:
      "An ESXi hypervisor managed through the Terraform vSphere provider. Idempotent Ansible playbooks configure the Linux hosts and install k3s with Longhorn storage. pfSense handles firewall and VLAN routing, WireGuard links the sites, and Harbor serves as the private container registry.",
    highlights: [
      "Scripted from VM creation to Kubernetes cluster join, with no manual console steps.",
      "Network isolation with pfSense VLANs, WireGuard tunnels and a private Harbor registry.",
      "Prometheus, Grafana, Loki and Alertmanager for monitoring.",
    ],
    stack: [
      "Terraform",
      "Ansible",
      "VMware ESXi",
      "Kubernetes (k3s)",
      "pfSense",
      "WireGuard",
      "Harbor",
    ],
    repoUrl: "https://github.com/nguyentantai21042004/homelab-iac",
    secondaryRepoUrl: "https://github.com/nguyentantai21042004/onprem-document",
  },
  {
    id: "sift",
    name: "Sift",
    tagline: "Offline-first native desktop MongoDB client",
    kind: "Personal project",
    year: "2026",
    category: "tools",
    summary:
      "Native desktop MongoDB client built with Tauri 2 and Rust. It works offline, sends no telemetry, and includes an embedded mongosh, visual explain plans and SSH tunneling.",
    problem:
      "Sift aims to be a lightweight, privacy-focused desktop workbench for MongoDB that keeps connection details and queries on the machine.",
    architecture:
      "A Rust core handles MongoDB connections and encrypted SSH and TLS tunnels, with no outbound telemetry. A React frontend talks to it over Tauri IPC, with virtualized data grids and a Monaco editor for aggregation queries.",
    highlights: [
      "Works fully offline, with no tracking scripts.",
      "Aggregation pipeline builder and explain-plan inspector with stage-by-stage previews and index usage.",
      "SSH bastion tunnels with key authentication, auto-reconnect and saved connection profiles.",
    ],
    stack: ["Rust", "Tauri 2", "React", "TypeScript", "Monaco Editor", "Tailwind CSS"],
    repoUrl: "https://github.com/nguyentantai21042004/sift",
  },
];

export const skillGroups = [
  { label: "Languages", value: "Go (Golang), TypeScript, Node.js, Python, SQL" },
  { label: "Backend", value: "Gin, Hono, REST APIs, microservices, event-driven architecture, MCP" },
  { label: "Frontend", value: "Next.js, React" },
  {
    label: "Data and messaging",
    value: "MongoDB, PostgreSQL, Redis, Elasticsearch, Kafka, RabbitMQ",
  },
  {
    label: "Infrastructure",
    value: "Kubernetes, Docker, Git, GitLab CI/CD, AWS, Terraform, Linux",
  },
  {
    label: "Domain",
    value:
      "B2B logistics, fleet management, pricing and rate cards, dispatch, settlement and reconciliation",
  },
  {
    label: "Product",
    value: "requirements gathering, stakeholder management, Agile, Jira, PostHog",
  },
];

export const education = {
  school: "Ho Chi Minh City University of Technology (HCMUT)",
  degree: "B.Eng. Computer Science, Sep 2022 - May 2026",
  languages: "Vietnamese (native), English (TOEIC 847)",
};

export const trackingNotice =
  "This site records page visits and link clicks (page, referrer, device, approximate location) so I can see who reads it.";
