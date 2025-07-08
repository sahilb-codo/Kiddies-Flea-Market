import { useTranslation } from "react-i18next";

export const categories = [
  { value: "clothes", label: "Clothes" },
  { value: "shoes", label: "Shoes" },
  { value: "toys-games", label: "Toys & Games" },
  { value: "baby-gear", label: "Baby Gear" },
  { value: "furniture", label: "Furniture" },
  { value: "books-learning", label: "Books & Learning" },
  { value: "outdoor-sports", label: "Outdoor & Sports" },
  { value: "party-seasonal", label: "Party & Seasonal" },
  { value: "feeding-nursing", label: "Feeding & Nursing" },
];

export function useTranslatedCategories() {
  const { t } = useTranslation();
  
  return categories.map(category => ({
    ...category,
    label: t(`categories.${category.value}`)
  }));
}

export function getCategoryLabel(categoryValue: string): string {
  const category = categories.find(cat => cat.value === categoryValue);
  return category ? category.label : categoryValue;
}