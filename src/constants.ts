export const PROJECTS = [
  {
    id: "1",
    title: "AI CONTENT GENERATOR PRO",
    tagline: "AI-powered social media automation",
    description: "Automated multi-platform content generation with smart hashtag suggestions and performance analytics using GPT-4.",
    category: "AI",
    tech: ["Python", "OpenAI GPT-4", "FastAPI", "React", "TailwindCSS"],
    image: "https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=800&auto=format&fit=crop",
    link: "https://github.com/DYBInh2k5",
    color: "bauhaus-blue"
  },
  {
    id: "2",
    title: "SOCIAL GROWTH SUITE",
    tagline: "Comprehensive social automation",
    description: "Multi-account management system with smart auto-reply chatbots and growth analytics for automated social engagement.",
    category: "Web",
    tech: ["Node.js", "TypeScript", "Express", "Puppeteer", "PostgreSQL"],
    image: "https://images.unsplash.com/photo-1574169208507-84376144848b?q=80&w=800&auto=format&fit=crop",
    link: "https://github.com/DYBInh2k5",
    color: "bauhaus-red"
  },
  {
    id: "3",
    title: "E-COMMERCE ANALYTICS PRO",
    tagline: "Real-time business intelligence",
    description: "Real-time sales tracking and customer behavior analysis platform with revenue forecasting for online businesses.",
    category: "Web",
    tech: ["Next.js 14", "TypeScript", "PostgreSQL", "Redis", "AWS"],
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop",
    link: "https://github.com/DYBInh2k5",
    color: "bauhaus-yellow"
  },
  {
    id: "4",
    title: "AI VIDEO GENERATION STUDIO",
    tagline: "Automated cinema-quality video production",
    description: "A production-ready pipeline for generating short-form video content using Diffusion models and automated editing tools.",
    category: "AI",
    tech: ["Python", "Stable Diffusion", "FFmpeg", "React", "Node.js"],
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=800&auto=format&fit=crop",
    link: "https://github.com/DYBInh2k5",
    color: "bauhaus-blue"
  },
  {
    id: "5",
    title: "NEURAL NETWORK MONITOR",
    tagline: "Advanced infrastructure visualization",
    description: "Real-time monitoring and visualization of distributed neural networks, providing insights into computation costs and performance.",
    category: "Data",
    tech: ["Next.js", "D3.js", "WebSockets", "Python", "Kubernetes"],
    image: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?q=80&w=800&auto=format&fit=crop",
    link: "https://github.com/DYBInh2k5",
    color: "bauhaus-red"
  },
  {
    id: "6",
    title: "CYBER-PHYSICAL SECURITY INTERFACE",
    tagline: "Biometric & network threat detection",
    description: "An integrated security dashboard monitoring biometric data and network integrity, designed for high-security infrastructure environments.",
    category: "Security",
    tech: ["Go", "C++", "React", "Rust", "TensorFlow"],
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=800&auto=format&fit=crop",
    link: "https://github.com/DYBInh2k5",
    color: "bauhaus-yellow"
  }
];

export const EXPERIMENTS = [
  {
    id: "e1",
    title: "AI VIDEO SCRIPT STUDIO",
    description: "GPT-4 powered script generator for creators.",
    date: "ACTIVE"
  },
  {
    id: "e2",
    title: "AI MUSIC SERIES",
    description: "50+ AI-generated tracks in various genres.",
    date: "ONGOING"
  },
  {
    id: "e3",
    title: "NEURAL NODE 7X",
    description: "Experimental distributed network protocol.",
    date: "BETA"
  }
];

export interface ExperienceProject {
  id: string;
  name: string;
  role: string;
  period: string;
  status: "COMPLETED" | "IN PROGRESS" | "ARCHIVED" | "DEPLOYED";
  summary: string;
  deliverables: string[];
  techOrTools: string[];
  metrics: string;
  link?: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  employmentType: string;
  description: string;
  color: "bauhaus-red" | "bauhaus-blue" | "bauhaus-yellow";
  tags: string[];
  highlights: string[];
  projects: ExperienceProject[];
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "reputyze-asia",
    company: "Reputyze Asia",
    role: "PROJECT MANAGER INTERN",
    period: "14 AUG 2026 — PRESENT",
    location: "Ho Chi Minh City",
    employmentType: "Internship",
    description: "Practicing and applying project management methodologies, coordinating sprint schedules, aligning cross-functional tech & creative teams, and tracking delivery milestones for client solutions.",
    color: "bauhaus-yellow",
    tags: ["AGILE / SCRUM", "SPRINT PLANNING", "CROSS-FUNCTIONAL"],
    highlights: [
      "Coordinating sprint timelines and task dependencies across engineering, design, and content teams.",
      "Standardizing project briefs, milestone checkpoints, and client status reporting.",
      "Identifying delivery bottlenecks early and facilitating daily/weekly team standups."
    ],
    projects: [
      {
        id: "reputyze-p1",
        name: "Client Digital Campaign & Delivery Pipeline",
        role: "Assistant Project Manager",
        period: "AUG 2026 — PRESENT",
        status: "IN PROGRESS",
        summary: "Coordinating cross-functional delivery schedules between creative production and technical implementation teams for client reputation & digital campaigns.",
        deliverables: [
          "Sprint backlog structuring & milestone tracking board",
          "Weekly stakeholder alignment & risk-mitigation reports",
          "Standardized brief handoff template for creative & tech squads"
        ],
        techOrTools: ["Notion", "Google Workspace", "Jira / Trello", "Slack"],
        metrics: "Placeholder — ready to update with exact campaign metrics & client deliverables"
      },
      {
        id: "reputyze-p2",
        name: "Internal Workflow & AI Ops Optimization",
        role: "Process Coordinator",
        period: "AUG 2026 — PRESENT",
        status: "IN PROGRESS",
        summary: "Streamlining internal reporting and automated status notifications to reduce manual coordination overhead across active client accounts.",
        deliverables: [
          "Automated task status & deadline reminder workflows",
          "SOP documentation for sprint review & QA checklists"
        ],
        techOrTools: ["Google Sheets", "Automation Flows", "Documentation"],
        metrics: "Placeholder — ready to fill with concrete operational KPIs"
      }
    ]
  },
  {
    id: "ai-lab-tech-hub",
    company: "AI LAB / TECH HUB",
    role: "AI ENGINEER INTERN",
    period: "JAN 2026 — PRESENT",
    location: "Ho Chi Minh City",
    employmentType: "Internship",
    description: "Developing and optimizing large-scale AI models, focus on RAG pipelines and autonomous agent systems.",
    color: "bauhaus-blue",
    tags: ["RAG PIPELINES", "AI AGENTS", "LLM OPS"],
    highlights: [
      "Architecting retrieval-augmented generation (RAG) pipelines with vector indexing.",
      "Evaluating prompt latency, context window efficiency, and multi-agent tool calling."
    ],
    projects: [
      {
        id: "ailab-p1",
        name: "Enterprise Knowledge RAG Pipeline",
        role: "AI Engineer Intern",
        period: "JAN 2026 — PRESENT",
        status: "DEPLOYED",
        summary: "Built a document ingestion, chunking, and semantic retrieval pipeline to ground LLM responses in internal technical documentation.",
        deliverables: [
          "Document parsing & semantic chunking pipeline",
          "Vector search retrieval & citation verification layer",
          "Evaluation benchmark suite for answer accuracy"
        ],
        techOrTools: ["Python", "LangChain", "FastAPI", "Gemini / OpenAI API", "Vector DB"],
        metrics: "Placeholder — ready to fill with retrieval accuracy & latency stats"
      }
    ]
  },
  {
    id: "ong-ngam-media",
    company: "Cty CP Truyền Thông Ống Ngắm",
    role: "PRODUCTION ASSISTANT & AI AUTOMATION",
    period: "JUL 2025 — SEP 2025",
    location: "Ho Chi Minh City",
    employmentType: "Internship / Contract",
    description: "Video AI production, AI automation workflows for media content, and production technical assistance.",
    color: "bauhaus-red",
    tags: ["VIDEO AI", "MEDIA AUTOMATION", "PRODUCTION"],
    highlights: [
      "Integrating generative AI tools into pre-production storyboarding and post-production workflows.",
      "Supporting on-set technical setup, asset organization, and automated media rendering."
    ],
    projects: [
      {
        id: "ongngam-p1",
        name: "AI-Assisted Short-Form Video Production Flow",
        role: "Production Assistant & Automation",
        period: "JUL 2025 — SEP 2025",
        status: "COMPLETED",
        summary: "Designed automated scripting, voiceover sync, and AI visual asset generation pipelines to accelerate social media video turnaround.",
        deliverables: [
          "Automated script-to-storyboard generation workflow",
          "AI voice & subtitle timing pipeline",
          "Media asset archive & production checklist"
        ],
        techOrTools: ["Diffusion Models", "FFmpeg", "Make / Zapier", "Premiere / CapCut"],
        metrics: "Placeholder — ready to fill with exact video output & turnaround gains"
      }
    ]
  },
  {
    id: "data-insights-agency",
    company: "Data & Insights Agency",
    role: "DATA ANALYST INTERN",
    period: "MAR 2025 — MAY 2025",
    location: "Ho Chi Minh City",
    employmentType: "Part-time Internship",
    description: "Part-time exposure to data modeling, visualization, and business intelligence reporting.",
    color: "bauhaus-yellow",
    tags: ["DATA MODELING", "BI REPORTING", "VISUALIZATION"],
    highlights: [
      "Cleaning and transforming multi-source marketing and operational datasets.",
      "Building interactive KPI dashboards for weekly business reviews."
    ],
    projects: [
      {
        id: "data-p1",
        name: "Campaign Performance BI Dashboard",
        role: "Data Analyst Intern",
        period: "MAR 2025 — MAY 2025",
        status: "COMPLETED",
        summary: "Consolidated raw engagement and conversion spreadsheets into structured analytical views and visual dashboards.",
        deliverables: [
          "Automated ETL spreadsheet cleanup templates",
          "Interactive funnel & cohort visualization report"
        ],
        techOrTools: ["SQL", "Python", "Google Sheets", "Looker / PowerBI"],
        metrics: "Placeholder — ready to fill with dataset scale & reporting impact"
      }
    ]
  },
  {
    id: "mobile-dev-studio",
    company: "Mobile Dev Studio",
    role: "FLUTTER DEVELOPER INTERN",
    period: "JAN 2025 — FEB 2025",
    location: "Ho Chi Minh City",
    employmentType: "Internship",
    description: "Building cross-platform mobile applications using Flutter and Dart, focusing on UI/UX and API integration.",
    color: "bauhaus-blue",
    tags: ["FLUTTER", "DART", "MOBILE UI/UX"],
    highlights: [
      "Translating Figma component specs into responsive cross-platform Flutter widgets.",
      "Connecting mobile client screens to RESTful backend APIs with clean state handling."
    ],
    projects: [
      {
        id: "mobile-p1",
        name: "Cross-Platform Client Mobile App Module",
        role: "Flutter Developer Intern",
        period: "JAN 2025 — FEB 2025",
        status: "COMPLETED",
        summary: "Implemented core onboarding, profile, and feed modules with smooth animations and REST API state synchronization.",
        deliverables: [
          "Reusable UI component kit in Dart/Flutter",
          "REST API integration with token refresh & error states"
        ],
        techOrTools: ["Flutter", "Dart", "REST APIs", "Figma", "Git"],
        metrics: "Placeholder — ready to fill with app screens/features shipped"
      }
    ]
  },
  {
    id: "ai-web-startup",
    company: "AI/Web Startup",
    role: "FRONTEND DEVELOPER INTERN",
    period: "MAR 2024 — AUG 2024",
    location: "Ho Chi Minh City",
    employmentType: "Internship",
    description: "Developing modern web interfaces for AI-integrated platforms using React, Tailwind, and Framer Motion.",
    color: "bauhaus-red",
    tags: ["REACT", "TAILWIND", "AI INTERFACES"],
    highlights: [
      "Building responsive web dashboards and streaming AI chat/generation interfaces.",
      "Optimizing component reusability and front-end rendering performance."
    ],
    projects: [
      {
        id: "webstartup-p1",
        name: "AI Workspace Web Interface",
        role: "Frontend Developer Intern",
        period: "MAR 2024 — AUG 2024",
        status: "DEPLOYED",
        summary: "Crafted interactive prompt workspaces, real-time streaming result panels, and responsive landing pages.",
        deliverables: [
          "Modular React + TypeScript UI library",
          "Streaming AI output view with interactive controls"
        ],
        techOrTools: ["React", "TypeScript", "TailwindCSS", "Framer Motion"],
        metrics: "Placeholder — ready to fill with frontend performance & user metrics"
      }
    ]
  },
  {
    id: "marketing-agency",
    company: "Marketing Agency",
    role: "FREELANCE AI CONTENT CREATOR",
    period: "2024 — 2025",
    location: "Remote / HCMC",
    employmentType: "Freelance",
    description: "Building automated content channels for TikTok, YouTube, FB, and IG using advanced AI tools.",
    color: "bauhaus-yellow",
    tags: ["CONTENT ENGINE", "MULTI-PLATFORM", "GEN-AI"],
    highlights: [
      "Operating multi-channel short-form video pipelines across TikTok, Reels, and Shorts.",
      "Leveraging AI copywriting, voice synthesis, and visual generation for rapid content testing."
    ],
    projects: [
      {
        id: "mkt-p1",
        name: "Multi-Channel Automated Content Network",
        role: "AI Content Creator",
        period: "2024 — 2025",
        status: "COMPLETED",
        summary: "Produced and scaled themed content channels (Tech, Food, Lifestyle) combining trend research with AI production pipelines.",
        deliverables: [
          "Content calendar & viral hook templates",
          "AI-powered video editing & distribution system"
        ],
        techOrTools: ["ChatGPT / Gemini", "CapCut", "TikTok Studio", "Canva / Figma"],
        metrics: "Placeholder — ready to fill with views, follower growth, or channel names"
      }
    ]
  },
  {
    id: "outsourcing-company",
    company: "Outsourcing Company",
    role: "IT SUPPORT INTERN",
    period: "OCT 2023 — DEC 2023",
    location: "Ho Chi Minh City",
    employmentType: "Internship",
    description: "Infrastructure support and technical troubleshooting for a company with 50-100 personnel.",
    color: "bauhaus-blue",
    tags: ["IT INFRASTRUCTURE", "HELPDESK", "NETWORKING"],
    highlights: [
      "Provisioning workstations, OS images, and internal access accounts for 50–100 staff.",
      "Resolving hardware, local network, and software tooling incidents."
    ],
    projects: [
      {
        id: "itsupport-p1",
        name: "Workstation Onboarding & Office Network Maintenance",
        role: "IT Support Intern",
        period: "OCT 2023 — DEC 2023",
        status: "COMPLETED",
        summary: "Supported daily technical operations, device inventory tracking, and onboarding setups for engineering & office personnel.",
        deliverables: [
          "Standardized workstation setup checklist",
          "Hardware & peripheral asset inventory log"
        ],
        techOrTools: ["Windows / macOS", "LAN / Wi-Fi Diagnostics", "IT Ticketing"],
        metrics: "Supported 50–100 internal staff workstations & network uptime"
      }
    ]
  },
  {
    id: "self-employed",
    company: "Self-Employed",
    role: "FREELANCE DEVELOPER",
    period: "2023 — PRESENT",
    location: "Ho Chi Minh City / Remote",
    employmentType: "Freelance",
    description: "Developing custom Web/App/Automation solutions and specialized AI Chatbots for diverse clients.",
    color: "bauhaus-red",
    tags: ["FULL-STACK", "AI CHATBOTS", "AUTOMATION"],
    highlights: [
      "Delivering end-to-end web apps, landing pages, and custom AI chatbot integrations for SMEs & creators.",
      "Automating repetitive business workflows via Google Workspace, webhooks, and APIs."
    ],
    projects: [
      {
        id: "freelance-p1",
        name: "Custom Client Websites & AI Chatbot Integrations",
        role: "Lead Freelance Developer",
        period: "2023 — PRESENT",
        status: "DEPLOYED",
        summary: "End-to-end scoping, UI/UX design, full-stack development, and deployment of tailored web tools and conversational AI bots.",
        deliverables: [
          "Custom responsive React/Next.js web applications",
          "Domain-specific AI chatbots & automated lead capture flows"
        ],
        techOrTools: ["React", "Node.js", "Firebase", "Gemini / OpenAI", "TailwindCSS"],
        metrics: "Placeholder — ready to fill with specific client projects & links"
      }
    ]
  }
];

export const SKILLS = {
  tech: ["JavaScript", "TypeScript", "Python", "Java", "C++", "Go", "React", "Next.js", "Node.js", "Spring Boot", "FastAPI", "Git", "Docker", "Kubernetes", "AWS", "Azure", "GCP"],
  ai: ["Gemini Pro/Flash", "OpenAI GPT-4o", "Claude 3.5 Sonnet", "Full AI Tool Integration (Cursor/Copilot/v0)", "AI Workflow Automation (Make/Zapier/Flows)", "TensorFlow", "PyTorch", "LangChain & RAG", "Prompt Engineering Mastery", "AI Agents & Orchestration"],
  creative: ["Content Creation", "Video Production", "Music Production", "FL Studio", "Ableton Live", "Figma", "Digital Marketing", "Personal Branding", "Public Speaking", "SEO/SEM"]
};

export const PERSONAL_INFO = {
  fullName: "Võ Duy Bình",
  nickname: "coDY",
  birthday: "July 02, 2005",
  location: "KDC Ven Sông, Tân Hưng, Quận 7, TP. Hồ Chí Minh",
  education: "Software Technology, Hoa Sen University",
  languages: ["Vietnamese (Native)", "English (IELTS 6.0 / TOEIC 650)", "Chinese (HSK 3)", "Japanese (JLPT N5)", "Korean (TOPIK 1)"],
  email: "binh.vd01500@sinhvien.hoasen.edu.vn",
  phone: "0981316779",
  zalo: "0981316779",
  profileImage: "/profile_cody.jpg",
  socials: {
    github: "https://github.com/DYBInh2k5",
    linkedin: "https://www.linkedin.com/in/b%C3%ACnh-v%C3%B5-duy-5a9891308/",
    facebook: "https://www.facebook.com/binhdzkosai18cm",
    instagram: "https://www.instagram.com/codydyllian/",
    threads: "https://www.threads.com/@codydyllian",
    beacons: "https://beacons.ai/codybih",
    tiktok_food: "https://www.tiktok.com/@ssbiiiiiiiii",
    tiktok_tech: "https://www.tiktok.com/@dynamic2705",
    tiktok_fashion: "https://www.tiktok.com/@whyssb0",
    youtube: "https://www.youtube.com/@duybinh4741"
  }
};

export interface BlogPostItem {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  category: string;
  tags: string[];
  image: string;
  author: string;
  readTime: string;
  color: "bauhaus-red" | "bauhaus-blue" | "bauhaus-yellow";
  published?: boolean;
}

export const DEFAULT_BLOG_POSTS: BlogPostItem[] = [
  {
    id: "neural-infrastructure-bauhaus",
    title: "BAUHAUS IN NEURAL INFRASTRUCTURE: FORM FOLLOWS FUNCTION IN AI SYSTEMS",
    excerpt: "How the 1919 Bauhaus school principles of functional rigor, geometric purity, and minimalism inform modern multi-agent systems and real-time inference pipelines.",
    category: "AI Architecture",
    date: "2026-08-20",
    tags: ["Bauhaus", "AI Architecture", "Systems", "Design"],
    image: "https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=1200&auto=format&fit=crop",
    author: "Võ Duy Bình (coDY)",
    readTime: "5 min read",
    color: "bauhaus-blue",
    published: true,
    content: `# Bauhaus in Neural Infrastructure: Form Follows Function in AI Systems

In 1919, Walter Gropius founded the Staatliches Bauhaus in Weimar with a manifesto declaring that design must strip away ornamental excess in favor of structural truth. More than a century later, modern software architecture—particularly distributed neural computing and multi-agent AI ecosystems—faces an analogous crisis of decoration.

We are suffocating in convoluted agent graphs, redundant orchestration layers, and unmaintainable prompt wrappers. The antidote is brutalist discipline.

---

## 1. The Principle of Reduction

Every component in a software system must exist because its absence would collapse the pipeline:

- **Zero-Pill Discipline**: Stop wrapping fundamental data queries in ten layers of abstraction.
- **Direct Input/Output Channels**: Route prompt transformations directly through typed schemas with compile-time guarantees.
- **Visual & Structural Honesty**: Expose state changes visibly instead of masking latency with deceptive animations.

\`\`\`ts
// Bauhaus Functional Agent Interface
export interface ProtocolNode<TInput, TOutput> {
  readonly id: string;
  readonly protocolVersion: string;
  execute(input: TInput): Promise<TOutput>;
  validate(data: unknown): data is TOutput;
}
\`\`\`

---

## 2. Rigid Grid as Cognitive Anchor

When designing operational consoles for complex AI models (such as LLM evaluation suites or multi-modal diffusion pipelines), the user's cognitive load must be dedicated to analyzing model drift and latency, not deciphering fluid layout shifts.

By locking the interface to rigid geometric cells (bordered in sharp black with primary accents of red, blue, and yellow), the engineer instinctively knows where the control plane ends and telemetry begins.

---

## 3. Forward Protocol

As we push deeper into autonomous agent swarms and edge-computing models, remember Gropius's foundational tenet:

> *"The mind is like an umbrella - it functions best when open to structural simplicity."*

Initialize the system. Maintain the structure. Keep the grid unbreakable.`
  },
  {
    id: "reputyze-pm-agile-ai",
    title: "AGILE AI PROJECT MANAGEMENT AT REPUTYZE ASIA: ORCHESTRATING TECH & CREATIVE",
    excerpt: "Reflections from stepping into the Project Manager role at Reputyze Asia: bridging the gap between algorithmic automation, sprint velocity, and creative deliverables.",
    category: "Project Management",
    date: "2026-08-16",
    tags: ["Project Management", "Reputyze Asia", "Agile", "Workflows"],
    image: "https://images.unsplash.com/photo-1574169208507-84376144848b?q=80&w=1200&auto=format&fit=crop",
    author: "Võ Duy Bình (coDY)",
    readTime: "6 min read",
    color: "bauhaus-yellow",
    published: true,
    content: `# Agile AI Project Management at Reputyze Asia: Orchestrating Tech & Creative

Beginning on August 14, 2026, I stepped into the role of Project Manager Intern at Reputyze Asia. Managing digital projects where high-speed creative production intersects with bleeding-edge AI models introduces unique coordination challenges that traditional scrum frameworks struggle to address.

Here are the key protocols and takeaways established over my tenure.

---

## 1. The Dual-Track Velocity Matrix

Traditional development sprints measure story points based on code completion. In an agency delivering automated media campaigns and intelligent tooling, our deliverable cadence has two speeds:

1. **Deterministic Track**: Backend APIs, database integrations, and automated pipelines with clear unit test acceptance criteria.
2. **Generative Track**: Visual assets, prompt iterations, and model fine-tuning where outputs are stochastic and require aesthetic evaluation.

To prevent generative review bottlenecks from halting developer velocity, we decouple model experimentation sprints from client-facing production releases.

---

## 2. Eliminating Communication Noise

In cross-functional environments spanning marketers, video editors, and engineers, terminology misalignment causes 80% of delays.

- **Unified Brief Standard**: Every client request is converted into an explicit JSON-like specification (Input assets, Target model, Output parameters, SLA deadline).
- **Automated Milestone Verification**: We deploy Google Sheets webhooks and Slack notifications that flag blockers automatically without requiring synchronous status meetings.

---

## 3. Continuous Delivery & Empathy

A project manager is not a task assigner—they are the shock absorber between high-pressure deadlines and engineering craft. Maintaining clear priorities and removing structural friction allows the team to focus on building truly impactful digital experiences.`
  },
  {
    id: "diffusion-models-video-pipeline",
    title: "AUTOMATING END-TO-END VIDEO SYNTHESIS: DIFFUSION MODELS & TIMELINE AUTOMATION",
    excerpt: "A breakdown of building automated cinema-grade video generation pipelines combining Stable Diffusion, FFmpeg programmatic stitching, and prompt engineering.",
    category: "Media Automation",
    date: "2026-07-28",
    tags: ["GenAI", "Video Automation", "Diffusion", "Media"],
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1200&auto=format&fit=crop",
    author: "Võ Duy Bình (coDY)",
    readTime: "7 min read",
    color: "bauhaus-red",
    published: true,
    content: `# Automating End-to-End Video Synthesis: Diffusion Models & Timeline Automation

During my work with media studios and automated content channels, producing dozens of high-retention short videos daily by hand quickly proved impossible. Scaling required a programmatic pipeline from script to final rendered MP4.

This article outlines the architecture of our automated video generation studio.

---

## Architecture Blueprint

The pipeline executes in four consecutive stages:

1. **Script & Beat Generation**: GPT-4 formats text into timestamped storyboard chunks with explicit visual scene prompts and voiceover pacing.
2. **Frame Synthesis**: High-throughput inference workers generate 9:16 keyframes using SDXL with ControlNet to maintain character consistency.
3. **Voice & Subtitle Synthesis**: Text-to-speech engine generates synchronized audio and generates word-level SRT timestamps.
4. **FFmpeg Assembly**: A Node.js worker pulls frames, applies pan/zoom transitions (Ken Burns effect), overlays dynamic styled captions, and muxes background audio.

\`\`\`bash
# FFmpeg headless pan & audio muxing snippet
ffmpeg -loop 1 -i scene_%03d.png -i voiceover.wav \\
  -vf "zoompan=z='min(zoom+0.0015,1.2)':d=125:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)',format=yuv420p" \\
  -c:v libx264 -t 5 -pix_fmt yuv420p -shortest render_segment.mp4
\`\`\`

---

## Key Technical Hurdles

- **Character Drift**: Solved by embedding reference character face vectors and LoRA weights into the pipeline.
- **Audio Clashing**: Normalizing speech levels to -14 LUFS with dynamic ducking on the musical bed.

The result is a zero-touch pipeline that cuts production cost by 90% while preserving high visual impact.`
  },
  {
    id: "zero-trust-firebase-workspace-integration",
    title: "FULL-STACK WORKSPACE PROTOCOLS: CONNECTING GOOGLE SHEETS & GMAIL API TO CLOUD INFRASTRUCTURE",
    excerpt: "Architecting zero-trust client-side OAuth 2.0 with Firebase Firestore rules to seamlessly manage enterprise spreadsheets and automated email dispatch.",
    category: "Cloud & APIs",
    date: "2026-07-10",
    tags: ["Firebase", "Google Workspace", "OAuth", "Cloud"],
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop",
    author: "Võ Duy Bình (coDY)",
    readTime: "4 min read",
    color: "bauhaus-blue",
    published: true,
    content: `# Full-Stack Workspace Protocols: Connecting Google Sheets & Gmail API to Cloud Infrastructure

Building modern web applications that integrate directly with enterprise productivity ecosystems requires clean separation of concerns:

- Secure token acquisition without leaking client secrets.
- Firestore security rules strictly validating incoming schema shapes.
- Direct Google REST API interactions directly in the user context.

---

## Client-Side OAuth Token Dispatch

By leveraging Google Identity Services (GIS) with token client authorization, the user grants scoped permissions without requiring roundtrips through high-risk third-party auth proxies.

\`\`\`ts
// Token client setup for Google Sheets & Gmail APIs
const client = window.google.accounts.oauth2.initTokenClient({
  client_id: CLIENT_ID,
  scope: [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/gmail.send'
  ].join(' '),
  callback: (response) => {
    if (response.access_token) {
      sessionStorage.setItem('workspace_token', response.access_token);
    }
  }
});
\`\`\`

---

## Hardening Firestore Rules

Coupled with granular Firestore security rules, only verified admins and authenticated owners can mutate production blueprints, ensuring zero unauthorized writes while maintaining full public transparency for portfolios and technical research logs.`
  }
];
