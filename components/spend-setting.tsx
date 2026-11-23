"use client";

import { useState } from "react";
import { toast } from "sonner";

import { api, money, type Status } from "@/lib/api";

/**
 * Sidebar spend line: what the backend has spent of its Command Code cap, with the cap editable in place.
 * The cap is what stops live calls; lowering it below the spend stops them, raising it lets them back on.
 */
export function SpendSetting({ status, refresh }: { status: Status | null; refresh: () => void }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  if (!status) return null;
  const next = Number(value);
  const valid = value.trim() !== "" && Number.isFinite(next) && next > 0 && next !== status.cap_usd;
  const apply = async () => {
    setSaving(true);
    try {
      await api("settings", { max_usd: next });
      setEditing(false);
      toast.success(`Spend cap set to ${money(next)}`);
      refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not change the cap.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="sidebar-spend">
      <p className="section-label">Spend</p>
      {editing ? (
        <div className="spend-edit">
          <input
            aria-label="Spend cap in USD"
            autoFocus
            inputMode="decimal"
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && valid && !saving) void apply();
              if (e.key === "Escape") setEditing(false);
            }}
            value={value}
          />
          <button className="spend-button" disabled={!valid || saving} onClick={() => void apply()} type="button">
            Set
          </button>
          <button className="spend-button ghost" disabled={saving} onClick={() => setEditing(false)} type="button">
            Cancel
          </button>
        </div>
      ) : (
        <button
          className="spend-line"
          onClick={() => {
            setValue(String(status.cap_usd));
            setEditing(true);
          }}
          title="Change the spend cap"
          type="button"
        >
          <span>
            {money(status.spent_usd)} spent of {money(status.cap_usd)} cap
          </span>
          <span className="spend-line-hint">edit</span>
        </button>
      )}
    </div>
  );
}
