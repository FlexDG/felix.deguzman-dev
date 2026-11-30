// Project detail modal

import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useModal } from '../hooks/useModal'
import { Cross } from './ProcessModal'
import pythonIcon from '../assets/icons/python.svg'
import pydanticIcon from '../assets/icons/pydantic.svg'
import pandasIcon from '../assets/icons/pandas.svg'
import sqliteIcon from '../assets/icons/sqlite.svg'
import claudeIcon from '../assets/icons/claude.svg'
import telegramIcon from '../assets/icons/telegram.svg'
import geminiIcon from '../assets/icons/googlegemini.svg'
import pytestIcon from '../assets/icons/pytest.svg'

const VIDEOS = `${import.meta.env.BASE_URL}videos/`

const PHONE = '(max-width: 767px), (max-height: 500px) and (pointer: coarse)'

const ICONS = {
  Python: pythonIcon,
  Pydantic: pydanticIcon,
  Pandas: pandasIcon,
  SQLite: sqliteIcon,
  Claude: claudeIcon,
  'Telegram Bot API': telegramIcon,
  Gemini: geminiIcon,
  pytest: pytestIcon,
}

function PlayMark() {
  return (
    <span data-pd="play-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M7 4.5v15a.8.8 0 0 0 1.22.68l12.1-7.5a.8.8 0 0 0 0-1.36L8.22 3.82A.8.8 0 0 0 7 4.5Z" />
      </svg>
    </span>
  )
}

function Demo({ video, name, open }) {
  const [phase, setPhase] = useState('idle')
  const [file] = useState(() =>
    video.phone && window.matchMedia(PHONE).matches ? video.phone : video.file,
  )
  const ref = useRef(null)

  const playing = phase === 'playing'
  const loading = phase === 'loading'

  useEffect(() => {
    if (!open) ref.current?.pause()
  }, [open])

  useEffect(() => {
    if (playing) ref.current?.focus({ preventScroll: true })
  }, [playing])

  const start = () => {
    const el = ref.current
    if (el.error) el.load()
    setPhase('loading')
    el.play().catch((err) => {
      setPhase(err.name === 'NotAllowedError' ? 'playing' : 'idle')
    })
  }

  return (
    <div data-pd="frame">
      <video
        ref={ref}
        src={`${VIDEOS}${file}`}
        poster={`${VIDEOS}${video.poster}`}
        aria-label={`${name} demo video`}
        controls={playing}
        tabIndex={playing ? 0 : -1}
        playsInline
        preload="none"
        onPlaying={() => setPhase('playing')}
        onError={() => setPhase('idle')}
      />

      {!playing && (
        <button
          type="button"
          data-pd="play"
          data-busy={loading ? '' : undefined}
          aria-busy={loading}
          onClick={start}
          aria-label={loading ? `Loading the ${name} video` : `Play the ${name} video`}
        >
          <PlayMark />
        </button>
      )}
    </div>
  )
}

export default function ProjectModal({ project, open, onClose, onClosed }) {
  const overlayRef = useRef(null)
  const cardRef = useRef(null)
  const closeRef = useRef(null)
  const id = useId()

  useModal({ open, overlayRef, shellRef: cardRef, focusRef: closeRef, onClose, onClosed })

  const { detail } = project

  return createPortal(
    <div
      data-pm="overlay"
      data-pd="overlay"
      ref={overlayRef}
      style={{ opacity: 0 }}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        data-pd="card"
        data-lenis-prevent=""
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-lead`}
        style={{ opacity: 0 }}
      >
        <header data-pd="head">
          <div>
            <p data-pd="label">{detail.kind}</p>
            <h3 id={`${id}-title`}>{project.name}</h3>
          </div>

          <button type="button" data-pm="close" ref={closeRef} onClick={onClose} aria-label="Close">
            <Cross />
          </button>
        </header>

        <div data-pd="body">
          <Demo video={detail.video} name={project.name} open={open} />

          <section data-pd="block">
            <h4 data-pd="label">Stack</h4>
            <ul data-pd="stack" role="list">
              {detail.stack.map((tool) => (
                <li key={tool} data-pd="chip" data-bare={ICONS[tool] ? undefined : ''}>
                  {ICONS[tool] && <img src={ICONS[tool]} alt="" aria-hidden="true" />}
                  {tool}
                </li>
              ))}
            </ul>
          </section>

          <p data-pd="lead" id={`${id}-lead`}>
            {detail.body}
          </p>

          <section data-pd="block">
            <h4 data-pd="label">How it works</h4>
            <ol data-pd="flow" role="list">
              {detail.steps.map((step, i) => (
                <li key={step.title} data-pd="step">
                  <span data-pd="index" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h5>{step.title}</h5>
                    <p>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section data-pd="outcome">
            <h4 data-pd="label">Outcome</h4>
            <p>{detail.outcome}</p>
          </section>
        </div>
      </div>
    </div>,
    document.body,
  )
}
