import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ArrowLeft, History, Package } from "lucide-react";
import type { Item } from "@shared/schema";

export default function PurchaseHistory() {
  const [, setLocation] = useLocation();
  const { t } = useTranslation();

  const { data: purchaseHistory = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/purchase-history"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-cream">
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
            <h1 className="text-lg font-semibold text-text-dark">{t('purchase_history.title')}</h1>
            <div className="w-10" />
          </div>
        </header>
        <div className="px-4 py-6">
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm p-4 animate-pulse">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gray-200 rounded-xl"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                  </div>
                </div>
              </div>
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
          <h1 className="text-lg font-semibold text-text-dark">{t('purchase_history.title')}</h1>
          <div className="w-10" />
        </div>
      </header>

      <div className="px-4 py-6">
        {purchaseHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Package className="w-12 h-12 text-text-secondary mb-4" />
            <h2 className="text-lg font-semibold text-text-dark mb-2">No purchases yet</h2>
            <p className="text-text-secondary text-center mb-6">
              When you complete purchases, they'll appear here for easy reference.
            </p>
            <Button
              onClick={() => setLocation("/")}
              className="bg-primary-teal text-white hover:bg-primary-teal/90"
            >
              Browse Items
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text-dark">
                {purchaseHistory.length} {purchaseHistory.length === 1 ? t('purchase_history.purchase') : t('purchase_history.purchases')}
              </h2>
            </div>
            <div className="space-y-4">
              {purchaseHistory.map((purchase) => (
                <div key={purchase.id} className="bg-white rounded-2xl shadow-sm p-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-xl overflow-hidden">
                      {purchase.item?.images && purchase.item.images.length > 0 ? (
                        <img
                          src={purchase.item.images[0].startsWith('http') ? purchase.item.images[0] : `/uploads/${purchase.item.images[0]}`}
                          alt={purchase.item.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            target.parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center bg-gray-100"><div class="w-8 h-8 text-gray-400">📦</div></div>';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100">
                          <Package className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-text-dark">{purchase.item?.title}</h3>
                      <p className="text-sm text-text-secondary">
                        {purchase.isFree || !purchase.price || purchase.price === "0" ? "Free" : `CHF ${purchase.price}`}
                      </p>
                      <p className="text-xs text-text-secondary mt-1">
                        Purchased on {purchase.createdAt ? new Date(purchase.createdAt).toLocaleDateString() : 'Unknown date'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}