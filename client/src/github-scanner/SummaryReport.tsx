import type { ScanResult } from './types'

interface Props {
  data: ScanResult
  onRestart: () => void
}

function SummaryReport({ data, onRestart }: Props) {
  const { profile, stats, recommendedProjects } = data.analysis
  const { aiContent } = data
  const skills = [...aiContent.skills.core, ...aiContent.skills.tools]
  const topProjects = recommendedProjects.slice(0, 3)

  return (
    <div className="scanner-page">
      <div className="scanner-card scanner-report">
        <img className="report-avatar" src={profile.avatarUrl} alt={profile.username} />
        <h1 className="scanner-title">{profile.fullName || profile.username}</h1>
        <p className="report-username">@{profile.username}</p>
        <p className="report-role">{stats.detectedRole}</p>

        <div className="report-stats">
          <div>
            <strong>{profile.publicRepos}</strong>
            <span>Repositories</span>
          </div>
          <div>
            <strong>{stats.totalStars}</strong>
            <span>Stars</span>
          </div>
          <div>
            <strong>{profile.followers}</strong>
            <span>Followers</span>
          </div>
        </div>

        <h2 className="report-heading">Top Languages</h2>
        {stats.topLanguages.length === 0 && <p className="report-empty">No languages detected</p>}
        {stats.topLanguages.map((lang) => (
          <div key={lang.language} className="report-lang">
            <div className="report-lang-label">
              <span>{lang.language}</span>
              <span>{lang.percentage}%</span>
            </div>
            <div className="report-bar">
              <div className="report-bar-fill" style={{ width: `${lang.percentage}%` }} />
            </div>
          </div>
        ))}

        <h2 className="report-heading">Top Projects</h2>
        {topProjects.length === 0 && <p className="report-empty">No projects found</p>}
        {topProjects.map((project) => (
          <div key={project.id} className="report-project">
            <a href={project.githubUrl} target="_blank" rel="noreferrer">
              {project.displayName}
            </a>
            <p>{project.description}</p>
            <small>
              {project.primaryLanguage} · ★ {project.stars}
            </small>
          </div>
        ))}

        <h2 className="report-heading">Detected Skills</h2>
        <div className="report-chips">
          {skills.map((skill) => (
            <span key={skill} className="report-chip">
              {skill}
            </span>
          ))}
        </div>

        <h2 className="report-heading">Analysis Summary</h2>
        <p className="report-text">{aiContent.shortBio}</p>

        <button className="scanner-button" type="button" onClick={onRestart}>
          Analyze another account
        </button>
      </div>
    </div>
  )
}

export default SummaryReport