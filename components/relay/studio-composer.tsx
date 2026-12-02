import { ArrowUpIcon, ChevronDownIcon } from "lucide-react";

export type StudioComposerProps = {
  agentOn?: boolean;
  model?: string;
  note?: string;
};

/** One raised paper surface: the textarea, the agent switch, the model, and the one clay action. */
export function StudioComposer({
  agentOn = true,
  model = "Balanced",
  note = "AI can make mistakes. Check important details.",
}: StudioComposerProps) {
  return (
    <div className="rs-composer-wrap">
      <div className="rs-composer">
        <textarea
          aria-label="Message Relay"
          className="rs-composer-input"
          placeholder="Message Relay"
          rows={1}
        />
        <div className="rs-composer-row">
          <button
            aria-checked={agentOn}
            className="rs-agent-toggle"
            role="switch"
            type="button"
          >
            <span className="rs-toggle-track" data-on={agentOn}>
              <span className="rs-toggle-knob" />
            </span>
            Agent
          </button>
          <span className="rs-model">
            {model}
            <ChevronDownIcon size={13} strokeWidth={1.6} />
          </span>
          <button aria-label="Send message" className="rs-send" type="button">
            <ArrowUpIcon size={16} strokeWidth={2} />
          </button>
        </div>
      </div>
      <p className="rs-composer-note">{note}</p>
    </div>
  );
}
