import { backend } from "@/lib/support-admin/backend";
import { operatorToken, requireOperatorPage } from "@/lib/support-admin/session";

import { GrantsList, type Grant } from "./grants-list";
import { RequestAccess } from "./request-access";

/**
 * Support access: ask a company's HR manager or super admin to let you work in their
 * account, and start sessions once they approve.
 */
export default async function SupportAccessPage() {
  await requireOperatorPage();
  const token = (await operatorToken())!;
  const grants = await backend<Grant[]>("platform/support-access/mine", { token });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Support access</h1>
        <p className="mt-1 max-w-2xl text-[15px] text-ink-2">
          The company’s HR manager or super admin approves each request by email. Once approved, you can work in their account for 3
          days, as them, in 30-minute sessions. Everything you change is recorded, and they can end it at any time.
        </p>
      </div>
      <RequestAccess />
      <GrantsList grants={grants} />
    </div>
  );
}
