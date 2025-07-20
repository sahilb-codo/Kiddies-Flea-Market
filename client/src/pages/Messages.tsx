import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import BottomNavigation from "@/components/BottomNavigation";
import { Users, MessageCircle, Trash2 } from "lucide-react";
import type { Conversation } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

// Extended type for conversation with seller and item information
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
  unreadCount: number;
};

export default function Messages() {
  const [, setLocation] = useLocation();
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [swipeState, setSwipeState] = useState<{
    conversationId: number | null;
    startX: number;
    currentX: number;
    isDeleting: boolean;
  }>({
    conversationId: null,
    startX: 0,
    currentX: 0,
    isDeleting: false,
  });
  const [showDeleteDialog, setShowDeleteDialog] = useState<number | null>(null);

  const { data: conversations = [], isLoading } = useQuery<ConversationWithDetails[]>({
    queryKey: ["/api/conversations"],
  });

  // Auto-scroll to top when page loads and refresh unread count
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Refresh unread count immediately when returning to Messages page
    queryClient.invalidateQueries({ queryKey: ["/api/unread-count"] });
    queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    // Force immediate refetch
    queryClient.refetchQueries({ queryKey: ["/api/unread-count"] });
  }, [queryClient]);

  const deleteConversationMutation = useMutation({
    mutationFn: async (conversationId: number) => {
      const response = await fetch(`/api/conversations/${conversationId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete conversation");
      return response.json();
    },
    onMutate: async (conversationId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["/api/conversations"] });
      
      // Snapshot the previous value
      const previousConversations = queryClient.getQueryData(["/api/conversations"]);
      
      // Optimistically update by removing the conversation
      queryClient.setQueryData(["/api/conversations"], (old: ConversationWithDetails[] | undefined) => {
        return old?.filter(conv => conv.id !== conversationId) || [];
      });
      
      return { previousConversations };
    },
    onSuccess: () => {
      // Invalidate and refetch conversation data immediately
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      queryClient.refetchQueries({ queryKey: ["/api/conversations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/unread-count"] });
      queryClient.refetchQueries({ queryKey: ["/api/unread-count"] });
      
      toast({
        title: t('messages.conversation_deleted'),
        description: t('messages.conversation_deleted_desc'),
      });
    },
    onError: (err, conversationId, context) => {
      // Revert the optimistic update on error
      if (context?.previousConversations) {
        queryClient.setQueryData(["/api/conversations"], context.previousConversations);
      }
      
      toast({
        title: t('common.error'),
        description: t('messages.delete_error'),
        variant: "destructive",
      });
    },
  });

  const handleTouchStart = (e: React.TouchEvent, conversationId: number) => {
    const touch = e.touches[0];
    setSwipeState({
      conversationId,
      startX: touch.clientX,
      currentX: touch.clientX,
      isDeleting: false,
    });
  };

  const handleTouchMove = (e: React.TouchEvent, conversationId: number) => {
    if (swipeState.conversationId !== conversationId) return;
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - swipeState.startX;
    
    // Only allow left swipe (negative delta)
    if (deltaX < 0) {
      setSwipeState(prev => ({
        ...prev,
        currentX: touch.clientX,
      }));
    }
  };

  const handleTouchEnd = (conversationId: number) => {
    if (swipeState.conversationId !== conversationId) return;
    
    const deltaX = swipeState.currentX - swipeState.startX;
    const threshold = -100; // Minimum swipe distance to trigger delete
    
    if (deltaX < threshold) {
      // Show delete confirmation
      setShowDeleteDialog(conversationId);
    }
    
    // Reset swipe state
    setSwipeState({
      conversationId: null,
      startX: 0,
      currentX: 0,
      isDeleting: false,
    });
  };

  const handleDeleteConfirm = (conversationId: number) => {
    deleteConversationMutation.mutate(conversationId);
    setShowDeleteDialog(null);
  };

  const getSwipeTransform = (conversationId: number) => {
    if (swipeState.conversationId !== conversationId) return 'translateX(0px)';
    
    const deltaX = swipeState.currentX - swipeState.startX;
    // Only allow left swipe (negative delta) and limit the distance
    const clampedDelta = Math.max(deltaX, -150);
    return `translateX(${clampedDelta}px)`;
  };

  const getSwipeOpacity = (conversationId: number) => {
    if (swipeState.conversationId !== conversationId) return 0;
    
    const deltaX = swipeState.currentX - swipeState.startX;
    const progress = Math.abs(deltaX) / 150;
    return Math.min(progress, 1);
  };

  const formatTime = (date: string | Date) => {
    const now = new Date();
    const messageDate = new Date(date);
    const diffInHours = Math.floor((now.getTime() - messageDate.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  return (
    <div className="min-h-screen bg-bg-cream pb-24">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 border-b border-light-gray/50">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-text-dark">{t('messages.title')}</h1>
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-light-gray/50"
            onClick={() => setLocation("/community")}
          >
            <Users className="w-5 h-5 text-text-secondary" />
          </Button>
        </div>
      </header>

      <div className="px-4 py-4">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm p-4 animate-pulse">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gray-200 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-1/3" />
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-light-gray rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-8 h-8 text-text-secondary" />
            </div>
            <h3 className="text-lg font-semibold text-text-dark mb-2">{t('messages.no_messages')}</h3>
            <p className="text-text-secondary mb-6">
              {t('messages.start_conversation')}
            </p>
            <Button
              className="bg-primary-teal hover:bg-primary-teal/90 text-white"
              onClick={() => setLocation("/")}
            >
              {t('messages.browse_items')}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {conversations.map((conversation) => (
              <div
                key={conversation.id}
                className="relative overflow-hidden rounded-2xl"
              >
                {/* Delete background */}
                <div 
                  className="absolute inset-0 bg-red-500 flex items-center justify-end pr-6 rounded-2xl"
                  style={{
                    opacity: getSwipeOpacity(conversation.id),
                  }}
                >
                  <Trash2 className="w-6 h-6 text-white" />
                </div>
                
                {/* Conversation item */}
                <div
                  className="bg-white rounded-2xl shadow-sm p-4 cursor-pointer hover:shadow-md transition-all duration-200"
                  style={{
                    transform: getSwipeTransform(conversation.id),
                  }}
                  onClick={() => {
                    if (swipeState.conversationId === conversation.id) return; // Prevent click during swipe
                    setLocation(`/conversation/${conversation.id}`);
                  }}
                  onTouchStart={(e) => handleTouchStart(e, conversation.id)}
                  onTouchMove={(e) => handleTouchMove(e, conversation.id)}
                  onTouchEnd={() => handleTouchEnd(conversation.id)}
                >
                  <div className="flex items-center space-x-3">
                    {(() => {
                      // Show the OTHER person's profile picture
                      const otherUser = conversation.sellerId === user?.id ? conversation.buyer : conversation.seller;
                      return (
                        <img
                          src={otherUser?.profileImageUrl || "/default-avatar.svg"}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = "/default-avatar.svg";
                          }}
                          alt={`${otherUser?.firstName} ${otherUser?.lastName}`}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      );
                    })()}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-medium text-text-dark">
                            {(() => {
                              // Show the OTHER person's name
                              const otherUser = conversation.sellerId === user?.id ? conversation.buyer : conversation.seller;
                              return `${otherUser?.firstName} ${otherUser?.lastName}`;
                            })()}
                          </h3>
                          {conversation.unreadCount > 0 && (
                            <span className="bg-primary-teal text-white text-xs font-bold px-2 py-1 rounded-full min-w-[20px] text-center">
                              {conversation.unreadCount}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-text-secondary">
                          {formatTime(conversation.lastMessageAt || conversation.createdAt!)}
                        </span>
                      </div>
                      <p className="text-sm text-text-secondary">
                        {conversation.item?.title || t('messages.deleted_item')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={showDeleteDialog !== null} onOpenChange={() => setShowDeleteDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-500" />
              {t('messages.delete_conversation')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">
              {t('messages.delete_conversation_desc')}
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteDialog(null)}
                className="flex-1"
              >
                {t('common.cancel')}
              </Button>
              <Button
                onClick={() => showDeleteDialog && handleDeleteConfirm(showDeleteDialog)}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                disabled={deleteConversationMutation.isPending}
              >
                {deleteConversationMutation.isPending ? t('common.deleting') : t('common.delete')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <BottomNavigation currentPage="messages" />
    </div>
  );
}
