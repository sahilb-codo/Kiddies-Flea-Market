import { useState } from "react";
import { Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ReviewFormProps {
  purchase: {
    purchase: {
      id: number;
      sellerId: string;
    };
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
  };
  onClose: () => void;
  onSuccess: () => void;
}

export default function ReviewForm({ purchase, onClose, onSuccess }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  console.log("ReviewForm rendered with state:", { rating, comment, commentLength: comment.trim().length });

  const createReviewMutation = useMutation({
    mutationFn: async (reviewData: {
      purchaseId: number;
      reviewedUserId: string;
      rating: number;
      comment: string;
    }) => {
      console.log("Submitting review with data:", reviewData);
      try {
        const response = await apiRequest("/api/reviews", "POST", reviewData);
        console.log("Review API response:", response);
        return response;
      } catch (error) {
        console.error("Review API error:", error);
        throw error;
      }
    },
    onSuccess: () => {
      toast({
        title: "Review submitted!",
        description: "Thank you for your feedback.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rating"] });
      queryClient.invalidateQueries({ queryKey: ["/api/purchases-for-review"] });
      onSuccess();
      onClose();
    },
    onError: (error) => {
      console.error("Review submission error:", error);
      toast({
        title: "Error",
        description: `Failed to submit review: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    console.log("handleSubmit called with:", { rating, comment: comment.trim(), commentLength: comment.trim().length });
    
    if (rating === 0) {
      console.log("Rating validation failed");
      toast({
        title: "Rating required",
        description: "Please select a star rating.",
        variant: "destructive",
      });
      return;
    }

    if (comment.trim().length < 10) {
      console.log("Comment validation failed");
      toast({
        title: "Comment too short",
        description: "Please write at least 10 characters about your experience.",
        variant: "destructive",
      });
      return;
    }

    console.log("About to call mutation with data:", {
      purchaseId: purchase.purchase.id,
      reviewedUserId: purchase.purchase.sellerId,
      rating,
      comment: comment.trim(),
    });

    createReviewMutation.mutate({
      purchaseId: purchase.purchase.id,
      reviewedUserId: purchase.purchase.sellerId,
      rating,
      comment: comment.trim(),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-light-gray/50">
          <h2 className="text-lg font-semibold text-text-dark">Rate Your Experience</h2>
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          {/* Item & Seller Info */}
          <div className="flex items-center space-x-3">
            <img
              src={purchase.item.images[0] || "/placeholder-image.png"}
              alt={purchase.item.title}
              className="w-12 h-12 rounded-lg object-cover"
            />
            <div className="flex-1">
              <h3 className="font-medium text-text-dark">{purchase.item.title}</h3>
              <p className="text-sm text-text-secondary">
                Purchased from {purchase.seller.firstName} {purchase.seller.lastName}
              </p>
            </div>
          </div>

          {/* Rating Stars */}
          <div>
            <label className="block text-sm font-medium text-text-dark mb-3">
              How was your experience?
            </label>
            <div className="flex items-center space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 transition-colors ${
                      star <= (hoveredRating || rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div>
            <label className="block text-sm font-medium text-text-dark mb-2">
              Tell others about your experience
            </label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Describe your experience with this item and seller..."
              className="min-h-[100px] resize-none"
              maxLength={500}
            />
            <p className="text-xs text-text-secondary mt-1">
              {comment.length}/500 characters (minimum 10)
            </p>
          </div>

          {/* Submit Button */}
          <Button
            onClick={() => {
              console.log("Button clicked! State:", { 
                rating, 
                commentLength: comment.trim().length, 
                isPending: createReviewMutation.isPending,
                isDisabled: rating === 0 || comment.trim().length < 10 || createReviewMutation.isPending
              });
              handleSubmit();
            }}
            disabled={rating === 0 || comment.trim().length < 10 || createReviewMutation.isPending}
            className="w-full"
          >
            {createReviewMutation.isPending ? "Submitting..." : "Submit Review"}
          </Button>
        </div>
      </div>
    </div>
  );
}