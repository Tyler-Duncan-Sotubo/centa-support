import { redirect } from "next/navigation";

import { currentOperator } from "@/lib/support-admin/session";

import { SignInForm } from "./sign-in-form";

export default async function SignInPage() {
  if (await currentOperator()) redirect("/admin");
  return (
    <div className="mx-auto max-w-sm rounded-2xl border border-line-soft bg-white p-6">
      <h1 className="font-display text-xl font-semibold">Sign in to CentaHR support</h1>
      <p className="mt-1 text-sm text-ink-2">With your CentaHR staff account.</p>
      <SignInForm />
    </div>
  );
}
