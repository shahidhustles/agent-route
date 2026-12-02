/**
 * The scene, drawn rather than rendered: an isometric shelf block with the pool cut into the top
 * face, the basin wall visible in section, and the water line marked. Stands in for the WebGL canvas
 * at screenshot time.
 *
 * Geometry is authored in a 1000x760 field; the viewBox crops in to that field's centre so the
 * shelf reads about a fifth larger than the raw drawing, and stays vertically centred on the stage.
 */
export function SceneArtwork() {
  return (
    <svg aria-hidden="true" className="rs-scene-svg" viewBox="76 68 848 644">
      <defs>
        <linearGradient id="scene-face-left" x1="0%" x2="0%" y1="0%" y2="100%">
          <stop offset="0" stopColor="var(--scene-left)" />
          <stop offset="100%" stopColor="var(--scene-left-lo)" />
        </linearGradient>
        <linearGradient id="scene-face-right" x1="0%" x2="0%" y1="0%" y2="100%">
          <stop offset="0" stopColor="var(--scene-right)" />
          <stop offset="100%" stopColor="var(--scene-right-lo)" />
        </linearGradient>
        <linearGradient id="scene-water" x1="18%" x2="82%" y1="0%" y2="100%">
          <stop offset="0" stopColor="var(--scene-water-hi)" />
          <stop offset="100%" stopColor="var(--scene-water-lo)" />
        </linearGradient>
        <filter height="200%" id="scene-soft" width="200%" x="-50%" y="-50%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>

      <ellipse
        cx="500"
        cy="640"
        fill="var(--scene-shadow)"
        filter="url(#scene-soft)"
        rx="292"
        ry="26"
      />

      {/* Two cut faces under the top plate. */}
      <path d="M140 330 L500 510 L500 630 L140 450 Z" fill="url(#scene-face-left)" />
      <path d="M860 330 L500 510 L500 630 L860 450 Z" fill="url(#scene-face-right)" />

      {/* Strata in the cut faces. */}
      <g stroke="var(--scene-strata)" strokeWidth="1.5">
        <path d="M140 384 L500 564" />
        <path d="M140 420 L500 600" />
        <path d="M860 384 L500 564" />
        <path d="M860 420 L500 600" />
      </g>

      {/* Top plate. */}
      <path d="M500 150 L860 330 L500 510 L140 330 Z" fill="var(--scene-top)" />
      <path
        d="M500 150 L860 330 L500 510 L140 330 Z"
        fill="none"
        stroke="var(--scene-edge)"
        strokeWidth="1.5"
      />

      {/* Surface grain. */}
      <g fill="var(--scene-grain)">
        <ellipse cx="270" cy="326" rx="26" ry="10" />
        <ellipse cx="330" cy="352" rx="12" ry="5" />
        <ellipse cx="726" cy="318" rx="20" ry="8" />
        <ellipse cx="686" cy="352" rx="10" ry="4" />
        <ellipse cx="596" cy="462" rx="16" ry="6" />
        <ellipse cx="404" cy="462" rx="13" ry="5" />
      </g>

      {/* The basin: stone rim, then water sitting below the plate. */}
      <path d="M500 258 L650 330 L500 402 L350 330 Z" fill="var(--scene-basin)" />
      <path d="M500 266 L642 330 L500 394 L358 330 Z" fill="url(#scene-water)" />
      <path
        d="M350 330 L500 402 L650 330 L650 340 L500 412 L350 340 Z"
        fill="var(--scene-wall)"
      />
      <path
        d="M500 258 L650 330 L500 402 L350 330 Z"
        fill="none"
        stroke="var(--scene-water-rim)"
        strokeWidth="1.5"
      />

      {/* Waterline across the pool. */}
      <line
        stroke="var(--scene-line)"
        strokeDasharray="7 6"
        strokeWidth="1.5"
        x1="362"
        x2="638"
        y1="330"
        y2="330"
      />

      {/* Sheen and two quiet ripples. */}
      <path d="M500 274 L626 330 L500 386 L374 330 Z" fill="var(--scene-water-sheen)" />
      <g fill="none" stroke="var(--scene-ripple)" strokeWidth="1.2">
        <path d="M452 330 Q476 321 500 330 Q524 339 548 330" />
        <path d="M478 352 Q500 344 522 352 Q544 360 566 352" />
      </g>

      <text
        fill="var(--scene-label)"
        fontFamily="var(--font-mono), ui-monospace, monospace"
        fontSize="11"
        letterSpacing="0.16em"
        textAnchor="middle"
        x="500"
        y="452"
      >
        WATER LINE
      </text>

      {/* Loose stones at the shelf edge. */}
      <g fill="var(--scene-stone)">
        <ellipse cx="228" cy="352" rx="18" ry="7" />
        <ellipse cx="262" cy="330" rx="9" ry="4" />
        <ellipse cx="762" cy="352" rx="14" ry="6" />
      </g>
    </svg>
  );
}

/** The dark scene stage with its orbit hint, reset control, and orientation gizmo. */
export function SceneViewer() {
  return (
    <div className="rs-scene-stage">
      <SceneArtwork />

      <span className="rs-scene-hint">Drag to orbit · scroll to zoom</span>

      <button className="rs-scene-reset" type="button">
        Reset view
      </button>

      <span aria-hidden="true" className="rs-scene-gizmo">
        <svg viewBox="0 0 56 56">
          <circle cx="28" cy="28" fill="none" r="20" stroke="var(--scene-gizmo-ring)" />
          <line stroke="var(--studio-clay)" strokeWidth="2" x1="28" x2="44" y1="28" y2="28" />
          <line stroke="var(--studio-sage)" strokeWidth="2" x1="28" x2="19" y1="28" y2="14" />
          <line stroke="var(--scene-gizmo-ring)" strokeWidth="2" x1="28" x2="28" y1="28" y2="44" />
          <circle cx="28" cy="28" fill="var(--scene-gizmo-hub)" r="2.5" />
        </svg>
      </span>
    </div>
  );
}
