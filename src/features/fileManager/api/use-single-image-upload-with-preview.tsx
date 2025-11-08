import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ErrorHandler } from "@/lib/error-handler";

type UploadInput = {
  file: File;
  category: string;
  maxFileSize?: number;
};

export const useSingleImageUploadWithPreview = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ file, category, maxFileSize }: UploadInput) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', category);
      formData.append('maxFileSize', String(maxFileSize));

      const response = await fetch("/api/fileManager/singleImageUpload", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        throw await ErrorHandler(response);
      }
      return await response.json();
    },
    onSuccess: () => {
      toast.success("Image uploaded successfully", {richColors: true});
      queryClient.invalidateQueries({ queryKey: ["images"] });
    },
    onError: (error) => {
      toast.error(error.message, {richColors: true});
    },
  })

  return mutation;
}
