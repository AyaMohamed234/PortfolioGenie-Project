import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { ScanResult } from './types'
import SummaryReport from './SummaryReport'
import './GitHubScanner.css'

type Screen = 'input' | 'loading' | 'summary'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'

const STEPS = [
  { title: 'Scanning Profile', description: 'Checking your GitHub profile data' },
  { title: 'Analyzing Repositories', description: 'Reviewing your projects and languages' },
  { title: 'Generating AI Content', description: 'Writing your portfolio content with AI' },
]

function GitHubScanner() {
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [screen, setScreen] = useState<Screen>('input')
  const [currentStep, setCurrentStep] = useState(0)
  const [data, setData] = useState<ScanResult | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const cleaned = username.trim()

    if (cleaned === '') {
      setError('Please enter your GitHub username')
      return
    }

    setError('')
    setData(null)
    setCurrentStep(0)
    setScreen('loading')

    try {
      const response = await fetch(`${API_URL}/api/ai/generate-content`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleaned }),
      })
      const json = await response.json()

      if (!response.ok || !json.success) {
        throw new Error(json.message || 'Something went wrong')
      }

      setData(json.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setScreen('input')
    }
  }

  useEffect(() => {
    if (screen !== 'loading') return

    if (currentStep >= STEPS.length) {
      const timer = setTimeout(() => setScreen('summary'), 800)
      return () => clearTimeout(timer)
    }

    const isLastStep = currentStep === STEPS.length - 1
    if (isLastStep && data === null) return

    const timer = setTimeout(() => setCurrentStep(currentStep + 1), 1500)
    return () => clearTimeout(timer)
  }, [screen, currentStep, data])

  if (screen === 'loading') {
    return (
      <div className="scanner-page">
        <div className="scanner-card">
          <h1 className="scanner-title">Analyzing @{username.trim()}</h1>
          <p className="scanner-subtitle">This will only take a moment...</p>

          <ul className="scanner-steps">
            {STEPS.map((step, index) => {
              let status = 'pending'
              if (index < currentStep) status = 'done'
              else if (index === currentStep) status = 'active'

              return (
                <li key={step.title} className={`scanner-step ${status}`}>
                  <span className="scanner-step-icon">
                    {status === 'done' && '✓'}
                    {status === 'active' && <span className="scanner-spinner" />}
                    {status === 'pending' && index + 1}
                  </span>
                  <span className="scanner-step-text">
                    <strong>{step.title}</strong>
                    <small>{step.description}</small>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    )
  }

  if (screen === 'summary' && data) {
    return <SummaryReport data={data} onRestart={() => setScreen('input')} />
  }

  return (
    <div className="scanner-page">
      <div className="scanner-card">
        <h1 className="scanner-title">Turn your GitHub into a portfolio</h1>
        <p className="scanner-subtitle">
          Enter your GitHub username and we will analyze your profile and projects.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            className="scanner-input"
            type="text"
            placeholder="e.g. octocat"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          {error && <p className="scanner-error">{error}</p>}
          <button className="scanner-button" type="submit">
            Analyze My GitHub
          </button>
        </form>
      </div>
    </div>
  )
}

export default GitHubScanner