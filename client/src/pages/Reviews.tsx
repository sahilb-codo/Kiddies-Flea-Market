import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import ReviewForm from "@/components/ReviewForm";

export default function Reviews() {
  const [, setLocation] = useLocation();
  const [selectedPurchase, setSelectedPurchase] = useState<any>(null);
  const { t } = useTranslation();

  const { data: purchases, isLoading, refetch } = useQuery({
    queryKey: ["/api/purchases-for-review"],
  });

  const handleReviewSuccess = () => {
    refetch();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-cream">
        <div className="animate-pulse p-4">
          <div className="h-8 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-cream">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 border-b border-light-gray/50">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-light-gray/50"
            onClick={() => setLocation("/profile")}
          >
            <ArrowLeft className="w-5 h-5 text-text-dark" />
          </Button>
          <h1 className="text-lg font-semibold text-text-dark">{t('reviews.leave_reviews')}</h1>
          <div className="w-10 h-10"></div>
        </div>
      </header>

      <div className="p-4">
        {!purchases || (purchases as any[]).length === 0 ? (
          <div className="text-center py-12">
            <p className="text-text-secondary">{t('reviews.no_purchases')}</p>
            <p className="text-sm text-text-secondary mt-2">
              {t('reviews.reviews_after_purchase')}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary mb-4">
              {t('reviews.help_other_parents')}
            </p>
            
            {(purchases as any[]).map((purchase: any) => (
              <div
                key={purchase.purchase.id}
                className="bg-white rounded-xl p-4 shadow-sm"
              >
                <div className="flex items-center space-x-3">
                  <img
                    src={purchase.item.images[0] || "/placeholder-image.png"}
                    alt={purchase.item.title}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <h3 className="font-medium text-text-dark">{purchase.item.title}</h3>
                    <p className="text-sm text-text-secondary">
                      {t('reviews.purchased_from', { name: `${purchase.seller.firstName} ${purchase.seller.lastName}` })}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {new Date(purchase.purchase.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setSelectedPurchase(purchase)}
                    className="bg-primary-teal text-white hover:bg-primary-teal/90"
                  >
                    {t('reviews.review')}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedPurchase && (
        <ReviewForm
          purchase={selectedPurchase}
          onClose={() => setSelectedPurchase(null)}
          onSuccess={handleReviewSuccess}
        />
      )}
    </div>
  );
}