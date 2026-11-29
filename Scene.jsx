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
