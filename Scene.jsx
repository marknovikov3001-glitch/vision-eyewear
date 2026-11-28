
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import Boundary from './Boundary.jsx'
import { GLASSES, PROPS, GK } from './config.js'
import { store, RM, kf, ease, clamp } from './store.js'

const PARALLEL = 3

useGLTF.preload(GLASSES)

function Model({ url, onReady }) {
  const { scene } = useGLTF(url)
  const gl = useThree((s) => s.gl)
  const camera = useThree((s) => s.camera)
  const root = useThree((s) => s.scene)

  const k = useMemo(() => {
    const b = new THREE.Box3().setFromObject(scene)
    const z = b.getSize(new THREE.Vector3())

    scene.position.sub(b.getCenter(new THREE.Vector3()))

    console.log('[VISION] Model dimensions:', url, z)

    return 1 / Math.max(z.x, z.y, z.z, 1e-6)
  }, [scene, url])

  useEffect(() => {
    console.log('[VISION] Loaded:', url)

    try {
      scene.traverse((n) => {
        [].concat(n.material || []).forEach((m) => {
          for (const key in m) {
            const t = m[key]
            if (t && t.isTexture) gl.initTexture(t)
          }
        })
      })

      Promise.resolve(
        gl.compileAsync
          ? gl.compileAsync(scene, camera, root)
          : gl.compile(scene, camera, root)
      ).catch(() => {})
    } catch (e) {
      console.warn('[VISION] Warm-up skipped:', url, e)
    }

    onReady?.()
  }, [url])

  return (
    <group scale={k}>
      <primitive object={scene} />
    </group>
  )
}

function Rig() {
  useFrame(({ camera, size }, dt) => {
    store.p = RM
      ? store.target
      : THREE.MathUtils.damp(store.p, store.target, 5, dt)

    const p = store.p

    camera.position.set(
      Math.sin(p * 5) * .8,
      Math.cos(p * 3.2) * .35,
      9 - 1.4 * Math.sin(p * Math.PI)
    )

    camera.lookAt(0, 0, 0)
    store.ax = Math.min(1, size.width / size.height)

    if (!store.dn) store.drag *= Math.pow(.992, dt * 60)
  })

  return null
}

const V = new THREE.Vector3()

const ANCHORS = [
  new THREE.Vector3(-.46, .02, 0),
  new THREE.Vector3(.14, -.03, 0)
]

function Glasses({ onReady }) {
  const ref = useRef()
  const rv = useRef(RM ? 1 : 0)

  useFrame(({ clock, camera }, dt) => {
    const g = ref.current
    if (!g) return

    const p = store.p
    const ax = store.ax
    const t = RM ? 0 : clock.elapsedTime

    rv.current = Math.min(
      1,
      rv.current + Math.min(dt, .05) * .9
    )

    g.position.set(
      kf(p, GK.x) * ax,
      kf(p, GK.y) + Math.sin(t * .8) * .06,
      0
    )

    g.scale.setScalar(
      kf(p, GK.s) *
      Math.max(.6, ax) *
      (.8 + .2 * ease(rv.current))
    )

    g.rotation.set(
      Math.sin(p * 9) * .12,
      kf(p, GK.r) + store.drag + Math.sin(t * .6) * .12,
      0
    )

    g.updateMatrixWorld(true)

    const o = ease(
      clamp(p < .78 ? (p - .72) / .05 : (.86 - p) / .04)
    )

    store.an.forEach((el, i) => {
      if (!el) return

      el.style.opacity = o

      if (o > 0) {
        V.copy(ANCHORS[i])
        g.localToWorld(V)
        V.project(camera)

        el.style.left =
          (V.x * .5 + .5) * innerWidth + 'px'

        el.style.top =
          (-V.y * .5 + .5) * innerHeight + 'px'
      }
    })
  })

  return (
    <group ref={ref}>
      <Model url={GLASSES} onReady={onReady} />
    </group>
  )
}

function Prop({ o, onReady }) {
  const ref = useRef()
  const rv = useRef(RM ? 1 : 0)

  const wasVisible = useRef(false)
  const entryStart = useRef(0)

  const pointerSmooth = useRef({
    x: 0,
    y: 0
  })

  useFrame(({ clock, pointer }, dt) => {
    const g = ref.current
    if (!g) return

    rv.current = Math.min(
      1,
      rv.current + Math.min(dt, .05) * 1.1
    )

    const p = store.p
    const d = o.at - p
    const a = Math.abs(d)

    const visible = a < .2

    g.visible = visible

    if (!visible) {
      wasVisible.current = false
      return
    }

    const now = clock.elapsedTime
    const t = RM ? 0 : now

    // Запоминаем момент появления модели
    if (!wasVisible.current) {
      entryStart.current = now
      wasVisible.current = true
    }

    // Прогресс анимации появления
    const entry = RM
      ? 1
      : clamp((now - entryStart.current) / .85)

    // Мягкий перелёт и затухание
    const decay = Math.exp(-4.5 * entry)

    const bounce = RM
      ? 1
      : 1 + .075 *
        Math.sin(entry * Math.PI * 2) *
        decay

    const settle = RM
      ? 0
      : Math.sin(entry * Math.PI * 2) *
        Math.exp(-4 * entry) *
        .025

    // Параметры индивидуального движения
    const floating = o.float || {}

    const floatAmount = floating.amount || 0
    const floatSpeed = floating.speed || .6
    const phase = floating.phase || 0

    const floatY = RM
      ? 0
      : Math.sin(t * floatSpeed + phase) * floatAmount

    const floatX = RM
      ? 0
      : Math.cos(t * floatSpeed * .7 + phase) *
        floatAmount * .3

    const floatZ = RM
      ? 0
      : Math.sin(t * floatSpeed * .8 + phase) *
        floatAmount * .2

    // Положение с учётом парения и инерции
    g.position.set(
      o.x * store.ax + floatX,
      d * 16 * o.spd + floatY + settle,
      o.z + floatZ
    )

    // Плавное появление с небольшим overshoot
    const f = Math.min(1, ease(1 - a / .2))

    g.scale.setScalar(
      o.size *
      Math.max(.6, store.ax) *
      f *
      ease(rv.current) *
      bounce
    )

    // Плавное следование за курсором
    const targetX = RM ? 0 : pointer.x
    const targetY = RM ? 0 : pointer.y

    pointerSmooth.current.x = THREE.MathUtils.damp(
      pointerSmooth.current.x,
      targetX,
      3.5,
      dt
    )

    pointerSmooth.current.y = THREE.MathUtils.damp(
      pointerSmooth.current.y,
      targetY,
      3.5,
      dt
    )

    // Индивидуальные микродвижения
    const anim = o.anim
    const speed = anim?.speed || floatSpeed

    const animX = RM || !anim
      ? 0
      : Math.sin(t * speed) * (anim.x || 0)

    const animY = RM || !anim
      ? 0
      : Math.sin(t * speed * .8) * (anim.y || 0)

    const animZ = RM || !anim
      ? 0
      : Math.sin(t * speed * .65) * (anim.z || 0)

    // Реакция поворота на курсор
    const cursorPower = RM ? 0 : (o.cursor || 0)

    g.rotation.set(
      (o.rx || 0) +
        animX -
        pointerSmooth.current.y * cursorPower,

      (o.ry || 0) +
        animY +
        pointerSmooth.current.x * cursorPower,

      (o.rz || 0) + animZ
    )
  })

  return (
    <group ref={ref} visible={false}>
      <Model url={o.url} onReady={onReady} />
    </group>
  )
}

export default function Scene() {
  const [ready, setReady] = useState(false)
  const [started, setStarted] = useState([])
  const [done, setDone] = useState(0)

  const finish = () => setDone((v) => v + 1)

  useEffect(() => {
    if (
      !ready ||
      started.length - done >= PARALLEL ||
      started.length >= PROPS.length
    ) {
      return
    }

    const next = PROPS
      .map((_, i) => i)
      .filter((i) => !started.includes(i))
      .sort(
        (a, b) =>
          Math.abs(PROPS[a].at - store.target) -
          Math.abs(PROPS[b].at - store.target)
      )[0]

    if (next === undefined) return

    console.log('[VISION] Starting:', PROPS[next].url)

    setStarted((s) => [...s, next])
  }, [ready, started, done])

  return (
    <>
      <Rig />

      <hemisphereLight args={[0xffffff, 0xb8b8b8, .9]} />
      <directionalLight position={[4, 6, 6]} intensity={2.4} />
      <directionalLight position={[-6, 2, -4]} intensity={1.4} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={4}
          position={[0, 5, -5]}
          scale={[10, 4, 1]}
        />

        <Lightformer
          form="rect"
          intensity={2}
          position={[-5, 1, 2]}
          rotation-y={Math.PI / 2}
          scale={[3, 6, 1]}
        />

        <Lightformer
          form="rect"
          intensity={2}
          position={[5, 1, 2]}
          rotation-y={-Math.PI / 2}
          scale={[3, 6, 1]}
        />
      </Environment>

      <Boundary onError={() => setReady(true)}>
        <Suspense fallback={null}>
          <Glasses onReady={() => setReady(true)} />
        </Suspense>
      </Boundary>

      {started.map((i) => (
        <Boundary
          key={PROPS[i].url}
          onError={(e) => {
            console.error('[VISION] Failed:', PROPS[i].url, e)
            finish()
          }}
        >
          <Suspense fallback={null}>
            <Prop o={PROPS[i]} onReady={finish} />
          </Suspense>
        </Boundary>
      ))}
    </>
  )
}
