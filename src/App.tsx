import { ArrowDown, ArrowRight, ArrowUpRight, Github, Linkedin, Mail, MapPin, Menu, Code2, Layers3, BrainCircuit, Cloud, Terminal, X, Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import Admin from './Admin'
import { DEFAULT_RESUME, type ResumeContent } from './data/resume'
import { errorMessage } from './lib/errorMessage'
import { getPublishedResume } from './lib/resumeStore'
import { supabase } from './lib/supabase'

const skillIcons = [Code2, Terminal, Cloud, BrainCircuit]

async function downloadResume(resume: ResumeContent) {
  const { jsPDF } = await import('jspdf')
  const document = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageWidth = document.internal.pageSize.getWidth()
  const pageHeight = document.internal.pageSize.getHeight()
  const margin = 18
  const contentWidth = pageWidth - margin * 2
  let y = 20

  const addText = (text: string, size: number, color: [number, number, number], bold = false, gap = 2) => {
    document.setFont('helvetica', bold ? 'bold' : 'normal')
    document.setFontSize(size)
    document.setTextColor(...color)
    const lines = document.splitTextToSize(text, contentWidth) as string[]
    const lineHeight = size * 0.42
    const height = lines.length * lineHeight
    if (y + height > pageHeight - margin) {
      document.addPage()
      y = margin
    }
    document.text(lines, margin, y)
    y += height + gap
  }

  const addSection = (title: string) => {
    y += 3
    addText(title.toUpperCase(), 10, [5, 150, 105], true, 1)
    document.setDrawColor(210, 220, 228)
    document.line(margin, y, pageWidth - margin, y)
    y += 4
  }

  addText(resume.name, 23, [17, 26, 43], true, 1)
  addText(resume.title.toUpperCase(), 10, [5, 150, 105], true, 2)
  addText([resume.location, resume.email, resume.linkedin, resume.github].filter(Boolean).join('  |  '), 9, [90, 103, 120], false, 5)

  addSection('Professional Summary')
  addText(resume.summary, 9, [55, 65, 81], false)

  addSection('Technical Skills')
  resume.skills.forEach(({ title, items }) => addText(`${title}: ${items.join(', ')}`, 9, [55, 65, 81], false, 1.5))

  addSection('Experience')
  resume.experience.forEach((job) => {
    addText(`${job.role} | ${job.company} | ${job.period}`, 10, [17, 26, 43], true, 1)
    addText(job.detail, 9, [55, 65, 81], false, 1)
    job.points.forEach((point) => addText(`- ${point}`, 9, [55, 65, 81], false, 1))
    y += 3
  })

  addSection('Selected Projects')
  resume.projects.forEach((project) => {
    addText(`${project.name} | ${project.type}`, 10, [17, 26, 43], true, 1)
    addText(project.description, 9, [55, 65, 81], false, 1)
    addText(`Technologies: ${project.tags.join(', ')}`, 8, [90, 103, 120], false, 3)
  })

  const fileName = `${resume.name.replace(/[^a-z0-9]+/gi, '-')}-Resume.pdf`
  document.save(fileName)
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [resume, setResume] = useState<ResumeContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [downloadError, setDownloadError] = useState('')
  const isAdminRoute = window.location.pathname.replace(/\/+$/, '') === '/admin'
  const closeMenu = () => setMenuOpen(false)
  const handleDownload = async (resumeContent: ResumeContent) => {
    setDownloadError('')
    try {
      await downloadResume(resumeContent)
      closeMenu()
    } catch (error) {
      setDownloadError(errorMessage(error, 'Unable to generate the resume PDF.'))
    }
  }

  const loadResume = () => {
    setLoading(true)
    setLoadError('')
    if (!supabase) {
      setResume(DEFAULT_RESUME)
      setLoading(false)
      return
    }

    void getPublishedResume()
      .then((publishedResume) => setResume(publishedResume))
      .catch((error: unknown) => setLoadError(errorMessage(error, 'Unable to load portfolio content.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (!isAdminRoute) loadResume()
  }, [isAdminRoute])

  if (isAdminRoute) return <Admin />
  if (loading) return <main className="data-state"><p role="status">Loading portfolio…</p></main>
  if (loadError) return (
    <main className="data-state">
      <div className="data-state-card">
        <h1>Portfolio data couldn't be loaded.</h1>
        <p role="alert">{loadError}</p>
        <button type="button" className="button-primary" onClick={loadResume}>Try again</button>
      </div>
    </main>
  )
  if (!resume && supabase) return (
    <main className="data-state">
      <div className="data-state-card">
        <h1>No published resume yet.</h1>
        <p>Sign in to the admin editor, update your profile, and publish it to display the live portfolio.</p>
        <a className="button-primary" href="/admin">Open resume editor <ArrowUpRight size={16}/></a>
      </div>
    </main>
  )
  if (!resume) return null

  const displayName = resume.name
  const iconForSkill = (index: number) => skillIcons[index % skillIcons.length]

  return (
    <div className="min-h-screen bg-[#090d18] text-slate-100 selection:bg-emerald-300 selection:text-slate-950">
      <div className="fixed inset-0 -z-0 overflow-hidden pointer-events-none">
        <div className="orb orb-one" />
        <div className="orb orb-two" />
        <div className="grid-overlay" />
      </div>

      <header className="site-header">
        <nav className="nav-shell">
          <div className="brand">
            <span className="brand-mark">{resume.avatarUrl ? <img src={resume.avatarUrl} alt="" /> : resume.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')}</span>
            <a href="#home" onClick={closeMenu}>{resume.name}<span className="text-emerald-300">.</span></a>
          </div>
          <button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={21}/> : <Menu size={21}/>}</button>
          <div className={`nav-links ${menuOpen ? 'nav-open' : ''}`}>
            {['About', 'Skills', 'Experience', 'Projects', 'Contact'].map((item) => <a key={item} href={`#${item.toLowerCase()}`} onClick={closeMenu}>{item}</a>)}
            <button type="button" className="nav-cta nav-download" onClick={() => void handleDownload(resume)}><Download size={15}/> Download Resume</button>
            <a className="nav-cta" href="#contact" onClick={closeMenu}>Let's talk <ArrowUpRight size={15}/></a>
          </div>
        </nav>
      </header>
      {downloadError && <p className="download-error" role="alert">{downloadError}</p>}

      <main className="relative z-10">
        <section id="home" className="hero section-shell">
          <div className="hero-copy">
            <div className="eyebrow"><span className="status-dot"/> {resume.availability.toUpperCase()}</div>
            <p className="mono kicker">{resume.title.toUpperCase()} · {resume.focusAreas.toUpperCase()}</p>
            <h1>Building useful<br/><span className="gradient-text">digital experiences.</span></h1>
            <p className="hero-description">I'm <strong>{displayName}</strong>, {resume.summary.replace(/^I'm\s+/i, '')}</p>
            <div className="hero-actions">
              <a href="#projects" className="button-primary">Explore my work <ArrowRight size={17}/></a>
              <a href="#contact" className="button-quiet">Get in touch <ArrowUpRight size={16}/></a>
            </div>
            <div className="hero-meta">
              <span><MapPin size={15}/> {resume.location}</span>
              <span className="meta-divider"/>
              <span>{resume.focusAreas}</span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="visual-card">
              <div className="visual-top"><span className="mono">DEVELOPER_PROFILE.ts</span><span className="window-dots"><i/><i/><i/></span></div>
              <div className="code-window">
                <div><span className="line-no">01</span><span className="code-purple">const</span> developer = {'{'}</div>
                <div><span className="line-no">02</span>&nbsp; name: <span className="code-green">'{resume.name}'</span>,</div>
                <div><span className="line-no">03</span>&nbsp; role: <span className="code-green">'{resume.title}'</span>,</div>
                <div><span className="line-no">04</span>&nbsp; skills: [<span className="code-green">'{resume.skills[0]?.items.slice(0, 2).join("', '")}'</span>],</div>
                <div><span className="line-no">05</span>&nbsp; location: <span className="code-green">'{resume.location}'</span>,</div>
                <div><span className="line-no">06</span>&nbsp; focus: <span className="code-green">'{resume.focusAreas}'</span>,</div>
                <div><span className="line-no">07</span>&nbsp; mindset: <span className="code-green">'Always learning'</span></div>
                <div><span className="line-no">08</span>{'}'};</div>
              </div>
              <div className="visual-bottom"><span className="pulse-line"/> <span className="mono">READY_TO_BUILD</span><span className="ml-auto text-slate-500 mono">v2027.01</span></div>
            </div>
            <div className="floating-chip chip-one"><span className="chip-icon">⚛</span> React + TypeScript</div>
            <div className="floating-chip chip-two"><span className="chip-icon">⌘</span> Python APIs</div>
            <div className="visual-glow"/>
          </div>
          <a href="#about" className="scroll-cue"><ArrowDown size={15}/> SCROLL TO EXPLORE</a>
        </section>

        <section id="about" className="section-shell section-block">
          <div className="section-heading"><p className="mono section-index">01 / ABOUT</p><h2>A developer who enjoys<br/><span className="muted-heading">connecting the pieces.</span></h2></div>
          <div className="about-grid">
            <div className="about-text">
              {resume.about.map((paragraph, index) => <p className={index === resume.about.length - 1 ? 'small-note' : undefined} key={`${index}-${paragraph}`}>{paragraph}</p>)}
            </div>
            <div className="stat-grid">
              <div className="stat-card"><strong>{resume.experienceYears}</strong><span>Years in software development</span></div>
              <div className="stat-card"><strong>{resume.skills.length}</strong><span>Skill categories</span></div>
              <div className="stat-card wide-stat"><strong>{resume.focusYear}</strong><span>Focused on {resume.focusAreas}</span></div>
            </div>
          </div>
        </section>

        <section id="skills" className="section-shell section-block">
          <div className="section-heading"><p className="mono section-index">02 / TOOLKIT</p><h2>Tools I work with<span className="gradient-text">.</span></h2><p className="section-subtitle">A practical toolkit for building across the stack.</p></div>
          <div className="skills-grid">
            {resume.skills.map(({title, items}, index) => {
              const Icon = iconForSkill(index)
              return <article className="skill-card" key={title}><div className="skill-icon"><Icon size={20}/></div><h3>{title}</h3><div className="tag-list">{items.map(item => <span className="skill-tag" key={item}>{item}</span>)}</div></article>
            })}
          </div>
        </section>

        <section id="experience" className="section-shell section-block">
          <div className="section-heading"><p className="mono section-index">03 / EXPERIENCE</p><h2>Where I've contributed<span className="gradient-text">.</span></h2></div>
          <div className="timeline">
            {resume.experience.map((job) => <article className="timeline-item" key={`${job.company}-${job.role}`}><div className="timeline-marker"/><div className="timeline-content"><div className="experience-top"><div><h3>{job.role}</h3><p className="company-name">{job.company}</p></div><span className="date-pill">{job.period}</span></div><p className="experience-detail">{job.detail}</p><ul>{job.points.map(point => <li key={point}>{point}</li>)}</ul></div></article>)}
          </div>
        </section>

        <section id="projects" className="section-shell section-block">
          <div className="section-heading"><p className="mono section-index">04 / SELECTED WORK</p><h2>Things I'm building<span className="gradient-text">.</span></h2><p className="section-subtitle">A mix of professional contributions and hands-on learning projects.</p></div>
          <div className="projects-grid">
            {resume.projects.map((project, index) => <article className={`project-card ${project.accent}`} key={project.name}>
              <div className="project-top"><span className="mono project-number">{String(index + 1).padStart(2, '0')}</span>{project.url ? <a href={project.url} target="_blank" rel="noreferrer" className="project-arrow" aria-label={`Open ${project.name}`}><ArrowUpRight size={19}/></a> : <span className="project-arrow"><ArrowUpRight size={19}/></span>}</div>
              <p className="mono project-type">{project.type}</p><h3>{project.name}</h3><p className="project-description">{project.description}</p>
              <div className="tag-list">{project.tags.map(tag => <span className="skill-tag" key={tag}>{tag}</span>)}</div>
            </article>)}
          </div>
        </section>

        <section className="section-shell section-block principles">
          <div className="principle-card"><Layers3 size={22}/><div><p className="mono section-index">HOW I APPROACH ENGINEERING</p><h2>Understand the problem.<br/>Build with purpose. <span className="gradient-text">Keep improving.</span></h2></div></div>
        </section>

        <section id="contact" className="section-shell section-block contact-section">
          <div className="contact-panel">
            <p className="mono section-index">05 / CONTACT</p><h2>Have a good problem<br/>to solve<span className="gradient-text">?</span></h2>
            <p className="section-subtitle">I'm interested in Full Stack, Python, React and applied AI opportunities. Reach out to start a conversation.</p>
            <a className="button-primary" href={`mailto:${resume.email}`}><Mail size={17}/> Email me <ArrowUpRight size={16}/></a>
            <div className="social-links">
              {resume.linkedin && <a href={resume.linkedin} target="_blank" rel="noreferrer"><Linkedin size={17}/> LinkedIn</a>}
              {resume.github && <a href={resume.github} target="_blank" rel="noreferrer"><Github size={17}/> GitHub</a>}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer-shell"><a href="#home" className="brand"><span className="brand-mark">{resume.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('')}</span><span>{resume.name}<span className="text-emerald-300">.</span></span></a><p>Designed & built with React + TypeScript.</p><span className="mono">© {new Date().getFullYear()} {resume.name.toUpperCase()}</span><a href="/admin" className="footer-admin">Admin</a></footer>
    </div>
  )
}

export default App
