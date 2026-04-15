import { useEffect, useMemo, useState } from "react";

const emptyApplicationForm = {
  name: "",
  email: "",
  skill: "",
  resume: "",
  experience: "",
};

const emptyJobForm = {
  title: "",
  company: "",
  category: "Engineering",
  location: "",
  salary: "",
  experience: "",
  type: "Full Time",
  description: "",
};

function App() {
  const [portalData, setPortalData] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    category: "All",
    location: "All",
    experience: "All",
  });
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [applicationForm, setApplicationForm] = useState(emptyApplicationForm);
  const [jobForm, setJobForm] = useState(emptyJobForm);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusTone, setStatusTone] = useState("muted");
  const [isLoading, setIsLoading] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [isPosting, setIsPosting] = useState(false);

  const loadPortal = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/portal-data");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load job portal data.");
      }

      setPortalData(data);
      setSelectedJobId((current) => current ?? data.jobs[0]?.id ?? null);
    } catch (error) {
      setStatusMessage(error.message || "Server connection failed.");
      setStatusTone("error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPortal();
  }, []);

  const jobs = portalData?.jobs ?? [];
  const applications = portalData?.applications ?? [];
  const categories = ["All", ...(portalData?.filters?.categories ?? [])];
  const locations = ["All", ...(portalData?.filters?.locations ?? [])];
  const experienceBands = ["All", ...(portalData?.filters?.experience ?? [])];

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const searchValue = filters.search.trim().toLowerCase();
      const searchableText = `${job.title} ${job.company} ${job.skills.join(" ")} ${job.description}`.toLowerCase();

      const matchesSearch = !searchValue || searchableText.includes(searchValue);
      const matchesCategory =
        filters.category === "All" || job.category === filters.category;
      const matchesLocation =
        filters.location === "All" || job.location === filters.location;
      const matchesExperience =
        filters.experience === "All" || job.experience === filters.experience;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesLocation &&
        matchesExperience
      );
    });
  }, [filters, jobs]);

  const selectedJob =
    filteredJobs.find((job) => job.id === selectedJobId) ??
    filteredJobs[0] ??
    jobs[0] ??
    null;

  useEffect(() => {
    if (!selectedJob && jobs.length > 0) {
      setSelectedJobId(jobs[0].id);
    }
  }, [jobs, selectedJob]);

  const updateStatus = (message, tone = "success") => {
    setStatusMessage(message);
    setStatusTone(tone);
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const handleApplicationChange = (event) => {
    const { name, value } = event.target;
    setApplicationForm((current) => ({ ...current, [name]: value }));
  };

  const handleJobFormChange = (event) => {
    const { name, value } = event.target;
    setJobForm((current) => ({ ...current, [name]: value }));
  };

  const submitApplication = async (event) => {
    event.preventDefault();

    if (!selectedJob) {
      updateStatus("Select a job before applying.", "error");
      return;
    }

    try {
      setIsApplying(true);
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...applicationForm,
          experience: Number(applicationForm.experience),
          jobId: selectedJob.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Application could not be submitted.");
      }

      setPortalData(data);
      setApplicationForm(emptyApplicationForm);
      updateStatus("Application submitted. Your status tracker is now updated.");
    } catch (error) {
      updateStatus(error.message || "Application request failed.", "error");
    } finally {
      setIsApplying(false);
    }
  };

  const submitJob = async (event) => {
    event.preventDefault();

    try {
      setIsPosting(true);
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(jobForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Job could not be posted.");
      }

      setPortalData(data);
      setSelectedJobId(data.jobs[0]?.id ?? selectedJobId);
      setJobForm(emptyJobForm);
      updateStatus("Employer panel updated with a brand-new vacancy.");
    } catch (error) {
      updateStatus(error.message || "Posting the job failed.", "error");
    } finally {
      setIsPosting(false);
    }
  };

  const updateApplicationStatus = async (applicationId, nextStatus) => {
    try {
      const response = await fetch(`/api/applications/${applicationId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update the application.");
      }

      setPortalData(data);
      updateStatus(`Application marked as ${nextStatus}.`);
    } catch (error) {
      updateStatus(error.message || "Status update failed.", "error");
    }
  };

  const removeJob = async (jobId) => {
    try {
      const response = await fetch(`/api/jobs/${jobId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete the job.");
      }

      setPortalData(data);
      setSelectedJobId(data.jobs[0]?.id ?? null);
      updateStatus("Job deleted and employer listings refreshed.");
    } catch (error) {
      updateStatus(error.message || "Deleting the job failed.", "error");
    }
  };

  if (isLoading && !portalData) {
    return (
      <div className="app-shell loading-screen">
        <div className="orb orb-left" aria-hidden="true" />
        <div className="orb orb-right" aria-hidden="true" />
        <div className="loading-card">
          <p className="eyebrow">TalentSphere Portal</p>
          <h1>Building your hiring dashboard...</h1>
          <p>Loading jobs, applications, employer analytics, and live status tracking.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="mesh-layer" aria-hidden="true" />
      <div className="orb orb-left" aria-hidden="true" />
      <div className="orb orb-right" aria-hidden="true" />
      <div className="scanline" aria-hidden="true" />

      <main className="page">
        <section className="hero glass-panel">
          <div className="hero-copy">
            <p className="eyebrow">GreenWave Careers</p>
            <h1>Launch careers. Shortlist smarter. Make your job portal feel premium.</h1>
            <p className="lead">
              A full-stack job portal dashboard for students and employers with live API data,
              role-inspired sections, animated hiring visuals, and a bold green interface.
            </p>

            <div className="pill-row">
              <span>Smart Search</span>
              <span>Resume Ready</span>
              <span>Employer Console</span>
              <span>Application Tracker</span>
            </div>
          </div>

          <div className="hero-stats">
            {(portalData?.stats ?? []).map((stat) => (
              <article className="stat-card" key={stat.label}>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
                <small>{stat.caption}</small>
              </article>
            ))}
          </div>
        </section>

        {statusMessage ? (
          <section className={`status-banner ${statusTone}`}>
            <strong>{statusTone === "error" ? "Action needed:" : "Portal update:"}</strong>
            <span>{statusMessage}</span>
          </section>
        ) : null}

        <section className="dashboard-grid">
          <div className="left-stack">
            <section className="glass-panel section-card">
              <div className="section-heading">
                <div>
                  <p className="section-tag">Student Search</p>
                  <h2>Find the right job faster</h2>
                </div>
                <p>
                  Filter by category, location, and experience while keeping the interface clean
                  and responsive.
                </p>
              </div>

              <div className="filter-grid">
                <label>
                  Search
                  <input
                    name="search"
                    value={filters.search}
                    onChange={handleFilterChange}
                    placeholder="React, Java, UI/UX, analytics..."
                  />
                </label>

                <label>
                  Category
                  <select name="category" value={filters.category} onChange={handleFilterChange}>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Location
                  <select name="location" value={filters.location} onChange={handleFilterChange}>
                    {locations.map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Experience
                  <select
                    name="experience"
                    value={filters.experience}
                    onChange={handleFilterChange}
                  >
                    {experienceBands.map((experience) => (
                      <option key={experience} value={experience}>
                        {experience}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="job-list">
                {filteredJobs.map((job) => (
                  <article
                    key={job.id}
                    className={`job-card ${selectedJob?.id === job.id ? "active" : ""}`}
                    onClick={() => setSelectedJobId(job.id)}
                  >
                    <div className="job-card-top">
                      <div>
                        <h3>{job.title}</h3>
                        <p>{job.company}</p>
                      </div>
                      <span className="salary-badge">{job.salary}</span>
                    </div>

                    <div className="meta-row">
                      <span>{job.category}</span>
                      <span>{job.location}</span>
                      <span>{job.experience}</span>
                      <span>{job.type}</span>
                    </div>

                    <div className="skill-row">
                      {job.skills.map((skill) => (
                        <span key={skill}>{skill}</span>
                      ))}
                    </div>
                  </article>
                ))}

                {filteredJobs.length === 0 ? (
                  <div className="empty-card">
                    <h3>No jobs match these filters</h3>
                    <p>Try a broader search or switch back to All categories and locations.</p>
                  </div>
                ) : null}
              </div>
            </section>

            <section className="glass-panel section-card spotlight">
              <div className="section-heading">
                <div>
                  <p className="section-tag">Job Spotlight</p>
                  <h2>{selectedJob?.title ?? "Choose a role"}</h2>
                </div>
                <p>{selectedJob?.company ?? "No company selected yet."}</p>
              </div>

              {selectedJob ? (
                <div className="spotlight-grid">
                  <div className="spotlight-copy">
                    <p>{selectedJob.description}</p>
                    <div className="detail-chips">
                      <span>{selectedJob.location}</span>
                      <span>{selectedJob.type}</span>
                      <span>{selectedJob.experience}</span>
                      <span>{selectedJob.openings} openings</span>
                    </div>
                  </div>

                  <div className="highlight-box">
                    <span>Required Skills</span>
                    <strong>{selectedJob.skills.join(" . ")}</strong>
                    <small>{selectedJob.salary}</small>
                  </div>
                </div>
              ) : (
                <div className="empty-card">
                  <h3>No job selected</h3>
                  <p>Pick a card from the list to preview the full role details here.</p>
                </div>
              )}
            </section>
          </div>

          <div className="right-stack">
            <section className="glass-panel section-card">
              <div className="section-heading">
                <div>
                  <p className="section-tag">Apply Now</p>
                  <h2>Student application form</h2>
                </div>
                <p>Submit your profile, resume reference, and skills for the selected role.</p>
              </div>

              <form className="form-grid-block" onSubmit={submitApplication}>
                <label>
                  Full Name
                  <input
                    name="name"
                    value={applicationForm.name}
                    onChange={handleApplicationChange}
                    placeholder="Aarav Sharma"
                  />
                </label>

                <label>
                  Email
                  <input
                    type="email"
                    name="email"
                    value={applicationForm.email}
                    onChange={handleApplicationChange}
                    placeholder="student@mail.com"
                  />
                </label>

                <label>
                  Primary Skill
                  <input
                    name="skill"
                    value={applicationForm.skill}
                    onChange={handleApplicationChange}
                    placeholder="Spring Boot / React / SQL"
                  />
                </label>

                <label>
                  Experience (years)
                  <input
                    type="number"
                    min="0"
                    name="experience"
                    value={applicationForm.experience}
                    onChange={handleApplicationChange}
                    placeholder="1"
                  />
                </label>

                <label className="full-span">
                  Resume URL or file name
                  <input
                    name="resume"
                    value={applicationForm.resume}
                    onChange={handleApplicationChange}
                    placeholder="resume-aarav.pdf"
                  />
                </label>

                <button className="primary-button" type="submit" disabled={isApplying || !selectedJob}>
                  {isApplying ? "Submitting..." : `Apply for ${selectedJob?.title ?? "Selected Role"}`}
                </button>
              </form>
            </section>

            <section className="glass-panel section-card">
              <div className="section-heading">
                <div>
                  <p className="section-tag">Application Status</p>
                  <h2>Track student progress</h2>
                </div>
                <p>Shortlisted notifications and live application states are surfaced here.</p>
              </div>

              <div className="application-list">
                {applications.map((application) => (
                  <article className="application-card" key={application.id}>
                    <div>
                      <h3>{application.candidateName}</h3>
                      <p>
                        {application.jobTitle} . {application.company}
                      </p>
                    </div>
                    <span className={`status-chip ${application.status.toLowerCase()}`}>
                      {application.status}
                    </span>
                    <small>{application.resume}</small>
                    <div className="action-row">
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => updateApplicationStatus(application.id, "Shortlisted")}
                      >
                        Shortlist
                      </button>
                      <button
                        type="button"
                        className="ghost-button"
                        onClick={() => updateApplicationStatus(application.id, "Rejected")}
                      >
                        Reject
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="glass-panel section-card">
              <div className="section-heading">
                <div>
                  <p className="section-tag">Employer Panel</p>
                  <h2>Post a new opportunity</h2>
                </div>
                <p>Connected form for creating new vacancies directly in the backend.</p>
              </div>

              <form className="form-grid-block compact" onSubmit={submitJob}>
                <label>
                  Job Title
                  <input name="title" value={jobForm.title} onChange={handleJobFormChange} />
                </label>
                <label>
                  Company
                  <input name="company" value={jobForm.company} onChange={handleJobFormChange} />
                </label>
                <label>
                  Category
                  <select name="category" value={jobForm.category} onChange={handleJobFormChange}>
                    <option>Engineering</option>
                    <option>Design</option>
                    <option>Marketing</option>
                    <option>Data</option>
                    <option>Operations</option>
                  </select>
                </label>
                <label>
                  Location
                  <input name="location" value={jobForm.location} onChange={handleJobFormChange} />
                </label>
                <label>
                  Salary
                  <input name="salary" value={jobForm.salary} onChange={handleJobFormChange} />
                </label>
                <label>
                  Experience
                  <input
                    name="experience"
                    value={jobForm.experience}
                    onChange={handleJobFormChange}
                    placeholder="0-2 years"
                  />
                </label>
                <label>
                  Job Type
                  <select name="type" value={jobForm.type} onChange={handleJobFormChange}>
                    <option>Full Time</option>
                    <option>Internship</option>
                    <option>Remote</option>
                    <option>Hybrid</option>
                  </select>
                </label>
                <label className="full-span">
                  Description
                  <textarea
                    name="description"
                    value={jobForm.description}
                    onChange={handleJobFormChange}
                    rows="4"
                  />
                </label>
                <button className="primary-button" type="submit" disabled={isPosting}>
                  {isPosting ? "Publishing..." : "Post Job"}
                </button>
              </form>

              <div className="mini-job-admin">
                {jobs.slice(0, 4).map((job) => (
                  <div className="mini-job-row" key={job.id}>
                    <div>
                      <strong>{job.title}</strong>
                      <span>{job.company}</span>
                    </div>
                    <button className="ghost-button" type="button" onClick={() => removeJob(job.id)}>
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
