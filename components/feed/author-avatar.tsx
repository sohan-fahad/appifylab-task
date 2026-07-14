import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import type { Author } from "@/lib/types";

export function AuthorAvatar({
  author,
  className,
}: {
  author: Author;
  className?: string;
}) {
  return (
    <Avatar className={className}>
      <AvatarImage src={author.image ?? undefined} alt={author.name} />
      <AvatarFallback>{initials(author.name)}</AvatarFallback>
    </Avatar>
  );
}
