import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getMyPortfolios } from "../services/api";

interface CvProject {
  title: string;
  description: string;
  githubUrl: string;
  liveUrl?: string;
  technologies?: string[];
  keyFeatures?: string[];
  featured?: boolean;
}

interface PortfolioItem {
  id?: string;
  _id?: string;
  slug?: string;
  title?: string;
  name?: string;
  headline?: string;
  bio?: string;
  githubUsername?: string;
  personalInfo?: {
    fullName?: string;
    headline?: string;
    bio?: string;
    avatarUrl?: string;
    location?: string;
    targetRole?: string;
  };
  socials?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    email?: string;
    website?: string;
  };
  skills?: {
    core?: string[];
    tools?: string[];
    learning?: string[];
  };
  projects?: CvProject[];
  updatedAt?: string;
  createdAt?: string;
}

function formatUrlLabel(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
}

function CvDocument({
  portfolio,
  fallbackName,
  fallbackEmail,
  fallbackGithub,
}: {
  portfolio: PortfolioItem;
  fallbackName?: string;
  fallbackEmail?: string;
  fallbackGithub?: string;
}) {
  const fullName =
    portfolio.personalInfo?.fullName ||
    fallbackName ||
    portfolio.name ||
    "Developer";
  const roleOrHeadline =
    portfolio.personalInfo?.targetRole ||
    portfolio.personalInfo?.headline ||
    portfolio.headline ||
    "";
  const subHeadline =
    portfolio.personalInfo?.targetRole && portfolio.personalInfo?.headline
      ? portfolio.personalInfo.headline
      : "";
  const location = portfolio.personalInfo?.location || "";
  const bio = portfolio.personalInfo?.bio || portfolio.bio || "";

  const email = portfolio.socials?.email || fallbackEmail || "";
  const github =
    portfolio.socials?.github ||
    (portfolio.githubUsername || fallbackGithub
      ? `https://github.com/${portfolio.githubUsername || fallbackGithub}`
      : "");
  const linkedin = portfolio.socials?.linkedin || "";
  const website = portfolio.socials?.website || "";

  const coreSkills = portfolio.skills?.core?.filter(Boolean) || [];
  const toolSkills = portfolio.skills?.tools?.filter(Boolean) || [];
  const learningSkills = portfolio.skills?.learning?.filter(Boolean) || [];

  const sortedProjects = [...(portfolio.projects || [])].sort(
    (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
  );

  const contactItems = [
    location,
    email,
    github ? `GitHub: ${formatUrlLabel(github)}` : "",
    linkedin ? `LinkedIn: ${formatUrlLabel(linkedin)}` : "",
    website ? `Portfolio: ${formatUrlLabel(website)}` : "",
  ].filter(Boolean);

  return (
    <article className="pg-cv-sheet">
      <header className="pg-cv-header">
        <div>
          <h1 className="pg-cv-name">{fullName}</h1>
          {roleOrHeadline && <p className="pg-cv-role">{roleOrHeadline}</p>}
          {subHeadline && <p className="pg-cv-subheadline">{subHeadline}</p>}
        </div>

        {contactItems.length > 0 && (
          <div className="pg-cv-contact">
            {contactItems.map((item, index) => (
              <span key={index} className="pg-cv-contact-item">
                {item}
              </span>
            ))}
          </div>
        )}
      </header>

      {bio && (
        <section className="pg-cv-section">
          <h2 className="pg-cv-section-title">Summary</h2>
          <p className="pg-cv-bio">{bio}</p>
        </section>
      )}

      {(coreSkills.length > 0 ||
        toolSkills.length > 0 ||
        learningSkills.length > 0) && (
        <section className="pg-cv-section">
          <h2 className="pg-cv-section-title">Technical Skills</h2>
          <div className="pg-cv-skills-grid">
            {coreSkills.length > 0 && (
              <div>
                <strong>Core:</strong> {coreSkills.join(" • ")}
              </div>
            )}
            {toolSkills.length > 0 && (
              <div>
                <strong>Tools &amp; Stack:</strong> {toolSkills.join(" • ")}
              </div>
            )}
            {learningSkills.length > 0 && (
              <div>
                <strong>Exploring:</strong> {learningSkills.join(" • ")}
              </div>
            )}
          </div>
        </section>
      )}

      {sortedProjects.length > 0 && (
        <section className="pg-cv-section">
          <h2 className="pg-cv-section-title">Projects</h2>
          <div className="pg-cv-projects">
            {sortedProjects.map((project, idx) => (
              <div key={`${project.title}-${idx}`} className="pg-cv-project">
                <div className="pg-cv-project-top">
                  <h3 className="pg-cv-project-title">
                    {project.title}
                    {project.featured ? " (Featured)" : ""}
                  </h3>
                  {(project.githubUrl || project.liveUrl) && (
                    <div className="pg-cv-project-links">
                      {project.githubUrl && (
                        <span>{formatUrlLabel(project.githubUrl)}</span>
                      )}
                      {project.githubUrl && project.liveUrl && <span> | </span>}
                      {project.liveUrl && (
                        <span>{formatUrlLabel(project.liveUrl)}</span>
                      )}
                    </div>
                  )}
                </div>

                {project.technologies && project.technologies.length > 0 && (
                  <p className="pg-cv-tech">
                    <strong>Tech:</strong> {project.technologies.join(", ")}
                  </p>
                )}

                <p className="pg-cv-project-desc">{project.description}</p>

                {project.keyFeatures && project.keyFeatures.length > 0 && (
                  <ul className="pg-cv-bullets">
                    {project.keyFeatures.map((feat, fIdx) => (
                      <li key={fIdx}>{feat}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

const CV_PRINT_STYLES = `
  .pg-print-only {
    display: none;
  }

  .pg-modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.72);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    z-index: 1000;
    overflow-y: auto;
  }

  .pg-modal-panel {
    background: #ffffff;
    color: #111827;
    width: 100%;
    max-width: 820px;
    max-height: 90vh;
    border-radius: 10px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .pg-modal-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.9rem 1.25rem;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
    gap: 0.75rem;
  }

  .pg-modal-body {
    padding: 1.5rem;
    overflow-y: auto;
    background: #f1f5f9;
  }

  .pg-cv-sheet {
    background: #ffffff;
    color: #111827;
    padding: 2rem 2.25rem;
    border-radius: 6px;
    border: 1px solid #e2e8f0;
    font-family: Inter, system-ui, -apple-system, sans-serif;
    line-height: 1.48;
  }

  .pg-cv-header {
    border-bottom: 2px solid #1e293b;
    padding-bottom: 0.9rem;
    margin-bottom: 1.1rem;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .pg-cv-name {
    margin: 0;
    font-size: 1.75rem;
    font-weight: 700;
    color: #0f172a;
  }

  .pg-cv-role {
    margin: 0.2rem 0 0;
    font-size: 1rem;
    font-weight: 600;
    color: #334155;
  }

  .pg-cv-subheadline {
    margin: 0.2rem 0 0;
    font-size: 0.9rem;
    color: #475569;
  }

  .pg-cv-contact {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.2rem;
    font-size: 0.84rem;
    color: #334155;
  }

  .pg-cv-section {
    margin-top: 1.1rem;
  }

  .pg-cv-section-title {
    margin: 0 0 0.5rem;
    font-size: 0.95rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #0f172a;
    border-bottom: 1px solid #cbd5e1;
    padding-bottom: 0.25rem;
  }

  .pg-cv-bio {
    margin: 0;
    font-size: 0.92rem;
    color: #1e293b;
  }

  .pg-cv-skills-grid {
    display: grid;
    gap: 0.35rem;
    font-size: 0.9rem;
    color: #1e293b;
  }

  .pg-cv-projects {
    display: grid;
    gap: 0.9rem;
  }

  .pg-cv-project {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .pg-cv-project-top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .pg-cv-project-title {
    margin: 0;
    font-size: 1rem;
    font-weight: 700;
    color: #0f172a;
  }

  .pg-cv-project-links {
    font-size: 0.82rem;
    color: #475569;
  }

  .pg-cv-tech {
    margin: 0.2rem 0 0.3rem;
    font-size: 0.84rem;
    color: #334155;
  }

  .pg-cv-project-desc {
    margin: 0;
    font-size: 0.9rem;
    color: #1e293b;
  }

  .pg-cv-bullets {
    margin: 0.35rem 0 0;
    padding-left: 1.25rem;
    font-size: 0.88rem;
    color: #1e293b;
  }

  .pg-cv-bullets li {
    margin-bottom: 0.2rem;
  }

  @media print {
    @page {
      margin: 0.5in;
    }

    body {
      background: #ffffff !important;
      color: #111827 !important;
      margin: 0 !important;
    }

    .pg-screen-ui {
      display: none !important;
    }

    .pg-print-only {
      display: block !important;
    }

    .pg-print-only .pg-cv-sheet {
      border: none !important;
      padding: 0 !important;
      box-shadow: none !important;
    }
  }
`;

export default function MyPortfoliosPage() {
  const { user, token, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();

  const [portfolios, setPortfolios] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCvPortfolio, setSelectedCvPortfolio] =
    useState<PortfolioItem | null>(null);

  useEffect(() => {
    if (authLoading || !token) return;

    async function fetchPortfolios() {
      setLoading(true);
      setError(null);
      try {
        const data = await getMyPortfolios<
          | PortfolioItem[]
          | { portfolios?: PortfolioItem[]; data?: PortfolioItem[] }
        >();
        if (Array.isArray(data)) {
          setPortfolios(data);
        } else {
          setPortfolios(data.portfolios || data.data || []);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load your portfolios"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchPortfolios();
  }, [authLoading, token]);

  if (authLoading) {
    return <p style={{ padding: "2rem" }}>Checking session...</p>;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <>
      <style>{CV_PRINT_STYLES}</style>

      <div
        className="pg-screen-ui"
        style={{ maxWidth: 800, margin: "2rem auto", padding: "1.5rem" }}
      >
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1.5rem",
          }}
        >
          <div>
            <h1 style={{ margin: 0 }}>My Portfolios</h1>
            <p style={{ margin: "0.25rem 0 0" }}>
              Signed in as {user?.name || user?.email || "Developer"}
            </p>
          </div>
          <button onClick={handleLogout} style={{ padding: "0.5rem 1rem" }}>
            Log Out
          </button>
        </header>

        {loading && <p>Loading your portfolios...</p>}

        {error && (
          <div role="alert" style={{ color: "#d9534f", marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        {!loading && !error && portfolios.length === 0 && (
          <div
            style={{
              border: "1px solid #444",
              borderRadius: 8,
              padding: "1.5rem",
            }}
          >
            <h3>No portfolios yet</h3>
            <p>
              You haven&apos;t created any portfolios yet. Once you generate one
              from your GitHub username, it will appear here.
            </p>
          </div>
        )}

        {!loading && portfolios.length > 0 && (
          <div style={{ display: "grid", gap: "1rem" }}>
            {portfolios.map((item, idx) => {
              const key = item.id || item._id || item.slug || String(idx);
              const displayTitle =
                item.personalInfo?.fullName ||
                item.title ||
                item.name ||
                item.slug ||
                "Untitled Portfolio";
              const displayHeadline =
                item.personalInfo?.headline ||
                item.personalInfo?.targetRole ||
                item.headline ||
                "";

              return (
                <div
                  key={key}
                  style={{
                    border: "1px solid #444",
                    borderRadius: 8,
                    padding: "1.25rem",
                  }}
                >
                  <h2 style={{ margin: "0 0 0.4rem" }}>{displayTitle}</h2>
                  {displayHeadline && (
                    <p style={{ margin: "0 0 0.5rem" }}>{displayHeadline}</p>
                  )}
                  {item.slug && (
                    <small style={{ display: "block", marginBottom: "0.75rem" }}>
                      Slug: {item.slug}
                    </small>
                  )}
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button
                      type="button"
                      onClick={() => setSelectedCvPortfolio(item)}
                      style={{ padding: "0.45rem 0.9rem" }}
                    >
                      Export CV (PDF)
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {selectedCvPortfolio && (
          <div
            className="pg-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="CV Preview"
            onClick={() => setSelectedCvPortfolio(null)}
          >
            <div
              className="pg-modal-panel"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="pg-modal-toolbar">
                <strong>CV Preview</strong>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    style={{
                      padding: "0.45rem 0.9rem",
                      background: "#0f172a",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: 6,
                      cursor: "pointer",
                    }}
                  >
                    Print / Save as PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCvPortfolio(null)}
                    style={{
                      padding: "0.45rem 0.8rem",
                      background: "#e2e8f0",
                      color: "#0f172a",
                      border: "none",
                      borderRadius: 6,
                      cursor: "pointer",
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="pg-modal-body">
                <CvDocument
                  portfolio={selectedCvPortfolio}
                  fallbackName={user?.name}
                  fallbackEmail={user?.email}
                  fallbackGithub={user?.githubUsername}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {selectedCvPortfolio && (
        <div className="pg-print-only">
          <CvDocument
            portfolio={selectedCvPortfolio}
            fallbackName={user?.name}
            fallbackEmail={user?.email}
            fallbackGithub={user?.githubUsername}
          />
        </div>
      )}
    </>
  );
}