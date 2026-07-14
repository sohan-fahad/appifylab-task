import Image from "next/image";
import {
  Bookmark,
  Gamepad2,
  GraduationCap,
  LineChart,
  Save,
  Settings,
  UserPlus,
  Users,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SuggestedPeopleCard } from "./suggested-people-card";
import { listSuggestedUsers } from "@/lib/data/connections";
import feedEvent from "@/public/images/feed_event1.png";

const exploreLinks = [
  { label: "Learning", icon: GraduationCap, badge: "New" },
  { label: "Insights", icon: LineChart },
  { label: "Find friends", icon: UserPlus },
  { label: "Bookmarks", icon: Bookmark },
  { label: "Group", icon: Users },
  { label: "Gaming", icon: Gamepad2, badge: "New" },
  { label: "Settings", icon: Settings },
  { label: "Save post", icon: Save },
];

const events = [
  { title: "No more terrorism no more cry", date: "10", month: "Jul", going: 17 },
  { title: "No more terrorism no more cry", date: "10", month: "Jul", going: 17 },
];

export async function LeftSidebar({ viewerId }: { viewerId: string }) {
  const suggestedPeople = await listSuggestedUsers({ viewerId, limit: 5 });

  return (
    <div className="hidden space-y-4 xl:sticky xl:top-22 xl:col-span-3 xl:block xl:max-h-dvh xl:overflow-y-auto xl:pb-28">
      <Card className="gap-0 py-6">
        <CardContent className="px-6">
          <h4 className="mb-4 text-base font-semibold">Explore</h4>
          <ul className="space-y-1">
            {exploreLinks.map(({ label, icon: Icon, badge }) => (
              <li key={label}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-md px-2 py-2 text-sm text-foreground/70 hover:bg-muted"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="size-4.5 text-muted-foreground" />
                    {label}
                  </span>
                  {badge && (
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                      {badge}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <SuggestedPeopleCard people={suggestedPeople} />

      <Card className="gap-0 py-6">
        <CardContent className="px-6">
          <div className="mb-4 flex items-center justify-between">
            <h4 className="text-base font-semibold">Events</h4>
            <button type="button" className="text-xs font-medium text-primary">
              See all
            </button>
          </div>
          <div className="space-y-4">
            {events.map((event, i) => (
              <div key={i} className="space-y-3 border-b pb-3 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-md">
                    <Image src={feedEvent} alt="" fill sizes="56px" className="object-cover" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-center leading-tight">
                      <p className="text-sm font-semibold text-primary">{event.date}</p>
                      <p className="text-xs text-muted-foreground">{event.month}</p>
                    </div>
                    <h5 className="text-sm font-medium leading-snug">{event.title}</h5>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{event.going} People Going</span>
                  <button type="button" className="font-medium text-primary">
                    Going
                  </button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
