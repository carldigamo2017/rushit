"use client"

import { toast } from "sonner";
import Image from "next/image";
import { useRef, useState } from "react";
import { X, Pencil, Plus, Trash } from 'lucide-react';

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useSingleImageUploadWithPreview } from "../api/use-single-image-upload-with-preview";

type SingleImageUploaderWithPreviewProps = {
  category?: string;
  width?: number
  height?: number
  value?: string
  allowEditing?: boolean
  onChange?: (url?: string) => void
  isRounded?: boolean;
  objectFit?: "fill" | "contain"
  maxFileSize?: number // this is MB unit.
}

export const SingleImageUploaderWithPreview  = ({
  category = "general",
  width = 192, // default to 192px (12rem, matching w-48)
  height = 192,
  value,
  onChange = ()=>{},
  allowEditing = true,
  isRounded = false,
  objectFit = "fill",
  maxFileSize = 8,
}: SingleImageUploaderWithPreviewProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isLoading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { mutate: uploadImage } = useSingleImageUploadWithPreview();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;

    if (!input.files) return;
    if (!input.files[0]) return;

    const file = input.files[0];

    // Check file size before preview/upload
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxFileSize) {
      toast.error(`File size exceeds ${maxFileSize}MB. Your file is ${fileSizeMB.toFixed(2)}MB.`, {richColors: true});
      input.value = ""; // Clear the input
      return;
    }

    // Preview the image
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Automatically upload after selecting
    handleUpload(file);
  }

  const handleUpload = (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    uploadImage(
      { file, category, maxFileSize},
      {
        onSuccess: (data) => {
          onChange(data.url);
          setPreviewUrl(data.url);
          setLoading(false);
        },
        onError: () => {
          setLoading(false);
          setPreviewUrl("");
          onChange("");
        },
      }
    );
  }

  // triggering the input type file.
  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const toggleEdit = () => setIsEditing((current) => !current);

  const handleDelete = () => {
    setLoading(true);
    onChange('');
    setPreviewUrl('');
    setLoading(false);
  };
  const displayUrl = previewUrl || value || "/default_image.jpg";
  const isDefault = !previewUrl && !value;

  return (
    <div style={{ width }} className="space-y-1">
      <Image
        src={displayUrl}
        alt="Image"
        width={width}
        height={height}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          objectFit: `${objectFit}`,
        }}
        className={cn(
          isRounded ? "rounded-full" : "rounded", 
          { "border": isDefault }
        )}
        unoptimized={!isDefault}
      />

      {/* Hidden file input, this should be trigger by a button*/}
      <input
        type="file"
        id="image"
        name="image"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />
      {allowEditing && (
        <div className={cn(`flex justify-center space-x-1`)}>
          {/* Add Image Button */}
          {isEditing && (
            <Button
              onClick={handleButtonClick}
              variant="ghost"
              className="rounded-full border-2 border-success/60 text-success/60 hover:scale-105 hover:text-success/80"
              disabled={isLoading}
              type="button"
              size="icon"
            >
              <Plus className="h-4 w-4" />
            </Button>
          )}

          {/* Cancel Button */}
          <Button 
            onClick={toggleEdit}
            variant="ghost"
            className={cn(
              "rounded-full border-2 hover:scale-105",
              !isEditing
                ? "border-primary/60 text-primary/60 hover:text-primary/80"   
                : "border-destructive/60 text-destructive/60 hover:text-destructive/80",
            )}
            disabled={isLoading}
            type="button"
            size="icon"
          >
            {isEditing ? (
              <X className="h-4 w-4"/>
            ) : (
              <Pencil className="h-4 w-4" />
            )}
          </Button>
          {/* Delete Button */}
          {isEditing && (value || previewUrl) && (
            <Button
              onClick={handleDelete}
              variant="destructive"
              className="rounded-full border-2 border-primary/60 hover:scale-105"
              disabled={isLoading}
              type="button"
              size="icon"
            >
              <Trash className="h-4 w-4"/>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}