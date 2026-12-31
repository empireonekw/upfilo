import type { Metadata } from "next";
import { AccountNav } from "@/components/account/AccountNav";
import { isStaff, requireUser } from "@/server/auth";
import { mailFor } from "@/server/records";

export const metadata: Metadata = { robots: { index: false } };

export default async function AccountLayout({ children }: LayoutProps<"/account">) {
  const user = await requireUser();
  return (
    <div className="wrap grid gap-6 pt-6 pb-24 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-10 lg:pt-10">
      <AccountNav unread={(await mailFor(user.id)).filter((m) => !m.read).length} staff={isStaff(user)} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
