import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Paperclip, X, Upload } from "lucide-react";
// Upload function will use server endpoint instead of direct cloudinary access

interface ChatImageUploaderProps {
  onImageUploaded: (imageUrl: string) => void;
  onCancel?: () => void;
  maxFiles?: number;
}

export function ChatImageUploader({ onImageUploaded, onCancel, maxFiles = 1 }: ChatImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      alert('Please select only image files');
      return;
    }

    const filesToAdd = imageFiles.slice(0, maxFiles);
    setSelectedFiles(filesToAdd);

    // Create preview URLs
    const urls = filesToAdd.map(file => URL.createObjectURL(file));
    setPreviewUrls(urls);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    try {
      // For chat, we typically upload one image at a time
      const file = selectedFiles[0];
      
      // Create FormData to send file to server
      const formData = new FormData();
      formData.append('image', file);
      
      const response = await fetch('/api/upload-chat-image', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Failed to upload image');
      }
      
      const result = await response.json();
      onImageUploaded(result.imageUrl);
      
      // Clear the selection
      setSelectedFiles([]);
      setPreviewUrls([]);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancel = () => {
    // Clean up preview URLs
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    setSelectedFiles([]);
    setPreviewUrls([]);
    onCancel?.();
  };

  return (
    <div className="p-4 bg-white border-t border-gray-200">
      {selectedFiles.length === 0 ? (
        <div className="flex items-center space-x-3">
          <label className="flex-1">
            <input
              type="file"
              accept="image/*"
              multiple={maxFiles > 1}
              onChange={handleFileSelect}
              className="hidden"
            />
            <div className="flex items-center justify-center p-8 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-teal transition-colors">
              <div className="text-center">
                <Paperclip className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-600">Tap to select an image</p>
              </div>
            </div>
          </label>
          {onCancel && (
            <Button variant="ghost" size="sm" onClick={handleCancel}>
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Image Preview */}
          <div className="flex space-x-2 overflow-x-auto">
            {previewUrls.map((url, index) => (
              <div key={index} className="relative flex-shrink-0">
                <img
                  src={url}
                  alt={`Preview ${index + 1}`}
                  className="w-20 h-20 object-cover rounded-lg"
                />
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-2">
            <Button
              onClick={handleUpload}
              disabled={isUploading}
              className="flex-1 bg-primary-teal hover:bg-primary-teal/90"
            >
              {isUploading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Uploading...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Upload className="w-4 h-4" />
                  <span>Send Image</span>
                </div>
              )}
            </Button>
            <Button variant="outline" onClick={handleCancel} disabled={isUploading}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}