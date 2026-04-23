import { useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import './App.css'

type Person = 'Bryan' | 'Francesca'
type Step = 'person' | 'upload' | 'confirm' | 'success'

type MealEntry = {
  id: string
  person: Person
  timestamp: string
  imageName: string
  previewUrl: string
}

const people: Array<{ name: Person; note: string }> = [
  { name: 'Bryan', note: 'Track Bryan’s meal' },
  { name: 'Francesca', note: 'Track Francesca’s meal' },
]

function formatTime(timestamp: string) {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp))
}

function formatDay(timestamp: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(timestamp))
}

function App() {
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null)
  const [entries, setEntries] = useState<MealEntry[]>([])
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [pendingPreview, setPendingPreview] = useState<string | null>(null)
  const [step, setStep] = useState<Step>('person')

  const todaysEntries = useMemo(() => {
    if (!selectedPerson) return []

    const today = new Date().toDateString()
    return entries.filter(
      (entry) =>
        entry.person === selectedPerson && new Date(entry.timestamp).toDateString() === today,
    )
  }, [entries, selectedPerson])

  function clearPendingPreview() {
    if (pendingPreview?.startsWith('blob:')) {
      URL.revokeObjectURL(pendingPreview)
    }
  }

  function handlePersonSelect(person: Person) {
    clearPendingPreview()
    setPendingFile(null)
    setPendingPreview(null)
    setSelectedPerson(person)
    setStep('upload')
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    clearPendingPreview()
    const previewUrl = URL.createObjectURL(file)
    setPendingFile(file)
    setPendingPreview(previewUrl)
    setStep('confirm')
  }

  function confirmMeal(event: FormEvent) {
    event.preventDefault()
    if (!selectedPerson || !pendingFile || !pendingPreview) return

    const newEntry: MealEntry = {
      id: crypto.randomUUID(),
      person: selectedPerson,
      timestamp: new Date().toISOString(),
      imageName: pendingFile.name,
      previewUrl: pendingPreview,
    }

    setEntries((current) => [newEntry, ...current])
    setPendingFile(null)
    setPendingPreview(null)
    setStep('success')
  }

  function goBackToUpload() {
    clearPendingPreview()
    setPendingFile(null)
    setPendingPreview(null)
    setStep('upload')
  }

  function logAnotherMeal() {
    setPendingFile(null)
    setPendingPreview(null)
    setStep('upload')
  }

  return (
    <main className="app-shell">
      <div className="phone-frame">
        <section className="topbar">
          <div>
            <p className="eyebrow">Meal snap</p>
            <h1>Quick food log</h1>
          </div>
          <div className="status-pill">Shared family link</div>
        </section>

        <section className="screen-card hero-card">
          <p className="hero-kicker">Simple, fast, lightweight</p>
          <h2>Choose a person, upload a photo, confirm, done.</h2>
          <p>
            Built to feel like a clean mobile web app, not a bloated dashboard.
          </p>
        </section>

        <section className="screen-card progress-card">
          <div className={step === 'person' ? 'progress-dot active' : 'progress-dot'} />
          <div
            className={
              step === 'upload' || step === 'confirm' || step === 'success'
                ? 'progress-dot active'
                : 'progress-dot'
            }
          />
          <div
            className={step === 'confirm' || step === 'success' ? 'progress-dot active' : 'progress-dot'}
          />
          <div className={step === 'success' ? 'progress-dot active' : 'progress-dot'} />
        </section>

        {step === 'person' && (
          <section className="screen-card flow-card">
            <div className="card-header">
              <span className="step-pill">Step 1</span>
              <h3>Who’s logging this meal?</h3>
            </div>

            <div className="person-stack">
              {people.map((person) => (
                <button
                  key={person.name}
                  type="button"
                  className="person-card"
                  onClick={() => handlePersonSelect(person.name)}
                >
                  <span className="person-name">{person.name}</span>
                  <span className="person-note">{person.note}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 'upload' && selectedPerson && (
          <section className="screen-card flow-card">
            <div className="card-header">
              <span className="step-pill">Step 2</span>
              <h3>Upload a meal photo for {selectedPerson}</h3>
            </div>

            <label className="upload-dropzone compact">
              <input type="file" accept="image/*" onChange={handleFileChange} />
              <span>Choose photo</span>
              <small>One tap from your camera roll</small>
            </label>

            <button type="button" className="ghost-button" onClick={() => setStep('person')}>
              Switch person
            </button>
          </section>
        )}

        {step === 'confirm' && selectedPerson && pendingPreview && pendingFile && (
          <section className="screen-card flow-card">
            <div className="card-header">
              <span className="step-pill">Step 3</span>
              <h3>Track this meal for {selectedPerson}?</h3>
            </div>

            <form className="confirm-stack" onSubmit={confirmMeal}>
              <img src={pendingPreview} alt="Meal preview" className="meal-preview large" />
              <div className="info-panel">
                <strong>{pendingFile.name}</strong>
                <small>{selectedPerson} meal photo ready to save</small>
              </div>
              <div className="action-column">
                <button type="submit" className="primary-button wide">
                  Yes, track it
                </button>
                <button type="button" className="secondary-button wide" onClick={goBackToUpload}>
                  Pick another photo
                </button>
              </div>
            </form>
          </section>
        )}

        {step === 'success' && selectedPerson && (
          <section className="screen-card flow-card success-card">
            <div className="success-badge">Saved</div>
            <h3>Meal logged for {selectedPerson}</h3>
            <p>Photo, date, and time were saved to today’s log.</p>
            <button type="button" className="primary-button wide" onClick={logAnotherMeal}>
              Log another meal
            </button>
          </section>
        )}

        {selectedPerson && (
          <section className="screen-card log-card">
            <div className="card-header">
              <span className="step-pill neutral">Today</span>
              <h3>{selectedPerson}’s meals</h3>
            </div>

            <div className="feed-list mobile">
              {todaysEntries.length === 0 ? (
                <p className="empty-state">No meals logged yet today.</p>
              ) : (
                todaysEntries.map((entry) => (
                  <article key={entry.id} className="feed-item polished">
                    <img src={entry.previewUrl} alt={entry.imageName} />
                    <div>
                      <strong>{entry.imageName}</strong>
                      <p>{formatDay(entry.timestamp)}</p>
                      <small>{formatTime(entry.timestamp)}</small>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

export default App
