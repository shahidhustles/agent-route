"use client";

import { useState } from "react";
import { PlayIcon } from "lucide-react";

import { DECK, DECK_NOTES, type StudioSlide } from "@/components/relay/mock-data";

const pad = (value: number) => String(value).padStart(2, "0");

/** The filmstrip, the slide on the stage, the presenter notes, and the one floating action. */
export function SlideViewer({
  slides = DECK,
  notes = DECK_NOTES,
}: {
  slides?: readonly StudioSlide[];
  notes?: string;
}) {
  const [index, setIndex] = useState(0);
  const active = slides[Math.min(index, slides.length - 1)];
  const filmstrip = slides.slice(0, 4);

  return (
    <div className="rs-stage">
      <div aria-label="Slides" className="rs-filmstrip" role="list">
        {filmstrip.map((slide, i) => (
          <div className="rs-film-item" data-active={i === index} key={slide.id} role="listitem">
            <button
              aria-label={`Slide ${slide.number}: ${slide.title}`}
              aria-pressed={i === index}
              className="rs-film-button"
              onClick={() => setIndex(i)}
              type="button"
            >
              <span className="rs-film-thumb" style={{ background: slide.artwork }}>
                <span className="rs-film-number">{slide.number}</span>
              </span>
            </button>
          </div>
        ))}
      </div>

      <div className="rs-slidearea">
        <div className="rs-slide-center">
          <article className="rs-slide" style={{ background: active.artwork }}>
            <div className="rs-slide-inner">
              <span aria-hidden="true" className="rs-slide-rule" />
              <h2 className="rs-slide-title">{active.title}</h2>
              <p className="rs-slide-subtitle">{active.subtitle}</p>
            </div>
            <span className="rs-slide-number">
              {active.number} / {pad(slides.length)}
            </span>
          </article>
        </div>

        <div className="rs-notes">
          <span className="rs-notes-label">Notes</span>
          <span className="rs-notes-text">{notes}</span>
        </div>

        <button className="rs-present" type="button">
          <PlayIcon size={12} strokeWidth={2} />
          Present
        </button>
      </div>
    </div>
  );
}
