import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import BottomNavigation from "@/components/BottomNavigation";
import { Users, MessageCircle } from "lucide-react";
import type { Conversation } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";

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
                className="bg-white rounded-2xl shadow-sm p-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => {
                  setLocation(`/conversation/${conversation.id}`);
                }}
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
                      {conversation.item.title}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNavigation currentPage="messages" />
    </div>
  );
}
