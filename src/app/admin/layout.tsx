import type { Metadata } from "next";
import Link from "next/link";

import { currentOperator } from "@/lib/support-admin/session";

import { signOutAction } from "./actions";

export const metadata: Metadata = {
  title: "Support",
  robots: { index: false, follow: false },
};

/** CentaHR staff only: support access to companies' accounts. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const operator = await currentOperator();
  const name = operator ? [operator.firstName, operator.lastName].filter(Boolean).join(" ") || operator.email : null;

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="border-b border-line-soft bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5">
          <Link href="/admin" className="font-display text-lg font-semibold text-ink no-underline">
            CentaHR support
          </Link>
          {name ? (
            <form action={signOutAction} className="flex items-center gap-3">
              <span className="hidden text-sm text-ink-2 sm:inline">{name}</span>
              <button
                type="submit"
                className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-ink-2 hover:bg-tint"
              >
                Sign out
              </button>
            </form>
          ) : null}
        </div>
      </header>
      <main id="content" className="mx-auto max-w-5xl px-5 py-8">
        {children}
      </main>
    </div>
  );
}
