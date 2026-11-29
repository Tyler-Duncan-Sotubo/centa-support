"use client";

import { useState, useTransition } from "react";

import { startSessionAction } from "./actions";

export type Grant = {
  id: string;
  reason: string;
  companyName: string;
  accountEmail: string;
  requestedAt: string;
  sessionExpiresAt: string | null;
  status: "pending" | "active" | "ended" | "expired" | "denied" | "revoked";
};

const STATUS: Record<Grant["status"], { label: string; className: string }> = {
  pending: { label: "Waiting for approval", className: "bg-warning-soft text-warning-ink" },
  active: { label: "Approved", className: "bg-success-soft text-success-ink" },
  ended: { label: "Ended", className: "bg-fill text-ink-2" },
  expired: { label: "Not answered", className: "bg-fill text-ink-2" },
  denied: { label: "Declined", className: "bg-danger-soft text-danger" },
  revoked: { label: "Ended by the company", className: "bg-danger-soft text-danger" },
};

const format = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  }).format(new Date(iso));

function StartSession({ grantId }: { grantId: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            const result = await startSessionAction(grantId);
            if (result?.error) setError(result.error);
          })
        }
        className="rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
      >
        {pending ? "Starting…" : "Start session"}
      </button>
      {error ? <p className="text-[13px] text-danger">{error}</p> : null}
    </div>
  );
}

/** Your requests, newest first, with a way into the ones approved. */
export function GrantsList({ grants }: { grants: Grant[] }) {
  return (
    <section className="rounded-2xl border border-line-soft bg-white p-5 sm:p-6" aria-labelledby="grants-heading">
      <h2 id="grants-heading" className="text-base font-semibold">
        Your requests
      </h2>
      {grants.length === 0 ? (
        <p className="mt-3 text-sm text-ink-3">You haven’t asked any company for access yet.</p>
      ) : (
        <ul className="mt-3 flex flex-col divide-y divide-line-faint">
          {grants.map((grant) => (
            <li key={grant.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{grant.companyName}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold ${STATUS[grant.status].className}`}>
                    {STATUS[grant.status].label}
                  </span>
                </div>
                <p className="mt-1 break-words text-sm text-ink-2">{grant.reason}</p>
                <p className="mt-1 text-[13px] text-ink-3">
                  Asked {grant.accountEmail} on {format(grant.requestedAt)}
                  {grant.status === "active" && grant.sessionExpiresAt
                    ? `. Approved until ${format(grant.sessionExpiresAt)}`
                    : ""}
                </p>
              </div>
              {grant.status === "active" ? <StartSession grantId={grant.id} /> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
