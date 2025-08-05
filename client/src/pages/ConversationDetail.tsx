import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Send, Paperclip, Image } from "lucide-react";
import { ChatImageUploader } from "@/components/ChatImageUploader";
import { queryClient } from "@/lib/queryClient";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useAuth } from "@/hooks/useAuth";
import type { Message, Conversation, User } from "@shared/schema";

type ConversationWithDetails = Conversation & {
  item: {
    id: number;
    title: string;
    images: string[];
  };
  seller: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
  buyer: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
};

export default function ConversationDetail() {
  const { id: conversationId } = useParams();
  const [, setLocation] = useLocation();
  const [newMessage, setNewMessage] = useState("");
  const [showReactionMenu, setShowReactionMenu] = useState<number | null>(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const { sendMessage } = useWebSocket();

  // Early return if no conversation ID
  if (!conversationId) {
    return (
      <div className="min-h-screen bg-bg-cream flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-text-dark mb-2">Invalid conversation</h2>
          <Button onClick={() => setLocation("/messages")}>
            Back to Messages
          </Button>
        </div>
      </div>
    );
  }

  const { data: conversation, isLoading: conversationLoading } = useQuery<ConversationWithDetails>({
    queryKey: ["/api/conversations", conversationId],
    queryFn: async () => {
      const response = await fetch(`/api/conversations/${conversationId}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch conversation");
      return response.json();
    },
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery<any[]>({
    queryKey: ["/api/conversations", conversationId, "messages-with-reactions"],
    queryFn: async () => {
      const response = await fetch(`/api/conversations/${conversationId}/messages-with-reactions`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch messages with reactions");
      return response.json();
    },
  });

  // Mark messages as read when conversation is opened
  useEffect(() => {
    if (conversationId && user) {
      const markAsRead = async () => {
        try {
          await fetch(`/api/conversations/${conversationId}/messages/read`, {
            method: "PATCH",
            credentials: "include",
          });
          // Invalidate all related queries to update the badge and conversation list
          queryClient.invalidateQueries({ queryKey: ["/api/unread-count"] });
          queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
        } catch (error) {
          console.error("Failed to mark messages as read:", error);
        }
      };
      markAsRead();
    }
  }, [conversationId, user, queryClient]);

  // Close reaction menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showReactionMenu !== null) {
        setShowReactionMenu(null);
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showReactionMenu]);

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to send message");
      return response.json();
    },
    onSuccess: (newMessage) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversationId, "messages-with-reactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/unread-count"] });
      setNewMessage("");
      
      // Send WebSocket message for real-time updates
      sendMessage({
        type: "message",
        conversationId: parseInt(conversationId),
        message: newMessage,
      });
    },
  });

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      sendMessageMutation.mutate(newMessage.trim());
    }
  };

  const handleImageUploaded = (imageUrl: string) => {
    // Send the image as a message
    sendMessageMutation.mutate(`[Image: ${imageUrl}]`);
  };

  const handleImageButtonClick = () => {
    fileInputRef.current?.click();
  };

  // Auto-resize textarea when typing
  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [newMessage]);

  // Handle mobile keyboard visibility for header positioning
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleViewportChange = () => {
      const currentHeight = window.visualViewport?.height || window.innerHeight;
      const fullHeight = window.screen.height;
      const isKeyboardOpen = currentHeight < fullHeight * 0.75;
      
      setKeyboardVisible(isKeyboardOpen);
      
      // Force header to stay at top when keyboard opens
      if (containerRef.current) {
        if (isKeyboardOpen) {
          containerRef.current.style.position = 'fixed';
          containerRef.current.style.top = '0';
          containerRef.current.style.left = '0';
          containerRef.current.style.right = '0';
          containerRef.current.style.bottom = '0';
          containerRef.current.style.height = `${currentHeight}px`;
        } else {
          containerRef.current.style.position = '';
          containerRef.current.style.top = '';
          containerRef.current.style.left = '';
          containerRef.current.style.right = '';
          containerRef.current.style.bottom = '';
          containerRef.current.style.height = '';
        }
      }
    };

    // Listen for viewport changes
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportChange);
    } else {
      window.addEventListener('resize', handleViewportChange);
    }

    // Also listen for focus events on text inputs
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.addEventListener('focus', handleViewportChange);
      textarea.addEventListener('blur', handleViewportChange);
    }

    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportChange);
      } else {
        window.removeEventListener('resize', handleViewportChange);
      }
      if (textarea) {
        textarea.removeEventListener('focus', handleViewportChange);
        textarea.removeEventListener('blur', handleViewportChange);
      }
    };
  }, []);

  const reactionMutation = useMutation({
    mutationFn: async ({ messageId, reaction }: { messageId: number; reaction: string }) => {
      const response = await fetch(`/api/messages/${messageId}/reactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reaction }),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to toggle reaction");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversationId, "messages-with-reactions"] });
      setShowReactionMenu(null);
    },
  });

  const handleReaction = (messageId: number, reaction: string) => {
    reactionMutation.mutate({ messageId, reaction });
  };

  const handleLongPress = (messageId: number) => {
    setShowReactionMenu(messageId);
  };

  // Function to aggregate reactions by emoji
  const aggregateReactions = (reactions: any[]) => {
    if (!reactions || reactions.length === 0) return [];
    
    const aggregated = reactions.reduce((acc: any, reaction: any) => {
      if (!acc[reaction.reaction]) {
        acc[reaction.reaction] = { reaction: reaction.reaction, count: 0, users: [] };
      }
      acc[reaction.reaction].count++;
      acc[reaction.reaction].users.push(reaction.userId);
      return acc;
    }, {});
    
    return Object.values(aggregated);
  };

  const formatTime = (date: string | Date) => {
    const messageDate = new Date(date);
    return messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (conversationLoading || messagesLoading) {
    return (
      <div className="min-h-screen bg-bg-cream">
        <div className="animate-pulse">
          <div className="h-16 bg-gray-200" />
          <div className="p-4 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex space-x-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-12 bg-gray-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="min-h-screen bg-bg-cream flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-text-dark mb-2">Conversation not found</h2>
          <Button onClick={() => setLocation("/messages")}>
            Back to Messages
          </Button>
        </div>
      </div>
    );
  }

  const currentUser = user as User | undefined;
  const otherUser = currentUser && conversation.sellerId === currentUser.id ? conversation.buyer : conversation.seller;

  return (
    <div ref={containerRef} className="chat-container flex flex-col bg-bg-cream">
      {/* Fixed Header - Always visible even with keyboard */}
      <header className="bg-white/95 backdrop-blur-md flex-shrink-0 px-4 py-3 border-b border-light-gray/50 sticky top-0 z-50 shadow-sm">
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full"
            onClick={() => setLocation("/messages")}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <img
            src={otherUser.profileImageUrl || "/default-avatar.svg"}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = "/default-avatar.svg";
            }}
            alt={`${otherUser.firstName} ${otherUser.lastName}`}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="flex-1">
            <h1 className="font-semibold text-text-dark">
              {otherUser.firstName} {otherUser.lastName}
            </h1>
            <p className="text-sm text-text-secondary">
              {conversation.item.title}
            </p>
          </div>
        </div>
      </header>

      {/* Messages - Scrollable area */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto pb-20 md:pb-4 min-h-0">
        {messages.map((message) => {
          const isCurrentUser = message.senderId === currentUser?.id;
          const messageUser = isCurrentUser ? currentUser : otherUser;
          
          return (
            <div
              key={message.id || `message-${Date.now()}`}
              className={`flex ${isCurrentUser ? "justify-end" : "justify-start"} items-end space-x-2`}
            >
              {!isCurrentUser && (
                <img
                  src={messageUser?.profileImageUrl || "/default-avatar.svg"}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/default-avatar.svg";
                  }}
                  alt={`${messageUser?.firstName} ${messageUser?.lastName}`}
                  className="w-8 h-8 rounded-full object-cover"
                />
              )}
              <div className="relative">
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl cursor-pointer select-none ${
                    isCurrentUser
                      ? "bg-primary-teal text-white"
                      : "bg-white text-text-dark shadow-sm"
                  }`}
                  onTouchStart={(e) => {
                    // Handle touch for mobile
                    const touchTimer = setTimeout(() => {
                      handleLongPress(message.id);
                    }, 500);
                    e.currentTarget.dataset.touchTimer = touchTimer.toString();
                  }}
                  onTouchEnd={(e) => {
                    // Clear touch timer
                    const touchTimer = e.currentTarget.dataset.touchTimer;
                    if (touchTimer) {
                      clearTimeout(parseInt(touchTimer));
                    }
                  }}
                  onMouseDown={(e) => {
                    // Handle mouse for desktop
                    const mouseTimer = setTimeout(() => {
                      handleLongPress(message.id);
                    }, 500);
                    e.currentTarget.dataset.mouseTimer = mouseTimer.toString();
                  }}
                  onMouseUp={(e) => {
                    // Clear mouse timer
                    const mouseTimer = e.currentTarget.dataset.mouseTimer;
                    if (mouseTimer) {
                      clearTimeout(parseInt(mouseTimer));
                    }
                  }}
                  onMouseLeave={(e) => {
                    // Clear mouse timer if mouse leaves
                    const mouseTimer = e.currentTarget.dataset.mouseTimer;
                    if (mouseTimer) {
                      clearTimeout(parseInt(mouseTimer));
                    }
                  }}
                >
                  {/* Handle image messages */}
                  {message.content.startsWith('[Image: ') && message.content.endsWith(']') ? (
                    <div className="space-y-2">
                      <img
                        src={message.content.slice(8, -1)} // Extract URL from [Image: URL]
                        alt="Shared image"
                        className="max-w-xs rounded-lg object-cover cursor-pointer"
                        style={{ maxHeight: '200px' }}
                        onClick={() => {
                          // Open image in new tab for full view
                          window.open(message.content.slice(8, -1), '_blank');
                        }}
                      />
                      <p
                        className={`text-xs ${
                          isCurrentUser ? "text-white/70" : "text-text-secondary"
                        }`}
                      >
                        {formatTime(message.createdAt || new Date())}
                      </p>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                      <p
                        className={`text-xs mt-1 ${
                          isCurrentUser ? "text-white/70" : "text-text-secondary"
                        }`}
                      >
                        {formatTime(message.createdAt || new Date())}
                      </p>
                    </>
                  )}
                </div>
                
                {/* Show reactions */}
                {message.reactions && message.reactions.length > 0 && (
                  <div className={`absolute -bottom-3 ${
                    isCurrentUser ? "right-0" : "left-0"
                  } flex items-center space-x-1`}>
                    {aggregateReactions(message.reactions).map((reaction: any, index: number) => (
                      <div
                        key={index}
                        className="bg-white shadow-sm rounded-full px-2 py-1 text-xs flex items-center space-x-1 border border-gray-200"
                      >
                        <span>{reaction.reaction}</span>
                        <span className="text-gray-500 text-xs">{reaction.count}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* WhatsApp-style reaction menu */}
                {showReactionMenu === message.id && (
                  <div className={`absolute z-50 bg-white rounded-full shadow-lg border border-gray-200 px-3 py-2 ${
                    // Dynamic positioning: below message bubble for better visibility
                    isCurrentUser 
                      ? "top-full right-0 mt-2" // For current user messages on right
                      : "top-full left-0 mt-2"  // For other user messages on left
                  }`}
                  style={{
                    // Ensure menu doesn't go off screen
                    minWidth: '240px',
                    maxWidth: '280px'
                  }}>
                    <div className="flex items-center justify-center space-x-3">
                      {['❤️', '😂', '😮', '😢', '😡', '👍'].map((emoji) => (
                        <button
                          key={emoji}
                          className="text-xl hover:scale-125 transition-transform p-1"
                          onClick={() => handleReaction(message.id, emoji)}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {isCurrentUser && (
                <img
                  src={messageUser?.profileImageUrl || "/default-avatar.svg"}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/default-avatar.svg";
                  }}
                  alt={`${messageUser?.firstName} ${messageUser?.lastName}`}
                  className="w-8 h-8 rounded-full object-cover"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Hidden file input for image selection */}
      <ChatImageUploader
        ref={fileInputRef}
        onImageUploaded={handleImageUploaded}
      />

      {/* Message Input - Sticky at bottom */}
      <div className="bg-white border-t border-light-gray/50 flex-shrink-0">
        <div className="flex items-end space-x-3 p-4">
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
            placeholder="Type a message..."
            className="flex-1 min-h-[40px] max-h-[120px] resize-none border-2 border-gray-200 rounded-xl px-4 py-2 focus:border-primary-teal"
            rows={1}
            onKeyDown={(e) => {
              // Allow Enter for line breaks, only send on button click
              if (e.key === "Enter") {
                // Allow normal Enter behavior for line breaks
                return;
              }
            }}
          />
          
          <Button
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || sendMessageMutation.isPending}
            className="bg-primary-teal hover:bg-primary-teal/90 text-white px-4 py-2 rounded-xl"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}