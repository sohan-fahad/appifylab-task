"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  HelpCircle,
  Home,
  LogOut,
  MessageCircle,
  Settings,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FriendRequestsMenu } from "./friend-requests-menu";
import { HeaderSearch } from "./header-search";
import { authClient } from "@/lib/auth-client";
import { initials, formatRelativeTime } from "@/lib/format";
import type { Notification } from "@/lib/data/users";
import type { IncomingRequest } from "@/lib/types";
import logo from "@/public/images/logo.svg";

export function SiteHeader({
  user,
  notifications,
  incomingRequests,
}: {
  user: { name: string; image?: string | null };
  notifications: Notification[];
  incomingRequests: IncomingRequest[];
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  async function handleLogout() {
    await authClient.signOut();
    queryClient.clear();
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <header className="sticky top-0 z-20 border-b bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <Link href="/feed" className="shrink-0">
            <Image src={logo} alt="Buddy Script" className="h-6 w-auto md:h-7" />
          </Link>

          <HeaderSearch className="hidden max-w-xs flex-1 md:block" />

          <nav className="ml-auto hidden items-center gap-1 md:flex">
            <Link
              href="/feed"
              className="flex size-10 items-center justify-center rounded-md text-primary hover:bg-muted"
              title="Home"
            >
              <Home className="size-5" />
            </Link>
            <FriendRequestsMenu
              initialRequests={incomingRequests}
              triggerClassName="flex size-10 items-center justify-center rounded-md text-foreground/60 hover:bg-muted"
              iconClassName="size-5"
              badgeClassName="absolute -right-0.5 -top-0.5 h-4 min-w-4"
            />
            <DropdownMenu>
              <DropdownMenuTrigger
                className="relative flex size-10 items-center justify-center rounded-md text-foreground/60 hover:bg-muted"
                title="Notifications"
              >
                <Bell className="size-5" />
                <Badge className="absolute -right-0.5 -top-0.5 h-4 min-w-4 justify-center rounded-full px-1 text-xs">
                  {notifications.length}
                </Badge>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 p-0">
                <div className="border-b px-4 py-3">
                  <p className="text-sm font-semibold">Notifications</p>
                </div>
                <div className="max-h-80 overflow-y-auto p-1">
                  {notifications.length === 0 && (
                    <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                      No notifications yet.
                    </p>
                  )}
                  {notifications.map((n) => (
                    <DropdownMenuItem
                      key={n.id}
                      className="items-start gap-2.5 whitespace-normal px-3 py-2"
                    >
                      <Avatar className="size-8 shrink-0">
                        <AvatarImage src={n.actor.image ?? undefined} alt={n.actor.name} />
                        <AvatarFallback>{initials(n.actor.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm leading-snug">
                          <span className="font-semibold">{n.actor.name}</span>{" "}
                          {n.type === "like" ? "liked your post." : `commented: "${n.content}"`}
                        </p>
                        <span className="text-xs text-muted-foreground">
                          {formatRelativeTime(n.createdAt)}
                        </span>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
            <button
              type="button"
              className="flex size-10 items-center justify-center rounded-md text-foreground/60 hover:bg-muted"
              title="Messages"
            >
              <MessageCircle className="size-5" />
            </button>
          </nav>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2 rounded-md py-1 pl-1 pr-2 hover:bg-muted">
              <Avatar className="size-8">
                <AvatarImage src={user.image ?? undefined} alt={user.name} />
                <AvatarFallback>{initials(user.name)}</AvatarFallback>
              </Avatar>
              <span className="hidden text-sm font-medium sm:inline">{user.name}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="flex items-center gap-3 px-2 py-1.5">
                <Avatar className="size-9">
                  <AvatarImage src={user.image ?? undefined} alt={user.name} />
                  <AvatarFallback>{initials(user.name)}</AvatarFallback>
                </Avatar>
                <p className="text-sm font-semibold">{user.name}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Settings className="text-primary" /> Settings
              </DropdownMenuItem>
              <DropdownMenuItem>
                <HelpCircle className="text-primary" /> Help &amp; Support
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="text-primary" /> Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-20 flex h-14 items-center justify-around border-t bg-card md:hidden">
        <Link href="/feed" className="flex flex-1 items-center justify-center py-3 text-primary">
          <Home className="size-5" />
        </Link>
        <FriendRequestsMenu
          initialRequests={incomingRequests}
          triggerClassName="flex flex-1 items-center justify-center py-3 text-foreground/60"
          iconClassName="size-5"
          badgeClassName="absolute right-6 top-2 h-4 min-w-4"
        />
        <button type="button" className="relative flex flex-1 items-center justify-center py-3 text-foreground/60">
          <Bell className="size-5" />
          <Badge className="absolute right-6 top-2 h-4 min-w-4 justify-center rounded-full px-1 text-xs">
            {notifications.length}
          </Badge>
        </button>
        <button type="button" className="flex flex-1 items-center justify-center py-3 text-foreground/60">
          <MessageCircle className="size-5" />
        </button>
      </nav>
    </>
  );
}
