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
