import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { User } from "lucide-react";

interface Buyer {
  id: string;
  name: string;
  profileImageUrl: string | null;
  conversationId: number;
}

interface BuyerSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemId: number;
  onSelectBuyer: (buyerId: string) => void;
}

export default function BuyerSelectionDialog({
  open,
  onOpenChange,
  itemId,
  onSelectBuyer,
}: BuyerSelectionDialogProps) {
  const { t } = useTranslation();
  const [selectedBuyerId, setSelectedBuyerId] = useState<string>("");

  const { data: buyers = [], isLoading } = useQuery<Buyer[]>({
    queryKey: ["/api/items", itemId, "potential-buyers"],
    enabled: open && !!itemId,
  });

  const handleConfirm = () => {
    if (selectedBuyerId) {
      onSelectBuyer(selectedBuyerId);
      onOpenChange(false);
    }
  };

  const handleCancel = () => {
    setSelectedBuyerId("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('listings.select_buyer')}</DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-primary-teal border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : buyers.length === 0 ? (
            <p className="text-center text-text-secondary py-8">
              {t('listings.no_interested_buyers')}
            </p>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-text-secondary">
                {t('listings.select_buyer_description')}
              </p>
              
              <RadioGroup
                value={selectedBuyerId}
                onValueChange={setSelectedBuyerId}
                className="space-y-3"
              >
                {buyers.map((buyer) => (
                  <div key={buyer.id} className="flex items-center space-x-3">
                    <RadioGroupItem value={buyer.id} id={buyer.id} />
                    <Label htmlFor={buyer.id} className="flex items-center space-x-3 cursor-pointer flex-1">
                      <img
                        src={buyer.profileImageUrl || "/default-avatar.svg"}
                        alt={buyer.name}
                        className="w-8 h-8 rounded-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = "/default-avatar.svg";
                        }}
                      />
                      <span className="text-text-dark font-medium">{buyer.name}</span>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>
            {t('common.cancel')}
          </Button>
          <Button 
            onClick={handleConfirm}
            disabled={!selectedBuyerId || buyers.length === 0}
          >
            {t('listings.mark_as_sold')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}