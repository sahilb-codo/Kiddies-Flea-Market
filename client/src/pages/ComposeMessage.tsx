import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useSearchParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Send, Paperclip } from "lucide-react";
import { ChatImageUploader } from "@/components/ChatImageUploader";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export default function ComposeMessage() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const itemId = searchParams.get('itemId');
  const sellerId = searchParams.get('sellerId');
  const [newMessage, setNewMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Scroll to top when page loads
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Fetch item details for context
  const { data: item } = useQuery({
    queryKey: [`/api/items/${itemId}`],
    queryFn: async () => {
      const response = await fetch(`/api/items/${itemId}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch item");
      return response.json();
    },
    enabled: !!itemId,
  });

  // Fetch seller details
  const { data: seller } = useQuery({
    queryKey: [`/api/users/${sellerId}`],
    queryFn: async () => {
      const response = await fetch(`/api/users/${sellerId}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch seller");
      return response.json();
    },
    enabled: !!sellerId,
  });

  const sendFirstMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      // First create the conversation
      const conversationResponse = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          itemId: parseInt(itemId!),
          sellerId 
        }),
        credentials: "include",
      });
      if (!conversationResponse.ok) throw new Error("Failed to create conversation");
      const conversation = await conversationResponse.json();

      // Then send the first message
      const messageResponse = await fetch(`/api/conversations/${conversation.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: message }),
        credentials: "include",
      });
      if (!messageResponse.ok) throw new Error("Failed to send message");
      
      return { conversation, message: await messageResponse.json() };
    },
    onSuccess: (data) => {
      toast({
        title: "Message sent",
        description: "Your message has been sent successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/unread-count"] });
      setLocation(`/conversation/${data.conversation.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      sendFirstMessageMutation.mutate(newMessage.trim());
    }
  };

  const handleImageUploaded = (imageUrl: string) => {
    // Send the image as the first message
    sendFirstMessageMutation.mutate(`[Image: ${imageUrl}]`);
  };

  const handleImageButtonClick = () => {
    fileInputRef.current?.click();
  };

  // Auto-resize textarea
  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [newMessage]);

  if (!itemId || !sellerId) {
    return (
      <div className="min-h-screen bg-bg-cream flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-text-dark mb-2">Invalid message request</h2>
          <Button onClick={() => setLocation("/")}>
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-cream flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-light-gray/50 flex-shrink-0">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              className="p-2"
              onClick={() => setLocation(`/items/${itemId}`)}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-lg font-medium text-text-dark">New Message</h1>
              {seller && (
                <p className="text-sm text-text-secondary">
                  to {seller.firstName} {seller.lastName}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Item Context */}
      {item && (
        <div className="bg-white border-b border-light-gray/50 p-4">
          <div className="flex items-center space-x-3">
            {item.images && item.images.length > 0 && (
              <img
                src={item.images[0]}
                alt={item.title}
                className="w-12 h-12 rounded-lg object-cover"
              />
            )}
            <div className="flex-1">
              <p className="font-medium text-text-dark">{item.title}</p>
              <p className="text-lg font-semibold text-primary-teal">
                {item.price === 0 || item.price === null ? "Free" : `CHF ${item.price}`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Message composition area */}
      <div className="flex-1 flex flex-col justify-end p-4">
        <div className="bg-white rounded-xl border border-light-gray/50 p-4 mb-4">
          <p className="text-text-secondary text-sm mb-3">
            Start a conversation about this item:
          </p>
          
          {/* Hidden file input for image selection */}
          <ChatImageUploader
            ref={fileInputRef}
            onImageUploaded={handleImageUploaded}
          />
          
          <div className="flex items-end space-x-3">
            {/* Image attach button */}
            <Button
              variant="ghost"
              size="sm"
              className="p-2 rounded-full text-gray-500 hover:text-primary-teal hover:bg-primary-teal/10"
              onClick={handleImageButtonClick}
            >
              <Paperclip className="w-5 h-5" />
            </Button>
            
            {/* Expandable textarea */}
            <Textarea
              ref={textareaRef}
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                adjustTextareaHeight();
              }}
              placeholder="Hi! I'm interested in this item..."
              className="flex-1 min-h-[40px] max-h-[120px] resize-none border-2 border-gray-200 rounded-xl px-4 py-2 focus:border-primary-teal"
              rows={1}
            />
            
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || sendFirstMessageMutation.isPending}
              className="bg-primary-teal hover:bg-primary-teal/90 text-white px-4 py-2 rounded-xl"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}