import { MapPin, Clock } from "lucide-react";
import type { Item } from "@shared/schema";

interface ItemCardProps {
  item: Item;
  onClick: () => void;
}

export default function ItemCard({ item, onClick }: ItemCardProps) {
  const formatTime = (date: string | Date) => {
    const now = new Date();
    const itemDate = new Date(date);
    const diffInHours = Math.floor((now.getTime() - itemDate.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const displayPrice = item.isFree ? "FREE" : `CHF ${item.price}`;
  const priceColor = item.isFree ? "text-accent-coral" : "text-primary-teal";

  return (
    <div
      className="item-card bg-white rounded-2xl shadow-sm mb-4 overflow-hidden cursor-pointer"
      onClick={onClick}
    >
      {/* Item Image */}
      <div className="w-full h-48 bg-gray-200">
        {item.images && item.images.length > 0 ? (
          <img
            src={item.images[0]}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-light-gray">
            <span className="text-text-secondary">No image</span>
          </div>
        )}
      </div>

      {/* Item Details */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-medium text-text-dark text-lg flex-1 line-clamp-1">
            {item.title}
          </h3>
          <span className={`text-lg font-semibold ml-2 ${priceColor}`}>
            {displayPrice}
          </span>
        </div>

        {item.description && (
          <p className="text-text-secondary text-sm mb-3 line-clamp-2">
            {item.description}
          </p>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1">
              <MapPin className="w-3 h-3 text-text-secondary" />
              <span className="text-sm text-text-secondary">{item.location}</span>
            </div>
            
            {(item.size || item.ageRange) && (
              <span className="text-sm bg-light-gray px-2 py-1 rounded-full text-text-secondary">
                {item.size || item.ageRange}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3 text-text-secondary" />
            <span className="text-xs text-text-secondary">
              {formatTime(item.createdAt!)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
