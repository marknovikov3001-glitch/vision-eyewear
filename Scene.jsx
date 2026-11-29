import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import Boundary from './Boundary.jsx'
import { GLASSES, PROPS, GK, PART_VIEWS } from './config.js'
import { store, RM, kf, ease, clamp } from './store.js'

const PARALLEL = 3

useGLTF.preload(GLASSES)

function CursorTracker() {
  const gl = useThree((s) => s.gl)

  useEffect(() => {
    const canvas = gl.domElement

    const update = (event) => {
      const rect = canvas.getBoundingClientRect()
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom

      if (!inside) {
        store.cursor.x = 0
        store.cursor.y = 0
        return
      }

      store.cursor.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      store.cursor.y = 1 - ((event.clientY - rect.top) / rect.height) * 2
    }

    const reset = () => {
      store.cursor.x = 0
      store.cursor.y = 0
    }

    window.addEventListener('pointermove', update, { passive: true })
    window.addEventListener('blur', reset)

    return () => {
      window.removeEventListener('pointermove', update)
      window.removeEventListener('blur', reset)
      reset()
    }
  }, [gl])

  return null
}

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
    const menuOpen = store.explorerOpen

    // In the component explorer, keep the camera directly in front of
    // the glasses. Outside the explorer, restore the original scroll path.
    const targetX = menuOpen ? 0 : Math.sin(p * 5) * 0.8
    const targetY = menuOpen ? 0 : Math.cos(p * 3.2) * 0.35
    const targetZ = menuOpen ? 9 : 9 - 1.4 * Math.sin(p * Math.PI)

    if (RM) {
      camera.position.set(targetX, targetY, targetZ)
    } else {
      const cameraSpeed = menuOpen ? 7 : 9
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x, targetX, cameraSpeed, dt
      )
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y, targetY, cameraSpeed, dt
      )
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z, targetZ, cameraSpeed, dt
      )
    }

    camera.lookAt(0, 0, 0)
    store.ax = Math.min(1, size.width / size.height)

    // Keep the chosen manual orientation while the explorer is open.
    // Outside the explorer, let the old scroll interaction settle naturally.
    if (!store.dn && !store.explorerOpen) {
      store.drag *= Math.pow(0.992, dt * 60)
    }
  })

  return null
}

const V = new THREE.Vector3()
const VIEW_FOCUS = new THREE.Vector3()
const VIEW_EULER = new THREE.Euler(0, 0, 0, 'XYZ')
const VIEW_QUATERNION = new THREE.Quaternion()

function dampAngle(current, target, smoothing, dt) {
  const delta = THREE.MathUtils.euclideanModulo(
    target - current + Math.PI,
    Math.PI * 2
  ) - Math.PI

  return current + delta * (1 - Math.exp(-smoothing * dt))
}

const ANCHORS = [
  new THREE.Vector3(-0.46, 0.02, 0),
  new THREE.Vector3(0.14, -0.03, 0)
]

function Glasses({ onReady }) {
  const ref = useRef()
  const viewRef = useRef()
  const rv = useRef(RM ? 1 : 0)

  useFrame(({ clock, camera }, dt) => {
    const g = ref.current
    const viewGroup = viewRef.current
    if (!g || !viewGroup) return

    const p = store.p
    const ax = store.ax
    const t = RM ? 0 : clock.elapsedTime
    const menuOpen = store.explorerOpen

    rv.current = Math.min(
      1,
      rv.current + Math.min(dt, 0.05) * 0.9
    )

    // Scroll transforms are used during the story. In the explorer,
    // bring the complete glasses group to a consistent centered pose.
    const targetPosition = menuOpen
      ? [0, 0, 0]
      : [
          kf(p, GK.x) * ax,
          kf(p, GK.y) + Math.sin(t * 0.8) * 0.06,
          0
        ]

    const targetScale = menuOpen
      ? 3.2 * Math.max(0.6, ax)
      : kf(p, GK.s) * Math.max(0.6, ax) *
        (0.8 + 0.2 * ease(rv.current))

    const targetParentRotation = menuOpen
      ? [0, 0, 0]
      : [
          Math.sin(p * 9) * 0.12,
          kf(p, GK.r) + store.drag + Math.sin(t * 0.6) * 0.12,
          0
        ]

    if (RM) {
      g.position.set(...targetPosition)
      g.scale.setScalar(targetScale)
      g.rotation.set(...targetParentRotation)
    } else {
      const transformSpeed = menuOpen ? 7 : 10

      g.position.x = THREE.MathUtils.damp(
        g.position.x, targetPosition[0], transformSpeed, dt
      )
      g.position.y = THREE.MathUtils.damp(
        g.position.y, targetPosition[1], transformSpeed, dt
      )
      g.position.z = THREE.MathUtils.damp(
        g.position.z, targetPosition[2], transformSpeed, dt
      )

      const nextScale = THREE.MathUtils.damp(
        g.scale.x, targetScale, transformSpeed, dt
      )
      g.scale.setScalar(nextScale)

      g.rotation.x = dampAngle(
        g.rotation.x, targetParentRotation[0], transformSpeed, dt
      )
      g.rotation.y = dampAngle(
        g.rotation.y, targetParentRotation[1], transformSpeed, dt
      )
      g.rotation.z = dampAngle(
        g.rotation.z, targetParentRotation[2], transformSpeed, dt
      )
    }

    // Every menu item is an absolute target orientation.
    // Manual dragging is a separate offset layered on top of that target.
    // App.jsx resets store.drag to zero whenever a new part is selected.
    const view = menuOpen
      ? (PART_VIEWS[store.activePart] || PART_VIEWS.frame)
      : PART_VIEWS.frame

    const baseRotation = view.rotation || [0, 0, 0]
    const dragOffset = menuOpen ? store.drag : 0

    VIEW_EULER.set(
      baseRotation[0] || 0,
      (baseRotation[1] || 0) + dragOffset,
      baseRotation[2] || 0,
      'XYZ'
    )
    VIEW_QUATERNION.setFromEuler(VIEW_EULER)

    const speed = menuOpen ? 7.5 : 5.5

    if (RM) {
      viewGroup.quaternion.copy(VIEW_QUATERNION)
      viewGroup.scale.setScalar(view.zoom)
    } else {
      // Quaternion interpolation avoids Euler-angle flips and always moves
      // from the current pose to the selected absolute pose by the short path.
      viewGroup.quaternion.slerp(
        VIEW_QUATERNION,
        1 - Math.exp(-speed * dt)
      )

      const zoom = THREE.MathUtils.damp(
        viewGroup.scale.x,
        view.zoom,
        speed,
        dt
      )
      viewGroup.scale.setScalar(zoom)

      const target = view.target || [0, 0, 0]
      VIEW_FOCUS
        .set(target[0], target[1], target[2])
        .multiplyScalar(zoom)
        .applyQuaternion(viewGroup.quaternion)
        .negate()

      viewGroup.position.lerp(
        VIEW_FOCUS,
        1 - Math.exp(-speed * dt)
      )
    }

    if (RM) {
      const target = view.target || [0, 0, 0]
      VIEW_FOCUS
        .set(target[0], target[1], target[2])
        .multiplyScalar(view.zoom)
        .applyQuaternion(viewGroup.quaternion)
        .negate()
      viewGroup.position.copy(VIEW_FOCUS)
    }

    g.updateMatrixWorld(true)

    const o = ease(
      clamp(p < 0.78 ? (p - 0.72) / 0.05 : (0.86 - p) / 0.04)
    )

    store.an.forEach((el, i) => {
      if (!el) return
      el.style.opacity = o

      if (o > 0) {
        V.copy(ANCHORS[i])
        g.localToWorld(V)
        V.project(camera)

        el.style.left = (V.x * 0.5 + 0.5) * innerWidth + 'px'
        el.style.top = (-V.y * 0.5 + 0.5) * innerHeight + 'px'
      }
    })
  })

  return (
    <group ref={ref}>
      <group ref={viewRef}>
        <Model url={GLASSES} onReady={onReady} />
      </group>
    </group>
  )
}

function Prop({ o, onReady }) {
  const ref = useRef()
  const rv = useRef(RM ? 1 : 0)
  const wasVisible = useRef(false)
  const entryStart = useRef(0)
  const pointerSmooth = useRef({ x: 0, y: 0 })

  useFrame(({ clock }, dt) => {
    const g = ref.current
    if (!g) return

    rv.current = Math.min(
      1,
      rv.current + Math.min(dt, 0.05) * 1.1
    )

    const p = store.p
    const d = o.at - p
    const a = Math.abs(d)
    const visible = a < 0.2

    g.visible = visible

    if (!visible) {
      wasVisible.current = false
      return
    }

    const now = clock.elapsedTime
    const t = RM ? 0 : now

    if (!wasVisible.current) {
      entryStart.current = now
      wasVisible.current = true
    }

    const elapsed = RM ? 1 : Math.max(0, now - entryStart.current)

    const entryScale = RM
      ? 1
      : 1 + 0.14 * Math.exp(-4.2 * elapsed) * Math.cos(elapsed * 12)

    const entryLift = RM
      ? 0
      : 0.1 * Math.exp(-4 * elapsed) * Math.sin(elapsed * 11)

    const floating = o.float || {}
    const amount = floating.amount || 0
    const speed = floating.speed || 0.6
    const phase = floating.phase || 0

    const floatY = RM
      ? 0
      : Math.sin(t * speed + phase) * amount

    const floatX = RM
      ? 0
      : Math.cos(t * speed * 0.7 + phase) * amount * 0.28

    const floatZ = RM
      ? 0
      : Math.sin(t * speed * 0.8 + phase) * amount * 0.2

    const f = Math.min(1, ease(1 - a / 0.2))

    g.position.set(
      o.x * store.ax + floatX,
      d * 16 * o.spd + floatY + entryLift,
      o.z + floatZ
    )

    g.scale.setScalar(
      o.size *
      Math.max(0.6, store.ax) *
      f *
      ease(rv.current) *
      entryScale
    )

    pointerSmooth.current.x = THREE.MathUtils.damp(
      pointerSmooth.current.x,
      RM ? 0 : store.cursor.x,
      5,
      dt
    )

    pointerSmooth.current.y = THREE.MathUtils.damp(
      pointerSmooth.current.y,
      RM ? 0 : store.cursor.y,
      5,
      dt
    )

    const anim = o.anim
    const animSpeed = anim?.speed || speed

    const animX = RM || !anim
      ? 0
      : Math.sin(t * animSpeed) * (anim.x || 0)

    const animY = RM || !anim
      ? 0
      : Math.sin(t * animSpeed * 0.8) * (anim.y || 0)

    const animZ = RM || !anim
      ? 0
      : Math.sin(t * animSpeed * 0.65) * (anim.z || 0)

    const power = RM ? 0 : (o.cursor || 0)
    const cursorYaw = pointerSmooth.current.x * power
    const cursorPitch = pointerSmooth.current.y * power * 0.65

    g.rotation.set(
      (o.rx || 0) + animX - cursorPitch,
      (o.ry || 0) + animY + cursorYaw,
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
      <CursorTracker />

      <hemisphereLight args={[0xffffff, 0xb8b8b8, 0.9]} />
      <directionalLight position={[4, 6, 6]} intensity={2.4} />
      <directionalLight position={[-6, 2, -4]} intensity={1.4} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={4} position={[0, 5, -5]} scale={[10, 4, 1]} />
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
