import type { ReactNode } from "react";

import { STEPS, type StudioStep } from "@/components/relay/mock-data";

export function StudioUserMessage({ text }: { text: string }) {
  return <div className="rs-user">{text}</div>;
}

/** A quiet timeline: one hairline, a small dot per step, and mono labels. */
export function StudioSteps({ steps = STEPS }: { steps?: readonly StudioStep[] }) {
  return (
    <ol className="rs-steps">
      {steps.map((step) => (
        <li className="rs-step" key={step.id}>
          <span aria-hidden="true" className="rs-step-dot" />
          <span className="rs-step-label">{step.label}</span>
          <span className="rs-step-text">{step.text}</span>
        </li>
      ))}
    </ol>
  );
}

/** Suggested next actions for the artifact above. Flat paper chips, one hairline each. */
export function StudioFollowUps({ items }: { items: readonly string[] }) {
  return (
    <div aria-label="Suggested follow-ups" className="rs-followups" role="group">
      {items.map((item) => (
        <button className="rs-chip" key={item} type="button">
          {item}
        </button>
      ))}
    </div>
  );
}

export function StudioAssistantMessage({
  text,
  steps,
  followUps,
  children,
}: {
  text: string;
  steps?: readonly StudioStep[];
  followUps?: readonly string[];
  /** The artifact card, which sits under the reply. */
  children?: ReactNode;
}) {
  return (
    <div className="rs-assistant">
      <p className="rs-assistant-text">{text}</p>
      <StudioSteps steps={steps} />
      {children ? <div className="rs-assistant-artifact">{children}</div> : null}
      {followUps?.length ? <StudioFollowUps items={followUps} /> : null}
    </div>
  );
}
