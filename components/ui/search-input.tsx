"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "./input";

export function SearchInput({
  containerClassName,
  className,
  ...props
}: React.ComponentProps<"input"> & { containerClassName?: string }) {
  return (
    <div className={cn("relative", containerClassName)}>
      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        className={cn(
          "w-full border border-input bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring",
          className
        )}
        {...props}
      />
    </div>
  );
}
