import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Profile } from "@/lib/types";

export function UserSummary({
  profile,
  indicator,
  className,
}: {
  profile: Profile;
  indicator?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <div className="relative shrink-0">
        <Avatar className="size-10">
          <AvatarImage src={profile.image ?? undefined} alt={profile.name} />
          <AvatarFallback>{initials(profile.name)}</AvatarFallback>
        </Avatar>
        {indicator}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold leading-tight">{profile.name}</p>
        {profile.headline && (
          <p className="truncate text-xs text-muted-foreground">{profile.headline}</p>
        )}
      </div>
    </div>
  );
}
