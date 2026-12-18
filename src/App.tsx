import { ArrowDown, ArrowRight, ArrowUpRight, Github, Linkedin, Mail, MapPin, Menu, Code2, Layers3, BrainCircuit, Cloud, Terminal, X, Download } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'

const skills = [
  { title: 'Frontend', icon: Code2, items: ['React.js', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Material UI'] },
  { title: 'Backend', icon: Terminal, items: ['Python', 'FastAPI', 'REST APIs', 'Node.js basics'] },
  { title: 'Data & Cloud', icon: Cloud, items: ['MongoDB', 'SQL fundamentals', 'AWS', 'Docker fundamentals'] },
  { title: 'AI & Integration', icon: BrainCircuit, items: ['LLM API integration', 'Prompt engineering', 'RAG fundamentals', 'MCP fundamentals'] },
]

const projects = [
  {
    number: '01',
    name: 'AI Workspace',
    type: 'PERSONAL PROJECT · IN PROGRESS',
    description: 'An AI-enabled workspace concept combining a React interface with Python APIs. Planned capabilities include secure authentication, document-based Q&A, and AI tool integrations.',
    tags: ['React', 'TypeScript', 'FastAPI', 'Python', 'LLM APIs'],
    accent: 'mint',
  },
  {
    number: '02',
    name: 'Assessment Report Generator',
    type: 'PROFESSIONAL EXPERIENCE',
    description: 'Contributed to a report-generation application using React, TypeScript and PDF-generation workflows. Work includes reusable UI components, report layouts and print/PDF refinements.',
    tags: ['React', 'TypeScript', 'MUI', 'Puppeteer', 'PDF'],
    accent: 'violet',
  },
  {
    number: '03',
    name: 'Full Stack API Starter',
    type: 'PRACTICE PROJECT · PLANNED',
    description: 'A structured starter application demonstrating authentication, validated APIs, database access, error handling and deployment practices.',
    tags: ['Python', 'FastAPI', 'PostgreSQL', 'JWT', 'AWS'],
    accent: 'blue',
  },
]

const experience = [
  {
    role: 'Full Stack Developer',
    company: 'Harbinger Group',
    period: 'Oct 2022 — Present',
    detail: 'Working across React-based frontend development and Python backend development. Contributing to application features, reusable components and report-generation workflows.',
    points: ['Build and maintain React and TypeScript interfaces', 'Work with Python backend services and API integrations', 'Contribute to PDF/report layouts and UI refinements'],
  },
]

async function downloadResume() {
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

  addText('Ganta Purushotham', 23, [17, 26, 43], true, 1)
  addText('FULL STACK DEVELOPER  |  REACT + PYTHON', 10, [5, 150, 105], true, 2)
  addText('India', 9, [90, 103, 120], false, 5)

  addSection('Professional Summary')
  addText(
    "Software developer focused on building responsive frontend experiences and reliable backend services. Experienced with React, TypeScript and Python, with a growing focus on AI-powered applications.",
    9,
    [55, 65, 81],
    false,
  )

  addSection('Technical Skills')
  skills.forEach(({ title, items }) => addText(`${title}: ${items.join(', ')}`, 9, [55, 65, 81], false, 1.5))

  addSection('Experience')
  experience.forEach((job) => {
    addText(`${job.role} | ${job.company} | ${job.period}`, 10, [17, 26, 43], true, 1)
    addText(job.detail, 9, [55, 65, 81], false, 1)
    job.points.forEach((point) => addText(`- ${point}`, 9, [55, 65, 81], false, 1))
    y += 3
  })

  addSection('Selected Projects')
  projects.forEach((project) => {
    addText(`${project.name} | ${project.type}`, 10, [17, 26, 43], true, 1)
    addText(project.description, 9, [55, 65, 81], false, 1)
    addText(`Technologies: ${project.tags.join(', ')}`, 8, [90, 103, 120], false, 3)
  })

  document.save('Ganta-Purushotham-Resume.pdf')
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [brandImage, setBrandImage] = useState(() => localStorage.getItem('brand-image') ?? '')
  const closeMenu = () => setMenuOpen(false)

  const updateBrandImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      event.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      event.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const imageData = String(reader.result)
      setBrandImage(imageData)
      localStorage.setItem('brand-image', imageData)
    }
    reader.readAsDataURL(file)
  }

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
            <label className="brand-mark brand-image-upload" title={brandImage ? 'Change brand image' : 'Upload brand image'}>
              {brandImage ? <img src={brandImage} alt="Brand" /> : <span>PG</span>}
              <input type="file" accept="image/*" onChange={updateBrandImage} />
            </label>
            <a href="#home" onClick={closeMenu}>Ganta Purushotham<span className="text-emerald-300">.</span></a>
          </div>
          <button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={21}/> : <Menu size={21}/>}</button>
          <div className={`nav-links ${menuOpen ? 'nav-open' : ''}`}>
            {['About', 'Skills', 'Experience', 'Projects', 'Contact'].map((item) => <a key={item} href={`#${item.toLowerCase()}`} onClick={closeMenu}>{item}</a>)}
            <button type="button" className="nav-cta nav-download" onClick={async () => { await downloadResume(); closeMenu() }}><Download size={15}/> Download Resume</button>
            <a className="nav-cta" href="#contact" onClick={closeMenu}>Let's talk <ArrowUpRight size={15}/></a>
          </div>
        </nav>
      </header>

      <main className="relative z-10">
        <section id="home" className="hero section-shell">
          <div className="hero-copy">
            <div className="eyebrow"><span className="status-dot"/> OPEN TO SELECT OPPORTUNITIES</div>
            <p className="mono kicker">FULL STACK DEVELOPER · REACT + PYTHON</p>
            <h1>Building useful<br/><span className="gradient-text">digital experiences.</span></h1>
            <p className="hero-description">I'm <strong>Purushotham Ganta</strong>, a software developer focused on building responsive frontend experiences and reliable backend services. I work with React, TypeScript and Python, and I'm expanding into AI-powered applications.</p>
            <div className="hero-actions">
              <a href="#projects" className="button-primary">Explore my work <ArrowRight size={17}/></a>
              <a href="#contact" className="button-quiet">Get in touch <ArrowUpRight size={16}/></a>
            </div>
            <div className="hero-meta">
              <span><MapPin size={15}/> India</span>
              <span className="meta-divider"/>
              <span>React · Python · AI</span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="visual-card">
              <div className="visual-top"><span className="mono">DEVELOPER_PROFILE.ts</span><span className="window-dots"><i/><i/><i/></span></div>
              <div className="code-window">
                <div><span className="line-no">01</span><span className="code-purple">const</span> developer = {'{'}</div>
                <div><span className="line-no">02</span>&nbsp; name: <span className="code-green">'Ganta Purushotham'</span>,</div>
                <div><span className="line-no">03</span>&nbsp; role: <span className="code-green">'Full Stack Developer'</span>,</div>
                <div><span className="line-no">04</span>&nbsp; frontend: [<span className="code-green">'React'</span>, <span className="code-green">'TypeScript'</span>],</div>
                <div><span className="line-no">05</span>&nbsp; backend: [<span className="code-green">'Python'</span>, <span className="code-green">'FastAPI'</span>],</div>
                <div><span className="line-no">06</span>&nbsp; exploring: <span className="code-green">'Applied AI'</span>,</div>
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
              <p>My work sits at the intersection of frontend engineering and backend development. I enjoy turning requirements into clear interfaces, connecting them to APIs, and improving the details that make applications dependable.</p>
              <p>I'm also building my skills in applied AI — especially practical ways to bring language models, retrieval and tool integrations into everyday software.</p>
              <p className="small-note">I value clean code, thoughtful collaboration and continuous learning.</p>
            </div>
            <div className="stat-grid">
              <div className="stat-card"><strong>4<span>+</span></strong><span>Years in software development*</span></div>
              <div className="stat-card"><strong>2</strong><span>Core areas: frontend + backend</span></div>
              <div className="stat-card wide-stat"><strong>2027</strong><span>Focused on building AI-enabled products</span></div>
            </div>
          </div>
          <p className="footnote">*Experience duration is an approximate profile summary. Confirm exact dates before publishing.</p>
        </section>

        <section id="skills" className="section-shell section-block">
          <div className="section-heading"><p className="mono section-index">02 / TOOLKIT</p><h2>Tools I work with<span className="gradient-text">.</span></h2><p className="section-subtitle">A practical toolkit for building across the stack.</p></div>
          <div className="skills-grid">
            {skills.map(({title, icon: Icon, items}) => <article className="skill-card" key={title}><div className="skill-icon"><Icon size={20}/></div><h3>{title}</h3><div className="tag-list">{items.map(item => <span className="skill-tag" key={item}>{item}</span>)}</div></article>)}
          </div>
        </section>

        <section id="experience" className="section-shell section-block">
          <div className="section-heading"><p className="mono section-index">03 / EXPERIENCE</p><h2>Where I've contributed<span className="gradient-text">.</span></h2></div>
          <div className="timeline">
            {experience.map((job) => <article className="timeline-item" key={job.company}><div className="timeline-marker"/><div className="timeline-content"><div className="experience-top"><div><h3>{job.role}</h3><p className="company-name">{job.company}</p></div><span className="date-pill">{job.period}</span></div><p className="experience-detail">{job.detail}</p><ul>{job.points.map(point => <li key={point}>{point}</li>)}</ul></div></article>)}
          </div>
        </section>

        <section id="projects" className="section-shell section-block">
          <div className="section-heading"><p className="mono section-index">04 / SELECTED WORK</p><h2>Things I'm building<span className="gradient-text">.</span></h2><p className="section-subtitle">A mix of professional contributions and hands-on learning projects.</p></div>
          <div className="projects-grid">
            {projects.map((project) => <article className={`project-card ${project.accent}`} key={project.number}>
              <div className="project-top"><span className="mono project-number">{project.number}</span><span className="project-arrow"><ArrowUpRight size={19}/></span></div>
              <p className="mono project-type">{project.type}</p><h3>{project.name}</h3><p className="project-description">{project.description}</p>
              <div className="tag-list">{project.tags.map(tag => <span className="skill-tag" key={tag}>{tag}</span>)}</div>
            </article>)}
          </div>
          <p className="footnote">Project descriptions are intentionally labelled by status. Add live demos, repository links and verified outcomes when available.</p>
        </section>

        <section className="section-shell section-block principles">
          <div className="principle-card"><Layers3 size={22}/><div><p className="mono section-index">HOW I APPROACH ENGINEERING</p><h2>Understand the problem.<br/>Build with purpose. <span className="gradient-text">Keep improving.</span></h2></div></div>
        </section>

        <section id="contact" className="section-shell section-block contact-section">
          <div className="contact-panel">
            <p className="mono section-index">05 / CONTACT</p><h2>Have a good problem<br/>to solve<span className="gradient-text">?</span></h2>
            <p className="section-subtitle">I'm interested in Full Stack, Python, React and applied AI opportunities. Reach out to start a conversation.</p>
            <a className="button-primary" href="mailto:YOUR_EMAIL@example.com"><Mail size={17}/> Email me <ArrowUpRight size={16}/></a>
            <div className="social-links">
              <a href="https://www.linkedin.com/in/YOUR-LINKEDIN/" target="_blank" rel="noreferrer"><Linkedin size={17}/> LinkedIn</a>
              <a href="https://github.com/YOUR-GITHUB" target="_blank" rel="noreferrer"><Github size={17}/> GitHub</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer-shell"><a href="#home" className="brand"><span className="brand-mark">PG</span><span>Ganta Purushotham<span className="text-emerald-300">.</span></span></a><p>Designed & built with React + TypeScript.</p><span className="mono">© {new Date().getFullYear()} PURUSHOTHAM GANTA</span></footer>
    </div>
  )
}

export default App
