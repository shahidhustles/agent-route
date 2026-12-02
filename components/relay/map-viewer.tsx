import { MAP, type MapSite } from "@/components/relay/mock-data";

/** Place names sit in the map field rather than the data layer. Positions are percentages. */
const PLACES = [
  { name: "Sintra", left: "53%", top: "30%", tone: "place" },
  { name: "Setúbal", left: "84%", top: "79%", tone: "place" },
  { name: "Rio Tejo", left: "75%", top: "57.4%", tone: "water" },
] as const;

/** The coastline and the estuary. Pins are HTML, so they stay round when the SVG stretches. */
function MapArtwork() {
  return (
    <svg
      aria-hidden="true"
      className="rs-map-svg"
      preserveAspectRatio="none"
      viewBox="0 0 1000 760"
    >
      <rect fill="var(--map-water)" height="760" width="1000" />

      <g stroke="var(--map-grid)" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {[125, 250, 375, 500, 625, 750, 875].map((x) => (
          <line key={`v${x}`} x1={x} x2={x} y1="0" y2="760" />
        ))}
        {[95, 190, 285, 380, 475, 570, 665].map((y) => (
          <line key={`h${y}`} x1="0" x2="1000" y1={y} y2={y} />
        ))}
      </g>

      {/* North bank: the Sintra coast down to the estuary mouth. */}
      <path
        d="M 268 0 C 250 60 240 102 226 152 C 213 198 200 238 202 282 C 205 324 218 352 244 380 C 320 396 430 402 560 396 C 740 388 880 388 1000 394 L 1000 0 Z"
        fill="var(--map-land)"
        stroke="var(--map-coast)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />

      {/* South bank: the Setúbal peninsula across the water. */}
      <path
        d="M 208 452 C 330 474 470 480 620 470 C 780 460 880 468 1000 476 L 1000 760 L 320 760 C 264 660 226 556 208 452 Z"
        fill="var(--map-land)"
        stroke="var(--map-coast)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />

      {/* A second, brighter pass on the waterline only. */}
      <path
        d="M 202 282 C 205 324 218 352 244 380 C 320 396 430 402 560 396 C 740 388 880 388 1000 394"
        fill="none"
        stroke="var(--map-coast-lit)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M 208 452 C 330 474 470 480 620 470 C 780 460 880 468 1000 476"
        fill="none"
        stroke="var(--map-coast-lit)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export type MapViewerProps = {
  sites?: readonly MapSite[];
  /** `light` is the flat legacy panel; the studio stage is dark. */
  tone?: "dark" | "light";
  chrome?: boolean;
};

/** The dark map: six numbered sites, the estuary, a compass, a scale, and the access notes. */
export function MapViewer({ sites = MAP.sites, tone = "dark", chrome = true }: MapViewerProps) {
  return (
    <div className="rs-map-stage" data-tone={tone}>
      <div className="rs-map-canvas">
        <MapArtwork />

        {PLACES.map((place) => (
          <span
            className="rs-map-place"
            data-tone={place.tone}
            key={place.name}
            style={{ left: place.left, top: place.top }}
          >
            {place.name}
          </span>
        ))}

        <span className="rs-map-city" style={{ left: "52%", top: "53.4%" }}>
          Lisbon
        </span>

        {sites.map((site, i) => (
          <div
            className="rs-map-pin"
            key={site.id}
            style={{ left: `${(site.x / 1000) * 100}%`, top: `${(site.y / 760) * 100}%` }}
          >
            <span className="rs-map-dot">{i + 1}</span>
            <span className="rs-map-name">{site.name}</span>
          </div>
        ))}

        {chrome ? (
          <>
            <span aria-hidden="true" className="rs-map-compass">
              <span>N</span>
            </span>
            <span className="rs-map-scale">
              <span aria-hidden="true" />
              5 km
            </span>
          </>
        ) : null}
      </div>

      {chrome ? (
        <div className="rs-map-legend">
          <p className="rs-map-legend-label">Access notes</p>
          <div className="rs-map-legend-grid">
            {sites.map((site, i) => (
              <div className="rs-map-note" key={site.id}>
                <span className="rs-map-note-n">{i + 1}</span>
                <span>{site.note}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
