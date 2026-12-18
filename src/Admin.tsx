import { useEffect, useState, type FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import { DEFAULT_RESUME, isResumeContent } from './data/resume'
import { errorMessage } from './lib/errorMessage'
import { getOwnedResume, saveOwnedResume } from './lib/resumeStore'
import { supabase } from './lib/supabase'

function Admin() {
  const [user, setUser] = useState<User | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [loadingContent, setLoadingContent] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [json, setJson] = useState(() => JSON.stringify(DEFAULT_RESUME, null, 2))
  const [isPublished, setIsPublished] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabase) {
      setCheckingSession(false)
      return
    }

    let active = true
    const loadForUser = async (nextUser: User | null) => {
      if (!active) return
      setUser(nextUser)
      if (!nextUser) {
        setCheckingSession(false)
        return
      }

      setLoadingContent(true)
      setError('')
      try {
        const saved = await getOwnedResume(nextUser.id)
        if (!active) return
        if (saved) {
          setJson(JSON.stringify(saved.content, null, 2))
          setIsPublished(saved.isPublished)
          setMessage('Your saved resume is ready to edit.')
        } else {
          setJson(JSON.stringify(DEFAULT_RESUME, null, 2))
          setIsPublished(false)
          setMessage('No resume saved yet. The sample profile is loaded; edit it and save or publish.')
        }
      } catch (loadError) {
        if (active) setError(errorMessage(loadError))
      } finally {
        if (active) {
          setLoadingContent(false)
          setCheckingSession(false)
        }
      }
    }

    void supabase.auth.getSession()
      .then(({ data, error: sessionError }) => {
        if (!active) return
        if (sessionError) {
          setError(sessionError.message)
          setCheckingSession(false)
          return
        }
        void loadForUser(data.session?.user ?? null)
      })
      .catch((sessionError: unknown) => {
        if (active) {
          setError(errorMessage(sessionError))
          setCheckingSession(false)
        }
      })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      void loadForUser(session?.user ?? null)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase) return
    setBusy(true)
    setError('')
    setMessage('')

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError) setError(signInError.message)
    } catch (signInError) {
      setError(errorMessage(signInError))
    } finally {
      setBusy(false)
    }
  }

  const save = async (publish: boolean) => {
    if (!supabase || !user) return
    setBusy(true)
    setError('')
    setMessage('')

    try {
      const parsed: unknown = JSON.parse(json)
      if (!isResumeContent(parsed)) {
        throw new Error('The JSON is missing required fields or has invalid field types. Keep the structure shown in the sample.')
      }
      await saveOwnedResume(user.id, parsed, publish)
      setIsPublished(publish)
      setMessage(publish ? 'Resume published. The website and PDF now use this data.' : 'Draft saved. It is not visible on the public website yet.')
    } catch (saveError) {
      setError(errorMessage(saveError))
    } finally {
      setBusy(false)
    }
  }

  const signOut = async () => {
    if (!supabase) return
    setError('')
    try {
      const { error: signOutError } = await supabase.auth.signOut()
      if (signOutError) setError(signOutError.message)
    } catch (signOutError) {
      setError(errorMessage(signOutError))
    }
  }

  return (
    <main className="admin-page">
      <div className="admin-card">
        <a className="admin-back" href="/">← Back to portfolio</a>
        <p className="mono section-index">PORTFOLIO CONTENT</p>
        <h1 className="admin-title">Resume editor<span className="gradient-text">.</span></h1>
        {!supabase ? (
          <div className="admin-notice" role="status">
            Supabase is not configured. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your local environment and Vercel project settings.
          </div>
        ) : checkingSession ? (
          <p className="admin-message" role="status">Checking your session…</p>
        ) : !user ? (
          <form className="admin-login" onSubmit={signIn}>
            <p className="admin-description">Sign in with the admin account created in Supabase Authentication. Public sign-up is not provided here.</p>
            <label>Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            <button type="submit" className="button-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>
        ) : (
          <section className="admin-editor">
            <div className="admin-account">
              <span>Signed in as {user.email}</span>
              <button type="button" className="admin-text-button" onClick={signOut}>Sign out</button>
            </div>
            <p className="admin-description">Edit the resume content as JSON. The published content drives the portfolio UI and generated PDF.</p>
            {loadingContent ? <p className="admin-message" role="status">Loading saved content…</p> : (
              <>
                <label className="admin-json-label" htmlFor="resume-json">Resume data (JSON)</label>
                <textarea id="resume-json" className="admin-json" spellCheck={false} value={json} onChange={(event) => setJson(event.target.value)} />
                <div className="admin-actions">
                  <button type="button" className="admin-secondary-button" onClick={() => void save(false)} disabled={busy}>{busy ? 'Saving…' : 'Save draft'}</button>
                  <button type="button" className="button-primary" onClick={() => void save(true)} disabled={busy}>{busy ? 'Saving…' : isPublished ? 'Update published resume' : 'Publish resume'}</button>
                </div>
                <p className="admin-publish-state">Current status: {isPublished ? 'Published' : 'Draft'}</p>
              </>
            )}
          </section>
        )}
        {error && <p className="admin-error" role="alert">{error}</p>}
        {message && <p className="admin-message" role="status">{message}</p>}
      </div>
    </main>
  )
}

export default Admin
