import { Star } from "lucide-react";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

interface RatingDisplayProps {
  userId: string;
  isClickable?: boolean;
  onRatingClick?: () => void;
  size?: "sm" | "md" | "lg";
}

interface RatingData {
  averageRating: number;
  totalReviews: number;
}

export default function RatingDisplay({ 
  userId, 
  isClickable = false, 
  onRatingClick,
  size = "md" 
}: RatingDisplayProps) {
  const queryClient = useQueryClient();

  const { data: rating, isLoading, error } = useQuery<RatingData>({
    queryKey: [`/api/rating/${userId}`],
    enabled: !!userId,
    staleTime: 0, // Always fetch fresh data
  });

  // Debug logging
  console.log('RatingDisplay - userId:', userId, 'data:', rating, 'isLoading:', isLoading, 'error:', error);

  const sizeClasses = {
    sm: "w-3 h-3",
    md: "w-4 h-4", 
    lg: "w-5 h-5"
  };

  const textSizeClasses = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base"
  };

  if (isLoading) {
    return (
      <div className="flex items-center space-x-1 animate-pulse">
        <div className={`${sizeClasses[size]} bg-gray-200 rounded`}></div>
        <div className="bg-gray-200 rounded w-8 h-4"></div>
      </div>
    );
  }

  const averageRating = rating?.averageRating ?? 0;
  const totalReviews = rating?.totalReviews ?? 0;
  
  // More detailed debugging
  console.log('RatingDisplay detailed - raw rating:', rating, 'averageRating:', averageRating, 'totalReviews:', totalReviews, 'typeof totalReviews:', typeof totalReviews);

  const handleClick = () => {
    if (isClickable && onRatingClick) {
      onRatingClick();
    }
  };

  return (
    <div 
      className={`flex items-center space-x-1 ${isClickable ? 'cursor-pointer hover:opacity-80' : ''}`}
      onClick={handleClick}
    >
      <Star className={`${sizeClasses[size]} fill-yellow-400 text-yellow-400`} />
      <span className={`${textSizeClasses[size]} font-medium text-text-dark`}>
        {totalReviews > 0 ? averageRating.toFixed(1) : "New"}
      </span>
      {totalReviews > 0 && (
        <span className={`${textSizeClasses[size]} text-text-secondary`}>
          ({totalReviews})
        </span>
      )}
    </div>
  );
}