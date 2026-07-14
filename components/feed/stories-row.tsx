import Image from "next/image";
import { Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import cardPpl1 from "@/public/images/card_ppl1.png";
import cardPpl2 from "@/public/images/card_ppl2.png";
import cardPpl3 from "@/public/images/card_ppl3.png";
import cardPpl4 from "@/public/images/card_ppl4.png";

const stories = [
  { name: "Ryan Roslansky", image: cardPpl2, avatar: null },
  { name: "Steve Jobs", image: cardPpl3, avatar: null },
  { name: "Dylan Field", image: cardPpl4, avatar: null },
  { name: "John Doe", image: cardPpl1, avatar: null },
];

export function StoriesRow() {
  return (
    <Card className="mb-4 py-4">
      <CardContent className="px-4">
        <div className="flex gap-3 overflow-x-auto">
          <div className="relative aspect-3/4 w-28 shrink-0 overflow-hidden rounded-md bg-muted sm:w-32">
            <button
              type="button"
              className="absolute left-1/2 top-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-card"
            >
              <Plus className="size-4" />
            </button>
            <p className="absolute inset-x-0 bottom-2 text-center text-xs font-medium text-muted-foreground">
              Your Story
            </p>
          </div>
          {stories.map((story) => (
            <div
              key={story.name}
              className="relative aspect-3/4 w-28 shrink-0 overflow-hidden rounded-md sm:w-32"
            >
              <Image src={story.image} alt="" fill sizes="200px" className="object-cover" />
              <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent" />
              {story.avatar && (
                <Image
                  src={story.avatar}
                  alt=""
                  width={28}
                  height={28}
                  className="absolute left-2 top-2 size-7 rounded-full border-2 border-primary object-cover"
                />
              )}
              <p className="absolute inset-x-0 bottom-2 text-center text-xs font-medium text-white">
                {story.name}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
