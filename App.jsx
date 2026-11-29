import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Scene from './Scene.jsx'
import Boundary from './Boundary.jsx'
import { store, RM } from './store.js'
import { WIN } from './config.js'

gsap.registerPlugin(ScrollTrigger)

const PARTS = [
  { id: 'frame', name: 'FRAME', description: 'Main structure' },
  { id: 'lenses', name: 'LENSES', description: 'Optical elements' },
  { id: 'hinge', name: 'HINGE', description: 'Precision joint' },
  { id: 'temple', name: 'TEMPLES', description: 'Side arms' },
  { id: 'nosepads', name: 'NOSE PADS', description: 'Comfort fit' }
]

const hasGL = () => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

function Loader() {
  const { progress, active, errors } = useProgress()
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    if (!active && progress >= 100) setSeen(true)
  }, [active, progress])

  const msg = errors.length
    ? '3D ASSETS UNAVAILABLE'
    : seen
      ? ''
      : `LOADING ${Math.round(progress)}`

  return (
    <>
      <div id="bar" style={{ width: progress + '%', opacity: seen ? 0 : 1 }} />
      <div id="st">{msg}</div>
    </>
  )
}

export default function App() {
  const dr = useRef()
  const a1 = useRef()
  const a2 = useRef()

  const [gl] = useState(hasGL)
  const [explorerOpen, setExplorerOpen] = useState(false)
  const [activePart, setActivePart] = useState('frame')

  useEffect(() => {
    store.an = [a1.current, a2.current]
    store.activePart = 'frame'
    store.explorerOpen = false

    const ctx = gsap.context(() => {
      const upd = (s) => {
        store.target = s.progress

        const showExplorer = s.progress > 0.72 && s.progress < 0.865

        // Scene.jsx reads this shared flag to switch from scroll animation
        // to the component explorer's fixed camera and absolute part views.
        if (store.explorerOpen !== showExplorer) {
          store.explorerOpen = showExplorer
          setExplorerOpen(showExplorer)
        }

        document.body.classList.toggle('explorer-active', showExplorer)

        if (dr.current) {
          dr.current.style.display = showExplorer ? 'block' : 'none'
        }
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#sp',
          start: 'top top',
          end: 'bottom bottom',
          scrub: RM ? true : 0.6,
          onUpdate: upd,
          onRefresh: upd
        }
      })

      const y = RM ? 0 : 5

      WIN.forEach(([selector, start, end, outStart, outEnd]) => {
        if (end > start) {
          tl.fromTo(
            selector,
            { autoAlpha: 0, yPercent: y },
            {
              autoAlpha: 1,
              yPercent: 0,
              duration: end - start,
              ease: 'power2.out'
            },
            start
          )
        }

        if (outEnd <= 1) {
          tl.to(
            selector,
            {
              autoAlpha: 0,
              yPercent: -y,
              duration: outEnd - outStart,
              ease: 'power2.in'
            },
            outStart
          )
        }
      })

      tl.set({}, {}, 1)
    })

    document.fonts?.ready.then(() => ScrollTrigger.refresh())

    let lx = 0

    const move = (e) => {
      if (store.dn) {
        store.drag += (e.clientX - lx) * 0.012
        lx = e.clientX
      }
    }

    const up = () => {
      store.dn = false
      if (dr.current) dr.current.style.cursor = 'grab'
    }

    const down = (e) => {
      store.dn = true
      lx = e.clientX
      if (dr.current) dr.current.style.cursor = 'grabbing'
    }

    const el = dr.current
    el?.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)

    return () => {
      ctx.revert()
      el?.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      document.body.classList.remove('explorer-active')
      store.explorerOpen = false
    }
  }, [])

  const choosePart = (id) => {
    setActivePart(id)
    store.activePart = id
    store.drag = 0
  }

  const toEnd = () => {
    window.scrollTo({
      top: (document.documentElement.scrollHeight - window.innerHeight) * 0.96,
      behavior: RM ? 'auto' : 'smooth'
    })
  }

  const activeIndex = PARTS.findIndex((part) => part.id === activePart)

  return (
    <>
      <div id="explorer-bg" className={explorerOpen ? 'is-open' : ''} />
      <div id="sp" />

      <div id="A">
        <div className="hl" id="h0">
          <h1 style={{ '--fs': '19vw' }}>VISION.</h1>
        </div>

        <div className="hl tl" id="h1">
          <h2 style={{ '--fs': '11.5vw' }}>PERCEPTION<br />IS EVERY&shy;<br />THING.</h2>
        </div>

        <div className="hl br" id="h3">
          <h2 style={{ '--fs': '10vw' }}>ENGINEERED<br />FOR<br />PERSPECTIVE.</h2>
        </div>

        <div className="hl c" id="h4">
          <h2 style={{ '--fs': '10vw' }}>CHANGE YOUR<br />PERSPECTIVE.</h2>
        </div>
      </div>

      <Boundary fallback={<p className="msg">WEBGL IS UNAVAILABLE ON THIS DEVICE.</p>}>
        {gl ? (
          <Canvas
            className="cv"
            dpr={[1, 1.75]}
            camera={{ fov: 35, position: [0, 0, 9], near: 0.1, far: 100 }}
            gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 2,
              pointerEvents: 'none',
              touchAction: 'pan-y'
            }}
          >
            <Scene />
          </Canvas>
        ) : (
          <p className="msg">WEBGL IS UNAVAILABLE ON THIS DEVICE.</p>
        )}
      </Boundary>

      <div id="dr" ref={dr} />

      <div id="B">
        <div className="hl br" id="h2">
          <h2 style={{ '--fs': '12vw' }}>SEE WHAT<br />OTHERS<br />DON’T.</h2>
        </div>

        <div className="sm" id="s0">BEYOND SIGHT.</div>

        <div className="sm" id="s1">
          <b>001 / THE HUMAN EYE</b>
          To see is to interpret. Every frame is a decision about what the world becomes.
        </div>

        <div className="sm" id="s2">
          <b>002 / BEYOND THE ORDINARY</b>
          Structure, scale and silence. Looking, treated as sculpture.
        </div>

        <div className="sm" id="s3">
          <b>003 / PRODUCT EXPLORATION</b>
          Select a component. Look closer.
        </div>

        <button id="cta" onClick={toEnd}>EXPLORE VISION →</button>

        <div className="sm" id="s4">VISION © 2026<b>BEYOND SIGHT.</b></div>
      </div>

      <aside
        id="parts-menu"
        className={explorerOpen ? 'is-open' : ''}
        aria-label="Explore eyewear components"
      >
        <div className="parts-kicker">
          <span>PRODUCT / 001</span>
          <span>COMPONENTS</span>
        </div>

        <div className="parts-list">
          {PARTS.map((part, index) => (
            <button
              key={part.id}
              type="button"
              className={`part-button${activePart === part.id ? ' active' : ''}`}
              onClick={() => choosePart(part.id)}
              aria-pressed={activePart === part.id}
            >
              <span className="part-marker"><i /></span>
              <span className="part-copy">
                <strong>{part.name}</strong>
                <small>{part.description}</small>
              </span>
              <span className="part-number">0{index + 1}</span>
            </button>
          ))}
        </div>

        <div className="parts-footer">
          <span>0{Math.max(0, activeIndex + 1)} / 05</span>
          <span>SELECT TO INSPECT</span>
        </div>
      </aside>

      <div className="an l" ref={a1}>
        <i /><u /><span>FRAME<b>A single line of thought, drawn in space.</b></span>
      </div>

      <div className="an r" ref={a2}>
        <i /><u /><span>LENSES<b>A window onto another point of view.</b></span>
      </div>

      <div className="cor" style={{ top: 'calc(14px + env(safe-area-inset-top,0px))', left: 14 }}>
        VISION / 001
      </div>

      <div className="cor" style={{ top: 'calc(14px + env(safe-area-inset-top,0px))', right: 14, textAlign: 'right' }}>
        DESIGNED TO SEE DIFFERENTLY
      </div>

      <div className="cor" style={{ bottom: 'calc(14px + env(safe-area-inset-bottom,0px))', left: 14 }}>
        EXPLORE THE EXPERIENCE
      </div>

      <div className="cor" style={{ bottom: 'calc(14px + env(safe-area-inset-bottom,0px))', right: 14, textAlign: 'right' }}>
        SCROLL TO DISCOVER
      </div>

      <Loader />
    </>
  )
}
