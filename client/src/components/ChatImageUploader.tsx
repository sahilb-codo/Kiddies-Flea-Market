import { forwardRef } from "react";
import { getApiUrl } from "@/lib/config";

interface ChatImageUploaderProps {
  onImageUploaded: (imageUrl: string) => void;
  onCancel?: () => void;
  maxFiles?: number;
}

export const ChatImageUploader = forwardRef<HTMLInputElement, ChatImageUploaderProps>(
  ({ onImageUploaded, onCancel, maxFiles = 1 }, ref) => {
    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;

      const imageFiles = files.filter(file => file.type.startsWith('image/'));
      if (imageFiles.length === 0) {
        alert('Please select only image files');
        return;
      }

      // Immediately upload the first selected image (like this chat)
      const file = imageFiles[0];
      
      try {
        // Create FormData to send file to server
        const formData = new FormData();
        formData.append('image', file);
        
        const response = await fetch(getApiUrl('/api/upload-chat-image'), {
          method: 'POST',
          body: formData,
          credentials: 'include',
        });
        
        if (!response.ok) {
          throw new Error('Failed to upload image');
        }
        
        const result = await response.json();
        onImageUploaded(result.imageUrl);
        
        // Clear the input value so same file can be selected again
        if (e.target) {
          e.target.value = '';
        }
      } catch (error) {
        console.error('Error uploading image:', error);
        alert('Failed to upload image. Please try again.');
      }
    };

    return (
      <input
        ref={ref}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
    );
  }
);