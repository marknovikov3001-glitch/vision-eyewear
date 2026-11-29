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
  const dr = useRef(null)
  const a1 = useRef(null)
  const a2 = useRef(null)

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
        const changed = store.explorerOpen !== showExplorer
        store.explorerOpen = showExplorer

        if (changed) setExplorerOpen(showExplorer)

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
