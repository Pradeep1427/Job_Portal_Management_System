import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const port = process.env.PORT || 5000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.join(__dirname, "..", "dist");

app.use(express.json());

let jobs = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "GreenByte Labs",
    category: "Engineering",
    location: "Bengaluru",
    salary: "Rs. 8.5 LPA",
    experience: "0-2 years",
    type: "Full Time",
    openings: 4,
    skills: ["React", "JavaScript", "CSS", "REST API"],
    description:
      "Build modern student-facing dashboards, reusable UI systems, and interactive analytics modules for hiring teams.",
  },
  {
    id: 2,
    title: "Spring Boot Backend Engineer",
    company: "HireMint Systems",
    category: "Engineering",
    location: "Hyderabad",
    salary: "Rs. 10 LPA",
    experience: "1-3 years",
    type: "Hybrid",
    openings: 3,
    skills: ["Java", "Spring Boot", "JPA", "MySQL"],
    description:
      "Create secure APIs, optimize application workflows, and manage robust business logic for job and application lifecycles.",
  },
  {
    id: 3,
    title: "UI/UX Designer",
    company: "Leafline Studio",
    category: "Design",
    location: "Remote",
    salary: "Rs. 7.2 LPA",
    experience: "0-2 years",
    type: "Remote",
    openings: 2,
    skills: ["Figma", "Wireframing", "Design Systems", "Research"],
    description:
      "Design delightful candidate journeys, employer dashboards, and responsive interaction patterns across the portal.",
  },
  {
    id: 4,
    title: "Data Analyst Intern",
    company: "CareerMesh",
    category: "Data",
    location: "Chennai",
    salary: "Rs. 25k / month",
    experience: "Fresher",
    type: "Internship",
    openings: 5,
    skills: ["SQL", "Excel", "Power BI", "Python"],
    description:
      "Track application funnels, shortlist conversion, and talent insights through clean reporting and dashboard views.",
  },
];

let applications = [
  {
    id: 101,
    jobId: 2,
    jobTitle: "Spring Boot Backend Engineer",
    company: "HireMint Systems",
    candidateName: "Priya Menon",
    email: "priya@example.com",
    skill: "Spring Boot",
    experience: 2,
    resume: "priya-backend-resume.pdf",
    status: "Shortlisted",
  },
  {
    id: 102,
    jobId: 1,
    jobTitle: "Frontend Developer",
    company: "GreenByte Labs",
    candidateName: "Aman Verma",
    email: "aman@example.com",
    skill: "React",
    experience: 1,
    resume: "aman-ui-resume.pdf",
    status: "Applied",
  },
  {
    id: 103,
    jobId: 4,
    jobTitle: "Data Analyst Intern",
    company: "CareerMesh",
    candidateName: "Neha R",
    email: "neha@example.com",
    skill: "SQL",
    experience: 0,
    resume: "neha-data-resume.pdf",
    status: "Rejected",
  },
];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function buildFilters() {
  return {
    categories: [...new Set(jobs.map((job) => job.category))],
    locations: [...new Set(jobs.map((job) => job.location))],
    experience: [...new Set(jobs.map((job) => job.experience))],
  };
}

function buildStats() {
  const shortlistedCount = applications.filter(
    (application) => application.status === "Shortlisted"
  ).length;

  return [
    {
      label: "Active Jobs",
      value: jobs.length,
      caption: "Employer openings live right now",
    },
    {
      label: "Applications",
      value: applications.length,
      caption: "Student profiles received",
    },
    {
      label: "Shortlisted",
      value: shortlistedCount,
      caption: "Candidates moved to next round",
    },
    {
      label: "Hiring Reach",
      value: `${buildFilters().locations.length} cities`,
      caption: "Location coverage across roles",
    },
  ];
}

function buildPortalPayload() {
  return {
    jobs,
    applications,
    filters: buildFilters(),
    stats: buildStats(),
  };
}

function validateApplication(payload) {
  if (!payload.name?.trim()) {
    return "Candidate name is required.";
  }

  if (!payload.email?.trim() || !emailPattern.test(payload.email.trim())) {
    return "A valid email is required.";
  }

  if (!payload.skill?.trim()) {
    return "Primary skill is required.";
  }

  if (!payload.resume?.trim()) {
    return "Resume reference is required.";
  }

  if (!Number.isFinite(payload.experience) || payload.experience < 0) {
    return "Experience must be zero or more.";
  }

  const job = jobs.find((item) => item.id === Number(payload.jobId));
  if (!job) {
    return "Selected job was not found.";
  }

  return "";
}

function validateJob(payload) {
  const requiredFields = [
    "title",
    "company",
    "category",
    "location",
    "salary",
    "experience",
    "type",
    "description",
  ];

  const missingField = requiredFields.find((field) => !payload[field]?.trim());

  if (missingField) {
    return `${missingField[0].toUpperCase()}${missingField.slice(1)} is required.`;
  }

  return "";
}

app.get("/api/portal-data", (_request, response) => {
  response.json(buildPortalPayload());
});

app.post("/api/applications", (request, response) => {
  const message = validateApplication(request.body);

  if (message) {
    return response.status(400).json({ message });
  }

  const job = jobs.find((item) => item.id === Number(request.body.jobId));
  const application = {
    id: Date.now(),
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    candidateName: request.body.name.trim(),
    email: request.body.email.trim(),
    skill: request.body.skill.trim(),
    experience: Number(request.body.experience),
    resume: request.body.resume.trim(),
    status: "Applied",
  };

  applications = [application, ...applications];

  return response.status(201).json(buildPortalPayload());
});

app.patch("/api/applications/:id/status", (request, response) => {
  const nextStatus = request.body.status;

  if (!["Applied", "Shortlisted", "Rejected"].includes(nextStatus)) {
    return response.status(400).json({ message: "Invalid status value." });
  }

  const targetId = Number(request.params.id);
  const currentApplication = applications.find((item) => item.id === targetId);

  if (!currentApplication) {
    return response.status(404).json({ message: "Application not found." });
  }

  applications = applications.map((item) =>
    item.id === targetId ? { ...item, status: nextStatus } : item
  );

  return response.json(buildPortalPayload());
});

app.post("/api/jobs", (request, response) => {
  const message = validateJob(request.body);

  if (message) {
    return response.status(400).json({ message });
  }

  const newJob = {
    id: Date.now(),
    title: request.body.title.trim(),
    company: request.body.company.trim(),
    category: request.body.category.trim(),
    location: request.body.location.trim(),
    salary: request.body.salary.trim(),
    experience: request.body.experience.trim(),
    type: request.body.type.trim(),
    openings: 3,
    skills: request.body.description
      .split(/[,.]/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 4),
    description: request.body.description.trim(),
  };

  jobs = [newJob, ...jobs];

  return response.status(201).json(buildPortalPayload());
});

app.delete("/api/jobs/:id", (request, response) => {
  const targetId = Number(request.params.id);
  const existingJob = jobs.find((job) => job.id === targetId);

  if (!existingJob) {
    return response.status(404).json({ message: "Job not found." });
  }

  jobs = jobs.filter((job) => job.id !== targetId);
  applications = applications.filter((application) => application.jobId !== targetId);

  return response.json(buildPortalPayload());
});

app.use(express.static(distPath));

app.get("*", (_request, response) => {
  response.sendFile(path.join(distPath, "index.html"));
});

app.listen(port, () => {
  console.log(`Job portal app running at http://localhost:${port}`);
});
