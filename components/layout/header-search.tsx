"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { SearchInput } from "@/components/ui/search-input";
import { UserSummary } from "@/components/shared/user-summary";
import { ConnectButton } from "@/components/shared/connect-button";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useUserSearch } from "@/hooks/use-user-search";
import { cn } from "@/lib/utils";

export function HeaderSearch({ className }: { className?: string }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebouncedValue(query, 300);
  const { data: results, isPending, isError } = useUserSearch(debouncedQuery);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const showDropdown = open && query.trim().length > 0;

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <SearchInput
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
        placeholder="Search people"
        aria-label="Search people"
        aria-expanded={showDropdown}
        role="combobox"
        aria-controls="header-search-results"
      />
      {showDropdown && (
        <div
          id="header-search-results"
          className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-lg"
        >
          {isPending ? (
            <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Searching…
            </div>
          ) : isError ? (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">
              Something went wrong. Please try again.
            </p>
          ) : results.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">
              No people found.
            </p>
          ) : (
            <ul className="max-h-80 overflow-y-auto p-1">
              {results.map(({ profile, connectionState }) => (
                <li
                  key={profile.id}
                  className="flex items-center justify-between gap-2 rounded-md px-3 py-2 hover:bg-accent"
                >
                  <UserSummary profile={profile} />
                  <ConnectButton
                    userId={profile.id}
                    connectionState={connectionState}
                    className="shrink-0"
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
