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
