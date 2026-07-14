"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createCommentSchema, type CreateCommentInput } from "@/lib/validations";

export function CommentForm({
  placeholder = "Write a comment",
  isSubmitting,
  autoFocus,
  onSubmit,
}: {
  placeholder?: string;
  isSubmitting: boolean;
  autoFocus?: boolean;
  onSubmit: (content: string) => Promise<void> | void;
}) {
  const form = useForm<CreateCommentInput>({
    resolver: zodResolver(createCommentSchema),
    defaultValues: { content: "" },
  });

  async function handleSubmit(values: CreateCommentInput) {
    await onSubmit(values.content);
    form.reset({ content: "" });
  }

  return (
    <form
      onSubmit={form.handleSubmit(handleSubmit)}
      className="flex items-start gap-2"
    >
      <Textarea
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="min-h-9 flex-1 resize-none py-2"
        rows={1}
        {...form.register("content")}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            form.handleSubmit(handleSubmit)();
          }
        }}
      />
      <Button type="submit" size="icon-sm" variant="ghost" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />}
      </Button>
    </form>
  );
}
