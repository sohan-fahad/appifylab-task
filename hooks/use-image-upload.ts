import { useMutation } from "@tanstack/react-query";
import { uploadImage } from "@/lib/api/posts";

export function useImageUpload() {
  return useMutation({
    mutationFn: (file: File) => uploadImage(file),
  });
}
