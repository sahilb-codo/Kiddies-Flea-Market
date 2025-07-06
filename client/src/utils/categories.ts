import { useTranslation } from 'react-i18next';

export const categoryKeys = [
  { value: "clothes", key: "categories.clothes" },
  { value: "shoes", key: "categories.shoes" },
  { value: "toys-games", key: "categories.toys-games" },
  { value: "baby-gear", key: "categories.baby-gear" },
  { value: "furniture", key: "categories.furniture" },
  { value: "books-learning", key: "categories.books-learning" },
  { value: "outdoor-sports", key: "categories.outdoor-sports" },
  { value: "party-seasonal", key: "categories.party-seasonal" },
  { value: "feeding-nursing", key: "categories.feeding-nursing" },
];

export function useTranslatedCategories() {
  const { t } = useTranslation();
  
  return categoryKeys.map(cat => ({
    value: cat.value,
    label: t(cat.key)
  }));
}

export function getCategoryLabel(categoryValue: string, t: any): string {
  const categoryKey = categoryKeys.find(cat => cat.value === categoryValue);
  return categoryKey ? t(categoryKey.key) : categoryValue;
}