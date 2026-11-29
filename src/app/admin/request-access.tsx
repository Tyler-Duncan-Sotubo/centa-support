"use client";

import { useActionState, useEffect, useState, useTransition } from "react";

import { requestAccessAction, searchAccountHolders, type AccountHolder, type FormState } from "./actions";

const card = "rounded-2xl border border-line-soft bg-white p-5 sm:p-6";
const field =
  "mt-1.5 w-full rounded-lg border border-line px-3 py-2 text-[15px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

const ROLE: Record<AccountHolder["role"], string> = {
  hr_manager: "HR manager",
  super_admin: "super admin",
};

const nameOf = (holder: AccountHolder) =>
  [holder.firstName, holder.lastName].filter(Boolean).join(" ") || holder.email;

/** Find a company's HR manager (or super admin), and ask them with a reason. */
export function RequestAccess() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AccountHolder[]>([]);
  const [chosen, setChosen] = useState<AccountHolder | null>(null);
  const [searching, startSearch] = useTransition();
  const [state, action, pending] = useActionState<FormState, FormData>(requestAccessAction, {});

  useEffect(() => {
    if (chosen || query.trim().length < 2) return;
    const timer = setTimeout(() => {
      startSearch(async () => setResults(await searchAccountHolders(query)));
    }, 300);
    return () => clearTimeout(timer);
  }, [query, chosen]);

  return (
    <section className={card} aria-labelledby="request-heading">
      <h2 id="request-heading" className="text-base font-semibold">
        Ask a company for access
      </h2>

      {state.done ? (
        <p className="mt-3 rounded-lg bg-success-soft px-3 py-2 text-sm text-success-ink">
          Request sent. You’ll get an email when they answer, and it shows below.
        </p>
      ) : null}

      {chosen ? (
        <form action={action} className="mt-4 flex flex-col gap-4">
          <input type="hidden" name="accountUserId" value={chosen.accountUserId} />
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-tint px-3.5 py-3">
            <p className="text-sm">
              The email goes to <span className="font-semibold">{nameOf(chosen)}</span> ({chosen.email}),{" "}
              {ROLE[chosen.role] ?? "admin"} at <span className="font-semibold">{chosen.companyName}</span>. They’ll work
              as them.
            </p>
            <button
              type="button"
              onClick={() => setChosen(null)}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Change
            </button>
          </div>
          <label className="text-sm font-semibold">
            What you’ll do
            <textarea
              name="reason"
              required
              minLength={10}
              maxLength={300}
              rows={3}
              placeholder="For example: fix the November payroll run that won’t approve."
              className={field}
            />
            <span className="mt-1 block text-[13px] font-normal text-ink-3">
              They read this, word for word, before deciding.
            </span>
          </label>
          {state.error ? <p className="text-sm text-danger">{state.error}</p> : null}
          <div>
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-primary px-4 py-2.5 text-[15px] font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
            >
              {pending ? "Sending…" : "Send request"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-4">
          <label className="text-sm font-semibold">
            Company name, or the HR manager’s or super admin’s email
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. Acme or ada@acme.com"
              className={field}
            />
          </label>
          {query.trim().length >= 2 ? (
            <ul className="mt-3 flex flex-col divide-y divide-line-faint rounded-lg border border-line-soft">
              {searching && !results.length ? <li className="px-3.5 py-3 text-sm text-ink-3">Searching…</li> : null}
              {!searching && !results.length ? (
                <li className="px-3.5 py-3 text-sm text-ink-3">Nobody who can approve matches that.</li>
              ) : null}
              {results.map((holder) => (
                <li key={holder.accountUserId}>
                  <button
                    type="button"
                    onClick={() => setChosen(holder)}
                    className="flex w-full flex-col items-start px-3.5 py-3 text-left hover:bg-tint"
                  >
                    <span className="text-sm font-semibold">{holder.companyName}</span>
                    <span className="text-[13px] text-ink-2">
                      {nameOf(holder)}, {ROLE[holder.role] ?? "admin"}, {holder.email}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      )}
    </section>
  );
}
