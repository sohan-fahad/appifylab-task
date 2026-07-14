"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Calendar, FileText, ImagePlus, Loader2, Send, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useCreatePost } from "@/hooks/use-create-post";
import { useImageUpload } from "@/hooks/use-image-upload";
import { createPostSchema, type CreatePostInput } from "@/lib/validations";
import { useSession } from "@/lib/auth-client";
import { AuthorAvatar } from "./author-avatar";

export function PostComposer() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { data: session } = useSession();
  const createPost = useCreatePost();
  const imageUpload = useImageUpload();

  const form = useForm<CreatePostInput>({
    resolver: zodResolver(createPostSchema),
    defaultValues: { content: "", imageUrl: "", visibility: "public" },
  });
  const visibility = useWatch({ control: form.control, name: "visibility" });
  const content = useWatch({ control: form.control, name: "content" });

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  }

  function clearImage() {
    setSelectedFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function onSubmit(values: CreatePostInput) {
    try {
      let imageUrl: string | undefined;

      if (selectedFile) {
        const uploaded = await imageUpload.mutateAsync(selectedFile);
        imageUrl = uploaded.url;
      }

      await createPost.mutateAsync({
        content: values.content,
        imageUrl,
        visibility: values.visibility,
      });

      form.reset({ content: "", imageUrl: "", visibility: values.visibility });
      clearImage();
    } catch {
      toast.error("Couldn't publish your post. Please try again.");
    }
  }

  const isBusy = createPost.isPending || imageUpload.isPending;
  const canSubmit = content.trim().length > 0 || selectedFile !== null;

  return (
    <Card className="mb-4 py-5">
      <CardContent className="px-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <div className="flex items-start gap-3">
            <AuthorAvatar
              author={{
                id: session?.user.id ?? "",
                name: session?.user.name ?? "",
                firstName: session?.user.firstName ?? "",
                lastName: session?.user.lastName ?? "",
                image: session?.user.image ?? null,
              }}
              className="size-8 shrink-0"
            />
            <Textarea
              placeholder="Write something..."
              className="min-h-11 flex-1 resize-none rounded-md border-0 bg-muted"
              {...form.register("content")}
            />
          </div>
          {form.formState.errors.content && (
            <p className="text-sm text-destructive">
              {form.formState.errors.content.message}
            </p>
          )}

          {preview && (
            <div className="relative w-fit">
              <Image
                src={preview}
                alt="Selected image preview"
                width={200}
                height={200}
                unoptimized
                className="max-h-52 w-auto rounded-md border object-cover"
              />
              <button
                type="button"
                onClick={clearImage}
                className="absolute -right-2 -top-2 rounded-full bg-foreground text-background p-1"
                aria-label="Remove image"
              >
                <X className="size-3" />
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
            <div className="flex flex-wrap items-center gap-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={handleFileChange}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus /> Photo
              </Button>
              <Button type="button" variant="ghost" size="sm">
                <Video /> Video
              </Button>
              <Button type="button" variant="ghost" size="sm">
                <Calendar /> Event
              </Button>
              <Button type="button" variant="ghost" size="sm">
                <FileText /> Article
              </Button>

              <Select
                value={visibility}
                onValueChange={(value) =>
                  form.setValue("visibility", value as CreatePostInput["visibility"])
                }
              >
                <SelectTrigger size="sm" className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" className="rounded-md" disabled={isBusy || !canSubmit}>
              {isBusy ? <Loader2 className="animate-spin" /> : <Send />}
              Post
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
