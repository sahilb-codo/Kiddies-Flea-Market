import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      // Header
      search: 'Search',
      search_placeholder: 'Search items...',
      
      // Home page
      home: {
        all_items: 'All Items',
        showing_items_in: 'Showing items in',
        change: 'Change',
        all_sizes: 'All Sizes',
        n_sizes: '{{count}} sizes',
        select_multiple_sizes: 'Select multiple sizes:',
        no_items: 'No items found',
        be_first_to_post: 'Be the first to post an item in this category!',
        post_first_item: 'Post First Item',
      },
      
      // Categories
      categories: {
        clothes: 'Clothes',
        shoes: 'Shoes',
        'toys-games': 'Toys & Games',
        'baby-gear': 'Baby Gear',
        furniture: 'Furniture',
        'books-learning': 'Books & Learning',
        'outdoor-sports': 'Outdoor & Sports',
        'party-seasonal': 'Party & Seasonal',
        'feeding-nursing': 'Feeding & Nursing',
      },
      
      // Navigation
      nav: {
        home: 'Home',
        messages: 'Messages',
        post: 'Post Item',
        community: 'Community',
        profile: 'Profile',
      },
      
      // Status labels
      status: {
        available: 'Available',
        reserved: 'Reserved',
        sold: 'Sold',
      },
      
      // Time formatting
      time: {
        just_now: 'Just now',
        hours_ago: '{{count}}h ago',
        days_ago: '{{count}}d ago',
      },
      
      // Common actions
      actions: {
        mark_as_available: 'Mark as Available',
        mark_as_reserved: 'Mark as Reserved',
        mark_as_sold: 'Mark as Sold',
        edit: 'Edit',
        delete: 'Delete',
        save: 'Save',
        cancel: 'Cancel',
        submit: 'Submit',
        close: 'Close',
      },
    },
  },
  de: {
    translation: {
      // Header
      search: 'Suchen',
      search_placeholder: 'Artikel suchen...',
      
      // Home page
      home: {
        all_items: 'Alle Artikel',
        showing_items_in: 'Zeige Artikel in',
        change: 'Ändern',
        all_sizes: 'Alle Größen',
        n_sizes: '{{count}} Größen',
        select_multiple_sizes: 'Mehrere Größen auswählen:',
        no_items: 'Keine Artikel gefunden',
        be_first_to_post: 'Sei der erste, der einen Artikel in dieser Kategorie postet!',
        post_first_item: 'Ersten Artikel einstellen',
      },
      
      // Categories
      categories: {
        clothes: 'Kleidung',
        shoes: 'Schuhe',
        'toys-games': 'Spielzeug & Spiele',
        'baby-gear': 'Baby-Ausstattung',
        furniture: 'Möbel',
        'books-learning': 'Bücher & Lernen',
        'outdoor-sports': 'Outdoor & Sport',
        'party-seasonal': 'Party & Saisonal',
        'feeding-nursing': 'Füttern & Stillen',
      },
      
      // Navigation
      nav: {
        home: 'Startseite',
        messages: 'Chat',
        post: 'Einstellen',
        community: 'Community',
        profile: 'Profil',
      },
      
      // Status labels
      status: {
        available: 'Verfügbar',
        reserved: 'Reserviert',
        sold: 'Verkauft',
      },
      
      // Time formatting
      time: {
        just_now: 'Gerade eben',
        hours_ago: 'vor {{count}}h',
        days_ago: 'vor {{count}}T',
      },
      
      // Common actions
      actions: {
        mark_as_available: 'Als verfügbar markieren',
        mark_as_reserved: 'Als reserviert markieren',
        mark_as_sold: 'Als verkauft markieren',
        edit: 'Bearbeiten',
        delete: 'Löschen',
        save: 'Speichern',
        cancel: 'Abbrechen',
        submit: 'Absenden',
        close: 'Schließen',
      },
    },
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('language') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

export default i18n;