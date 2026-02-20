import type { PortfolioData } from "./types.js";

export const DATA: PortfolioData = {
    personal: {
        name: "Suraj",
        location: "New Delhi, India 110076",
        phone: "+91-8287562288",
        email: "suraj222615@gmail.com",
        linkedin: "linkedin.com/in/suraj-rajput-2005r",
        github: "github.com/suraj-o",
    },

    summary:
        "Full-Stack Software Engineer building scalable web applications with Node.js/TypeScript on AWS, with a backend-first focus on microservices. Designs clean APIs (REST/GraphQL) and event-driven architectures, and delivers polished frontend features with React/Next.js while maintaining strong engineering fundamentals (system design, reliability, CI/CD, and Docker-based deployments).",

    skills: {
        Languages: ["TypeScript", "JavaScript", "Go (Golang)", "SQL"],
        Backend: [
            "Node.js",
            "Express.js",
            "Bun",
            "PostgreSQL",
            "MongoDB",
            "Redis",
            "Kafka",
            "gRPC",
            "GraphQL",
            "WebSockets",
        ],
        Frontend: [
            "React.js",
            "Next.js",
            "Angular",
            "Redux",
            "Tailwind CSS",
            "TanStack Query",
            "WebRTC",
        ],
        DevOps: [
            "AWS",
            "Docker",
            "Kubernetes",
            "GitHub Actions",
            "Nginx",
            "CI/CD",
            "Grafana",
            "Python",
        ],
        AI: [
            "OpenAI API",
            "LangChain",
            "RAG",
            "Prompt Engineering",
            "Vector Database",
            "Hugging Face",
        ],
    },

    experience: [
        {
            company: "Primafelicitas",
            role: "Software Developer (Junior)",
            period: "Feb 2025 – Present",
            location: "Noida, Uttar Pradesh",
            highlights: [
                "Supply chain tracking with Node.js/Express; data consistency patterns for inventory updates.",
                "Refactored legacy microservices; rolling updates to minimize deployment downtime.",
                "AWS migration of 2 services; configured security groups and IAM roles for EC2 within a VPC.",
                "CI/CD pipeline via GitHub Actions; Docker layer caching reduced build time 15 min → 6 min.",
                "AI chat assistant with OpenAI API + Redis caching, reducing API calls by 30%.",
            ],
        },
        {
            company: "Grovyo Pvt Ltd",
            role: "Software Engineer Intern",
            period: "Oct 2024 – Dec 2024",
            location: "Noida, Uttar Pradesh",
            highlights: [
                "Built core Grovyo Marketplace features: RESTful APIs + React components.",
                "Optimized DB queries and added indexes, reducing p95 response time by 50%.",
                "Type-safe API contracts between backend services and React frontend.",
            ],
        },
    ],

    projects: [
        {
            name: "Distributed Deployment Engine",
            tech: [
                "NextJS",
                "NodeJS",
                "Kafka",
                "AWS",
                "Docker",
                "PostgreSQL",
                "ClickHouseDB",
            ],
            highlights: [
                "Cloud-native build platform on AWS ECS; container layer caching cut build times by 90%.",
                "Real-time log streaming with Kafka + ClickHouse — sub-50ms query latency for thousands of concurrent events.",
                "Full deployment lifecycle: Docker for isolated builds, PostgreSQL for state management.",
            ],
        },
        {
            name: "Video Transcoding Pipeline System",
            tech: ["Node.js", "AWS ECS", "FFmpeg", "SQS", "Docker"],
            highlights: [
                "Event-driven architecture (S3 → SQS → ECS) handles 100GB+ daily video traffic without degradation.",
                "Auto-scaling FFmpeg workers on Fargate; avg transcoding 2.5 min per HD file.",
                "Retry logic + DLQ guaranteeing zero data loss during high-volume processing.",
            ],
        },
    ],

    education: {
        degree: "Bachelor of Computer Applications (BCA)",
        institution: "Tilak Maharashtra Vidyapeeth",
        location: "Pune, India",
        period: "Jul 2022 – Aug 2025",
    },

    certifications: [
        "Senior Full-Stack & DevOps Cohort — 100xDevs (Harkirat Singh)",
        "DCC — Jetking Institute of Technology",
    ],
};
