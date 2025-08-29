import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import BottomNavigation from "@/components/BottomNavigation";
import { Plus, Megaphone, ThumbsUp, MessageCircle, Send, MoreHorizontal, Trash2, MapPin } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { CommunityPost } from "@shared/schema";
import { getMainAreaForLocation, getCityRegionDisplay, SWISS_CITIES } from "@shared/cities";

export default function Community() {
  const [newPostContent, setNewPostContent] = useState("");
  const [showNewPostForm, setShowNewPostForm] = useState(false);
  const { user, refetchUser } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const { data: posts = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/community"],
  });

  // Refresh community posts when user location changes
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["/api/community"] });
  }, [user?.location, queryClient]);

  const createPostMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          type: "post",
        }),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to create post");
      return response.json();
    },
    onSuccess: () => {
      setNewPostContent("");
      setShowNewPostForm(false);
      queryClient.invalidateQueries({ queryKey: ["/api/community"] });
      toast({
        title: t('community.post_created'),
        description: t('community.post_shared'),
      });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (postId: number) => {
      const response = await fetch(`/api/community/${postId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete post");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community"] });
      toast({
        title: t('community.post_deleted'),
        description: t('community.post_deleted_success'),
      });
    },
  });

  const likePostMutation = useMutation({
    mutationFn: async (postId: number) => {
      const response = await fetch(`/api/community/${postId}/like`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to like post");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community"] });
    },
  });

  const formatTime = (date: string | Date) => {
    const now = new Date();
    const postDate = new Date(date);
    const diffInHours = Math.floor((now.getTime() - postDate.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return t('community.just_now');
    if (diffInHours < 24) return t('community.hours_ago', { hours: diffInHours });
    const diffInDays = Math.floor(diffInHours / 24);
    return t('community.days_ago', { days: diffInDays });
  };

  const handleSubmitPost = () => {
    if (newPostContent.trim()) {
      createPostMutation.mutate(newPostContent.trim());
    }
  };

  return (
    <div className="min-h-screen bg-bg-cream pb-24">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 border-b border-light-gray/50">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-text-dark">Community</h1>
            <div className="flex items-center space-x-1">
              <MapPin className="w-3 h-3 text-text-secondary" />
              <span className="text-xs text-text-secondary">
                {user?.location ? (() => {
                  const mainArea = getMainAreaForLocation(user.location);
                  if (mainArea) {
                    // Get the main city name and add "area"
                    const mainCityName = SWISS_CITIES.find(c => c.id === mainArea)?.name || mainArea;
                    return `${mainCityName} ${t('community.area')}`;
                  }
                  return `${user.location} ${t('community.area')}`;
                })() : 'Loading...'}
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-light-gray/50"
            onClick={() => setShowNewPostForm(!showNewPostForm)}
          >
            <Plus className="w-5 h-5 text-text-secondary" />
          </Button>
        </div>
      </header>

      {/* Community Introduction */}
      <div className="px-4 py-4">
        <div className="bg-white/80 rounded-2xl p-4 mb-4 border border-light-gray/30">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-primary-teal/10 rounded-full flex items-center justify-center flex-shrink-0">
              <Megaphone className="w-5 h-5 text-primary-teal" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-text-dark mb-2">
                {t('community.welcome_title')}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {t('community.welcome_description')}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4">
        {/* New Post Form */}
        {showNewPostForm && (
          <div className="bg-white rounded-2xl shadow-sm p-4 mb-4">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-primary-teal rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-sm">
                  {user?.firstName?.charAt(0) || user?.id?.substring(0, 2).toUpperCase()}
                </span>
              </div>
              <div>
                <h3 className="font-medium text-text-dark">
                  {user?.firstName || "You"}
                </h3>
              </div>
            </div>
            <Textarea
              placeholder={t('community.share_placeholder')}
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              className="w-full p-3 border border-light-gray rounded-xl mb-3 min-h-[80px]"
            />
            <div className="flex justify-end space-x-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setShowNewPostForm(false);
                  setNewPostContent("");
                }}
              >
                {t('community.cancel')}
              </Button>
              <Button
                className="bg-primary-teal hover:bg-primary-teal/90 text-white"
                onClick={handleSubmitPost}
                disabled={!newPostContent.trim() || createPostMutation.isPending}
              >
                <Send className="w-4 h-4 mr-2" />
                {createPostMutation.isPending ? t('community.posting') : t('community.post_button')}
              </Button>
            </div>
          </div>
        )}

        {/* Posts Feed */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm p-4 animate-pulse">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full" />
                  <div className="space-y-1">
                    <div className="h-4 bg-gray-200 rounded w-24" />
                    <div className="h-3 bg-gray-200 rounded w-16" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-light-gray rounded-full flex items-center justify-center mx-auto mb-4">
              <Megaphone className="w-8 h-8 text-text-secondary" />
            </div>
            <h3 className="text-lg font-semibold text-text-dark mb-2">{t('community.no_posts')}</h3>
            <p className="text-text-secondary mb-6">
              {t('community.be_first')}
            </p>
            <Button
              className="bg-primary-teal hover:bg-primary-teal/90 text-white"
              onClick={() => setShowNewPostForm(true)}
            >
              {t('community.create_post')}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <div key={post.id} className="bg-white rounded-2xl shadow-sm p-4">
                <div className="flex items-center space-x-3 mb-3">
                  {post.type === "announcement" ? (
                    <div className="w-10 h-10 rounded-full bg-accent-coral flex items-center justify-center">
                      <Megaphone className="w-5 h-5 text-white" />
                    </div>
                  ) : post.author?.profileImageUrl ? (
                    <img
                      src={post.author.profileImageUrl}
                      alt={`${post.author.firstName} ${post.author.lastName}`}
                      className="w-10 h-10 rounded-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/default-avatar.svg";
                      }}
                    />
                  ) : (
                    <img
                      src="/default-avatar.svg"
                      alt={`${post.author?.firstName} ${post.author?.lastName}`}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  )}
                  <div className="flex-1">
                    <h3 className="font-medium text-text-dark">
                      {post.type === "announcement" 
                        ? t('community.announcement') 
                        : `${post.author?.firstName || t('community.community')} ${post.author?.lastName || t('community.member')}`.trim()
                      }
                    </h3>
                    <span className="text-xs text-text-secondary">
                      {post.type === "announcement" ? t('community.posted_by_admin') : ""}
                      {formatTime(post.createdAt!)}
                    </span>
                  </div>
                  
                  {/* Show delete button only for post author */}
                  {user?.id === post.authorId && post.type !== "announcement" && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4 text-text-secondary" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem 
                          onClick={() => deletePostMutation.mutate(post.id)}
                          className="text-red-600 hover:text-red-700"
                          disabled={deletePostMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          {t('community.delete_post')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>

                {post.title && (
                  <h4 className="font-semibold text-text-dark mb-2">{post.title}</h4>
                )}
                
                <p className="text-text-dark mb-3">{post.content}</p>

                <div className="flex items-center space-x-4">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-primary-teal p-0 h-auto hover:bg-primary-teal/10"
                    onClick={() => likePostMutation.mutate(post.id)}
                    disabled={likePostMutation.isPending}
                  >
                    <ThumbsUp className="w-4 h-4 mr-1" />
                    <span className="text-sm">{post.likesCount || 0} {t('community.likes')}</span>
                  </Button>
                  <Button variant="ghost" size="sm" className="text-text-secondary p-0 h-auto">
                    <MessageCircle className="w-4 h-4 mr-1" />
                    <span className="text-sm">{post.commentsCount || 0} {t('community.comments')}</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNavigation currentPage="community" />
    </div>
  );
}
