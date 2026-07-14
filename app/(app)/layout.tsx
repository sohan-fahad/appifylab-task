import { requireSession } from "@/lib/session";
import { listNotifications } from "@/lib/data/users";
import { listIncomingRequests } from "@/lib/data/connections";
import { SiteHeader } from "@/components/layout/site-header";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const notifications = await listNotifications({ viewerId: session.user.id });
  const incomingRequests = await listIncomingRequests({ viewerId: session.user.id });

  return (
    <div className="flex flex-1 flex-col bg-background">
      <SiteHeader
        user={session.user}
        notifications={notifications}
        incomingRequests={incomingRequests.map((request) => ({
          ...request,
          createdAt: request.createdAt.toISOString(),
        }))}
      />
      <main className="mx-auto w-full container flex-1 px-4 pb-20 pt-6 md:pb-6">{children}</main>
    </div>
  );
}
