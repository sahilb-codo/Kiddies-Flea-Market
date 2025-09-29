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
        select_multiple_locations: 'Select multiple locations:',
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
      
      // Common text
      common: {
        cancel: 'Cancel',
        delete: 'Delete',
        deleting: 'Deleting...',
        error: 'Error',
      },
      
      // Validation messages
      validation: {
        title_required: 'Title is required',
        title_too_long: 'Title must be 50 characters or less',
        description_too_long: 'Description must be 500 characters or less',
        category_required: 'Category is required',
        location_required: 'Location is required',
        price_required: 'Price is required',
        size_required: 'Size is required for clothes and shoes',
      },
      
      // Auth
      auth: {
        welcome_title: 'Welcome to Kiddies Flea Market',
        welcome_subtitle: 'Join local parents in buying, selling, and sharing kids items',
        feature_community: 'Local Community',
        feature_community_desc: 'Connect with parents in your neighborhood',
        feature_messaging: 'Direct Messaging',
        feature_messaging_desc: 'Chat directly with buyers and sellers',
        feature_security: 'Secure & Safe',
        feature_security_desc: 'Verified accounts and secure transactions',
        secure_signin: 'Secure Sign-in',
        secure_signin_desc: 'We use a secure authentication system to protect your account. You\'ll be redirected to our secure login page.',
        get_started: 'Get Started',
        terms_privacy: 'By continuing, you agree to our terms of service and privacy policy.',
      },

      // Registration
      registration: {
        complete_title: 'Complete Your Profile',
        complete_subtitle: 'Just a few more details to get you started',
        personal_info: 'Personal Information',
        first_name_placeholder: 'Enter your first name',
        last_name_placeholder: 'Enter your last name',
        select_location: 'Select your location',
        email_preferences: 'Email Preferences',
        email_consent_info: 'Choose what emails you\'d like to receive. You can change these preferences anytime in your profile settings.',
        email_preferences_note: 'We respect your privacy and will never share your email address. You can unsubscribe from any email type at any time.',
        complete_registration: 'Complete Registration',
        completing: 'Completing...',
        success_title: 'Welcome to Kiddies Flea Market!',
        success_message: 'Your profile has been created successfully.',
        error_title: 'Registration Error',
        error_message: 'Failed to complete registration. Please try again.',
      },

      // Profile
      profile: {
        new_member: 'New',
        member_since: 'Member since',
        items_sold: 'Items sold',
        items_saved: 'Items saved',
        my_listings: 'My Listings',
        saved_items: 'Saved Items',
        purchase_history: 'Purchase History',
        view_past_purchases: 'View past purchases',
        active: 'Active',
        saved: 'Saved',
        active_listings: 'Active Listings',
        leave_reviews: 'Leave Reviews',
        rate_purchases: 'Rate your purchases',
        settings: 'Settings',
        account_preferences: 'Account preferences',
        sign_out: 'Sign out',
      },
      
      // Post Item Form
      post_item: {
        title: 'Post Item',
        image_required: 'Image is required',
        upload_images: 'Upload Images',
        add_photos: 'Add photos of your item',
        item_title: 'Item Title',
        title_placeholder: 'Enter item title',
        description: 'Description',
        description_placeholder: 'Describe your item (optional)',
        category: 'Category',
        select_category: 'Select a category',
        price: 'Price',
        price_placeholder: 'CHF',
        free_item: 'Free',
        size: 'Size',
        size_placeholder: 'e.g., 92, 3T',
        size_select_placeholder: 'Select',
        location: 'Location',
        select_location: 'Select location',
        age_range: 'Age Range (optional)',
        age_range_placeholder: 'e.g., 2-5 years',
        post_item: 'Post Item',
        posting: 'Posting...',
      },

      // Page titles
      listings: {
        title: 'My Listings',
        available: 'Available',
        reserved: 'Reserved',
        sold: 'Sold',
        mark_as_reserved: 'Mark as Reserved',
        mark_as_sold: 'Mark as Sold',
        mark_as_available: 'Mark as Available',
        view: 'View',
        edit: 'Edit',
        delete: 'Delete',
        archive: 'Remove from listings',
        item_archived: 'Item archived',
        item_archived_description: 'Item removed from your active listings but conversations remain accessible.',
        archive_failed: 'Failed to archive item',
        select_buyer: 'Select Buyer',
        select_buyer_description: 'Who did you sell this item to?',
        no_interested_buyers: 'No one has messaged you about this item yet.',
      },
      
      purchase_history: {
        title: 'Purchase History',
        purchase: 'purchase',
        purchases: 'purchases',
      },
      
      saved_items: {
        title: 'Saved Items',
        saved_item: 'saved item',
        saved_items: 'saved items',
      },
      
      // Support
      support: {
        title: 'Help & Support',
        quick_contact: 'Quick Contact',
        response_time: 'Response Time',
        response_promise: 'We respond within 24 hours',
        report_issue: 'Report Issue',
        category: 'Category',
        select_category: 'Select a category',
        subject: 'Subject',
        subject_placeholder: 'Brief description of your issue',
        message: 'Message',
        message_placeholder: 'Provide details about your issue',
        submit: 'Submit',
        faq_title: 'Frequently Asked Questions',
        faq_posting: 'How do I post an item?',
        faq_posting_answer: 'Click the "Post" button in the navigation, add photos and details, then submit.',
        faq_messaging: 'How does messaging work?',
        faq_messaging_answer: 'Click "Message Seller" on any item to start a conversation with the seller.',
        faq_safety: 'Is it safe to meet sellers?',
        faq_safety_answer: 'Always meet in public places and trust your instincts. Report any suspicious behavior.',
        bug_report: 'Bug Report',
        feature_request: 'Feature Request',
        account_issue: 'Account Issue',
        other: 'Other',
        error: 'Error',
        fill_all_fields: 'Please fill in all required fields',
        success_title: 'Request Submitted',
        success_message: 'Your support request has been submitted successfully',
        submit_error: 'Failed to submit support request. Please try again.',
      },
      
      // Notifications
      notifications: {
        enable_push_title: 'Enable Push Notifications',
        enable_web_title: 'Enable Notifications', 
        push_description: 'Get instant notifications when you receive new messages, even when the app is closed.',
        web_description: 'Get notified when you receive new messages while browsing.',
        feature_instant: 'Instant message alerts',
        feature_messages: 'Never miss important conversations', 
        feature_privacy: 'You can disable anytime in settings',
        enable_button: 'Enable Notifications',
        enabling: 'Enabling...',
        skip_button: 'Maybe Later',
        native_note: 'Notifications work best in the native app'
      },

      // Draft persistence
      draft: {
        restored: 'Draft Restored',
        restored_description: 'Your previous work has been restored. You can continue where you left off.',
        cleared: 'Draft Cleared',
        cleared_description: 'Draft has been cleared successfully.',
        clear: 'Clear Draft'
      },
      
      // Settings
      settings: {
        title: 'Settings',
        location: 'Location',
        language: 'Language',
        email: 'Email',
        email_address: 'Email Address',
        email_editable_note: 'You can update your email address here. This will be used for notifications and account recovery.',
        first_name: 'First Name',
        last_name: 'Last Name',
        phone_optional: 'Phone (Optional)',
        personal_information: 'Personal Information',
        save_changes: 'Save Changes',
        saving: 'Saving...',
        profile_photo: 'Profile Photo',
        profile_photo_upload: 'Click the camera icon to upload a new profile picture',
        profile_photo_formats: 'JPG, PNG, GIF up to 5MB',
        password: 'Password',
        change_password: 'Change Password',
        cancel: 'Cancel',
        current_password: 'Current Password',
        current_password_placeholder: 'Enter your current password',
        new_password: 'New Password',
        new_password_placeholder: 'Enter your new password',
        confirm_password: 'Confirm Password',
        confirm_password_placeholder: 'Confirm your new password',
        changing_password: 'Changing Password...',
        password_note: 'Your password is securely managed. Click "Change Password" to update it.',
        email_preferences: 'Email Preferences',
        email_preferences_description: 'Choose what emails you\'d like to receive from us',
        email_feature_updates: 'Feature Updates & New Features',
        email_feature_updates_description: 'Get notified about new app features and improvements',
        email_community_news: 'Community News & Events',
        email_community_news_description: 'Local community updates and marketplace events',
        email_seller_tips: 'Seller Tips & Best Practices',
        email_seller_tips_description: 'Tips to help you sell items more effectively',
        email_preferences_note: 'You can change these preferences anytime. We respect your privacy and will never share your email.',
      },
      
      // Languages
      languages: {
        english: 'English',
        german: 'German',
      },
      
      // Install prompt
      install: {
        title: 'Install Kiddies App',
        description: 'Get quick access from your home screen',
        button: 'Install',
      },
      
      // App install banner
      app: {
        install_title: 'Get the Kiddies Flea Market App',
        install_description: 'Faster browsing, instant notifications, and works offline',
        ios_install_instructions: 'Tap the Share button (⬆️) in your browser, then "Add to Home Screen"',
        install: 'Install',
        add_to_home: 'Add to Home',
        get_app: 'Get App',
      },
      
      // Messages
      messages: {
        title: 'Messages',
        no_messages: 'No messages yet',
        start_conversation: 'Start a conversation by messaging sellers about items you\'re interested in.',
        browse_items: 'Browse Items',
        delete_conversation: 'Delete Conversation',
        delete_conversation_desc: 'Are you sure you want to delete this conversation? This action cannot be undone.',
        conversation_deleted: 'Conversation Deleted',
        conversation_deleted_desc: 'The conversation has been deleted successfully.',
        delete_error: 'Failed to delete conversation. Please try again.',
        deleted_item: 'Deleted item',
      },
      
      // Community
      community: {
        welcome_title: 'Welcome to your local community!',
        welcome_description: 'Share anything relevant for all users: local events, looking for specific items, questions for the community, or helpful tips for parents in your area.',
        no_posts: 'No posts yet',
        be_first: 'Be the first to share something with the community!',
        create_post: 'Create Post',
        share_placeholder: 'Share something with the community...',
        post_button: 'Post',
        cancel: 'Cancel',
        post_created: 'Post Created',
        post_shared: 'Your post has been shared with the community',
        just_now: 'Just now',
        hours_ago: '{{hours}}h ago',
        days_ago: '{{days}}d ago',
        posting: 'Posting...',
        announcement: 'Announcement',
        community: 'Community',
        member: 'Member',
        posted_by_admin: 'Posted by admin • ',
        likes: 'likes',
        comments: 'comments',
        delete_post: 'Delete Post',
        post_deleted: 'Post Deleted',
        post_deleted_success: 'Your post has been deleted successfully',
        area: 'area',
      },
      
      // Reviews
      reviews: {
        leave_reviews: 'Leave Reviews',
        no_purchases: 'No purchases to review yet',
        reviews_after_purchase: 'Reviews become available after completing purchases.',
        help_other_parents: 'Help other parents by sharing your experience with these purchases.',
        purchased_from: 'Purchased from {{name}}',
        review: 'Review',
      },
      
      // Landing page
      landing: {
        tagline: 'The Swiss marketplace for kids\' items in your neighborhood',
        local_focus: 'Local Focus',
        local_focus_description: 'Find items in your neighborhood',
        community_driven: 'Community Driven',
        community_driven_description: 'Connect with local parents and families',
        easy_communication: 'Easy Communication',
        easy_communication_description: 'Simple messaging between buyers and sellers',
        get_started: 'Get Started',
        join_community: 'Join the local kids\' items community today',
        select_location: 'Select Your Location',
        choose_city: 'Choose your city to see relevant items and connect with local families',
        location_required: 'Please select your location to continue',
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
        select_multiple_locations: 'Mehrere Standorte auswählen:',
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
      
      // Common text
      common: {
        cancel: 'Abbrechen',
        delete: 'Löschen',
        deleting: 'Löschen...',
        error: 'Fehler',
      },
      
      // Validation messages
      validation: {
        title_required: 'Titel ist erforderlich',
        title_too_long: 'Titel darf maximal 50 Zeichen lang sein',
        description_too_long: 'Beschreibung darf maximal 500 Zeichen lang sein',
        category_required: 'Kategorie ist erforderlich',
        location_required: 'Standort ist erforderlich',
        price_required: 'Preis ist erforderlich',
        size_required: 'Größe ist für Kleidung und Schuhe erforderlich',
      },
      
      // Auth
      auth: {
        welcome_title: 'Willkommen bei Kiddies Flea Market',
        welcome_subtitle: 'Schließen Sie sich lokalen Eltern beim Kaufen, Verkaufen und Teilen von Kinderartikeln an',
        feature_community: 'Lokale Gemeinschaft',
        feature_community_desc: 'Vernetzen Sie sich mit Eltern in Ihrer Nachbarschaft',
        feature_messaging: 'Direktnachrichten',
        feature_messaging_desc: 'Chatten Sie direkt mit Käufern und Verkäufern',
        feature_security: 'Sicher & Geschützt',
        feature_security_desc: 'Verifizierte Konten und sichere Transaktionen',
        secure_signin: 'Sichere Anmeldung',
        secure_signin_desc: 'Wir verwenden ein sicheres Authentifizierungssystem zum Schutz Ihres Kontos. Sie werden zu unserer sicheren Anmeldeseite weitergeleitet.',
        get_started: 'Loslegen',
        terms_privacy: 'Durch Fortfahren stimmen Sie unseren Nutzungsbedingungen und Datenschutzrichtlinien zu.',
      },

      // Registration
      registration: {
        complete_title: 'Profil vervollständigen',
        complete_subtitle: 'Nur noch ein paar Details, um loszulegen',
        personal_info: 'Persönliche Informationen',
        first_name_placeholder: 'Geben Sie Ihren Vornamen ein',
        last_name_placeholder: 'Geben Sie Ihren Nachnamen ein',
        select_location: 'Wählen Sie Ihren Standort',
        email_preferences: 'E-Mail-Einstellungen',
        email_consent_info: 'Wählen Sie aus, welche E-Mails Sie erhalten möchten. Sie können diese Einstellungen jederzeit in Ihren Profileinstellungen ändern.',
        email_preferences_note: 'Wir respektieren Ihre Privatsphäre und geben Ihre E-Mail-Adresse niemals weiter. Sie können sich jederzeit von jeder E-Mail-Art abmelden.',
        complete_registration: 'Registrierung abschließen',
        completing: 'Wird abgeschlossen...',
        success_title: 'Willkommen bei Kiddies Flea Market!',
        success_message: 'Ihr Profil wurde erfolgreich erstellt.',
        error_title: 'Registrierungsfehler',
        error_message: 'Registrierung konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut.',
      },

      // Profile
      profile: {
        new_member: 'Neu',
        member_since: 'Mitglied seit',
        items_sold: 'Verkaufte Artikel',
        items_saved: 'Gespeicherte Artikel',
        my_listings: 'Meine Anzeigen',
        saved_items: 'Gespeicherte Artikel',
        purchase_history: 'Kaufhistorie',
        view_past_purchases: 'Vergangene Käufe anzeigen',
        active: 'Aktive',
        saved: 'Gespeichert',
        active_listings: 'Aktive Anzeigen',
        leave_reviews: 'Bewertungen abgeben',
        rate_purchases: 'Bewerte deine Käufe',
        settings: 'Einstellungen',
        account_preferences: 'Kontoeinstellungen',
        sign_out: 'Abmelden',
      },
      
      // Post Item Form
      post_item: {
        title: 'Artikel einstellen',
        image_required: 'Bild ist erforderlich',
        upload_images: 'Bilder hochladen',
        add_photos: 'Fügen Sie Fotos Ihres Artikels hinzu',
        item_title: 'Artikel-Titel',
        title_placeholder: 'Was verkaufst du?',
        description: 'Beschreibung',
        description_placeholder: 'Beschreibe den Zustand, das Alter des Artikels, etc.',
        category: 'Kategorie',
        select_category: 'Kategorie...',
        price: 'Preis',
        price_placeholder: 'CHF',
        free_item: 'Kostenlos',
        size: 'Größe',
        size_placeholder: 'z.B. Groß, 3T',
        size_select_placeholder: 'Auswählen',
        location: 'Standort',
        select_location: 'Standort auswählen', 
        age_range: 'Altersbereich (optional)',
        age_range_placeholder: 'z.B., 2-5 Jahre',
        post_item: 'Artikel einstellen',
        posting: 'Wird eingestellt...',
      },

      // Page titles
      
      purchase_history: {
        title: 'Kaufhistorie',
        purchase: 'Kauf',
        purchases: 'Käufe',
      },
      
      saved_items: {
        title: 'Gespeicherte Artikel',
        saved_item: 'gespeicherter Artikel',
        saved_items: 'gespeicherte Artikel',
      },
      
      // Support
      support: {
        title: 'Hilfe & Support',
        quick_contact: 'Schneller Kontakt',
        response_time: 'Antwortzeit',
        response_promise: 'Wir antworten innerhalb von 24 Stunden',
        report_issue: 'Problem melden',
        category: 'Kategorie',
        select_category: 'Kategorie auswählen',
        subject: 'Betreff',
        subject_placeholder: 'Kurze Beschreibung Ihres Problems',
        message: 'Nachricht',
        message_placeholder: 'Geben Sie Details zu Ihrem Problem an',
        submit: 'Absenden',
        faq_title: 'Häufig gestellte Fragen',
        faq_posting: 'Wie stelle ich einen Artikel ein?',
        faq_posting_answer: 'Klicken Sie auf "Einstellen" in der Navigation, fügen Sie Fotos und Details hinzu und senden Sie ab.',
        faq_messaging: 'Wie funktioniert das Messaging?',
        faq_messaging_answer: 'Klicken Sie auf "Verkäufer kontaktieren" bei einem Artikel, um eine Unterhaltung zu beginnen.',
        faq_safety: 'Ist es sicher, Verkäufer zu treffen?',
        faq_safety_answer: 'Treffen Sie sich immer an öffentlichen Orten und vertrauen Sie Ihrem Bauchgefühl. Melden Sie verdächtiges Verhalten.',
        bug_report: 'Fehlerbericht',
        feature_request: 'Funktionswunsch',
        account_issue: 'Kontoproblem',
        other: 'Sonstiges',
        error: 'Fehler',
        fill_all_fields: 'Bitte füllen Sie alle erforderlichen Felder aus',
        success_title: 'Anfrage eingereicht',
        success_message: 'Ihre Support-Anfrage wurde erfolgreich eingereicht',
        submit_error: 'Fehler beim Einreichen der Support-Anfrage. Bitte versuchen Sie es erneut.',
      },
      
      // Settings
      settings: {
        title: 'Einstellungen',
        location: 'Standort',
        language: 'Sprache',
        email: 'E-Mail',
        email_address: 'E-Mail-Adresse',
        email_editable_note: 'Sie können Ihre E-Mail-Adresse hier aktualisieren. Diese wird für Benachrichtigungen und Kontowiederherstellung verwendet.',
        first_name: 'Vorname',
        last_name: 'Nachname',
        phone_optional: 'Telefon (Optional)',
        personal_information: 'Persönliche Informationen',
        save_changes: 'Änderungen speichern',
        saving: 'Speichere...',
        profile_photo: 'Profilbild',
        profile_photo_upload: 'Klicken Sie auf das Kamera-Symbol, um ein neues Profilbild hochzuladen',
        profile_photo_formats: 'JPG, PNG, GIF bis zu 5MB',
        password: 'Passwort',
        change_password: 'Passwort ändern',
        cancel: 'Abbrechen',
        current_password: 'Aktuelles Passwort',
        current_password_placeholder: 'Geben Sie Ihr aktuelles Passwort ein',
        new_password: 'Neues Passwort',
        new_password_placeholder: 'Geben Sie Ihr neues Passwort ein',
        confirm_password: 'Passwort bestätigen',
        confirm_password_placeholder: 'Bestätigen Sie Ihr neues Passwort',
        changing_password: 'Passwort wird geändert...',
        password_note: 'Ihr Passwort wird sicher verwaltet. Klicken Sie auf "Passwort ändern", um es zu aktualisieren.',
        email_preferences: 'E-Mail-Einstellungen',
        email_preferences_description: 'Wählen Sie aus, welche E-Mails Sie von uns erhalten möchten',
        email_feature_updates: 'Feature-Updates & Neue Funktionen',
        email_feature_updates_description: 'Benachrichtigungen über neue App-Features und Verbesserungen erhalten',
        email_community_news: 'Community-News & Events',
        email_community_news_description: 'Lokale Community-Updates und Marktplatz-Events',
        email_seller_tips: 'Verkäufer-Tipps & Best Practices',
        email_seller_tips_description: 'Tipps, um Ihre Artikel effektiver zu verkaufen',
        email_preferences_note: 'Sie können diese Einstellungen jederzeit ändern. Wir respektieren Ihre Privatsphäre und geben Ihre E-Mail niemals weiter.',
      },
      
      // Languages
      languages: {
        english: 'Englisch',
        german: 'Deutsch',
      },
      
      // Install prompt
      install: {
        title: 'Kiddies App installieren',
        description: 'Schnellzugriff von deinem Startbildschirm',
        button: 'Installieren',
      },
      
      // App install banner
      app: {
        install_title: 'Hol dir die Kiddies Flea Market App',
        install_description: 'Schnelleres Browsen, sofortige Benachrichtigungen und funktioniert offline',
        ios_install_instructions: 'Tippe auf die Teilen-Schaltfläche (⬆️) in deinem Browser, dann "Zum Home-Bildschirm"',
        install: 'Installieren',
        add_to_home: 'Zum Home hinzufügen',
        get_app: 'App holen',
      },
      
      // Messages
      messages: {
        title: 'Nachrichten',
        no_messages: 'Noch keine Nachrichten',
        start_conversation: 'Starte eine Unterhaltung, indem du Verkäufer über Artikel kontaktierst, die dich interessieren.',
        browse_items: 'Artikel durchsuchen',
        delete_conversation: 'Unterhaltung löschen',
        delete_conversation_desc: 'Bist du sicher, dass du diese Unterhaltung löschen möchtest? Diese Aktion kann nicht rückgängig gemacht werden.',
        conversation_deleted: 'Unterhaltung gelöscht',
        conversation_deleted_desc: 'Die Unterhaltung wurde erfolgreich gelöscht.',
        delete_error: 'Fehler beim Löschen der Unterhaltung. Bitte versuche es erneut.',
        deleted_item: 'Gelöschter Artikel',
      },
      
      // Community
      community: {
        welcome_title: 'Willkommen in Ihrer lokalen Community!',
        welcome_description: 'Teilen Sie alles, was für alle Nutzer relevant ist: lokale Veranstaltungen, Suche nach bestimmten Artikeln, Fragen an die Community oder hilfreiche Tipps für Eltern in Ihrer Gegend.',
        no_posts: 'Noch keine Beiträge',
        be_first: 'Sei der Erste, der etwas mit der Community teilt!',
        create_post: 'Beitrag erstellen',
        share_placeholder: 'Teile etwas mit der Community...',
        post_button: 'Posten',
        cancel: 'Abbrechen',
        post_created: 'Beitrag erstellt',
        post_shared: 'Dein Beitrag wurde mit der Community geteilt',
        just_now: 'Gerade eben',
        hours_ago: 'vor {{hours}}h',
        days_ago: 'vor {{days}}T',
        posting: 'Wird gepostet...',
        announcement: 'Ankündigung',
        community: 'Community',
        area: 'Gebiet',
        member: 'Mitglied',
        posted_by_admin: 'Von Admin gepostet • ',
        likes: 'Likes',
        comments: 'Kommentare',
        delete_post: 'Beitrag löschen',
        post_deleted: 'Beitrag gelöscht',
        post_deleted_success: 'Dein Beitrag wurde erfolgreich gelöscht',
      },
      
      // Reviews
      reviews: {
        leave_reviews: 'Bewertungen abgeben',
        no_purchases: 'Noch keine Käufe zu bewerten',
        reviews_after_purchase: 'Bewertungen werden nach abgeschlossenen Käufen verfügbar.',
        help_other_parents: 'Helfen Sie anderen Eltern, indem Sie Ihre Erfahrungen mit diesen Käufen teilen.',
        purchased_from: 'Gekauft von {{name}}',
        review: 'Bewerten',
      },
      
      // Listings  
      listings: {
        title: 'Meine Anzeigen',
        available: 'Verfügbar',
        reserved: 'Reserviert',
        sold: 'Verkauft',
        mark_as_reserved: 'Als reserviert markieren',
        mark_as_sold: 'Als verkauft markieren',
        mark_as_available: 'Als verfügbar markieren',
        view: 'Ansehen',
        edit: 'Bearbeiten',
        delete: 'Löschen',
        archive: 'Von Anzeigen entfernen',
        item_archived: 'Artikel archiviert',
        item_archived_description: 'Artikel von aktiven Anzeigen entfernt, aber Unterhaltungen bleiben zugänglich.',
        archive_failed: 'Archivierung fehlgeschlagen',
        select_buyer: 'Käufer auswählen',
        select_buyer_description: 'An wen hast du diesen Artikel verkauft?',
        no_interested_buyers: 'Noch niemand hat dir zu diesem Artikel geschrieben.',
      },
      
      // Language selector
      language: {
        english: 'English',
        german: 'Deutsch',
      },
      
      // Landing page
      landing: {
        tagline: 'Der Schweizer Marktplatz für Kinderartikel in deiner Nachbarschaft',
        local_focus: 'Lokaler Fokus',
        local_focus_description: 'Finde Artikel in deiner Nachbarschaft',
        community_driven: 'Community-orientiert',
        community_driven_description: 'Vernetze dich mit lokalen Eltern und Familien',
        easy_communication: 'Einfache Kommunikation',
        easy_communication_description: 'Einfache Nachrichten zwischen Käufern und Verkäufern',
        get_started: 'Loslegen',
        join_community: 'Tritt heute der lokalen Kinderartikel-Community bei',
        select_location: 'Wähle deinen Standort',
        choose_city: 'Wähle deine Stadt, um relevante Artikel zu sehen und dich mit lokalen Familien zu vernetzen',
        location_required: 'Bitte wähle deinen Standort aus, um fortzufahren',
      },
      
      // Notifications (German)
      notifications: {
        enable_push_title: 'Push-Benachrichtigungen aktivieren',
        enable_web_title: 'Benachrichtigungen aktivieren',
        push_description: 'Erhalten Sie sofortige Benachrichtigungen bei neuen Nachrichten, auch wenn die App geschlossen ist.',
        web_description: 'Lassen Sie sich benachrichtigen, wenn Sie neue Nachrichten erhalten.',
        feature_instant: 'Sofortige Nachrichten-Alerts',
        feature_messages: 'Verpassen Sie keine wichtigen Gespräche',
        feature_privacy: 'Sie können jederzeit in den Einstellungen deaktivieren',
        enable_button: 'Benachrichtigungen aktivieren',
        enabling: 'Aktiviere...',
        skip_button: 'Vielleicht später',
        native_note: 'Benachrichtigungen funktionieren am besten in der nativen App'
      },

      // Draft persistence (German)
      draft: {
        restored: 'Entwurf wiederhergestellt',
        restored_description: 'Ihre vorherige Arbeit wurde wiederhergestellt. Sie können dort weitermachen, wo Sie aufgehört haben.',
        cleared: 'Entwurf gelöscht',
        cleared_description: 'Entwurf wurde erfolgreich gelöscht.',
        clear: 'Entwurf löschen'
      },

    },
  },
};

// Enhanced language detection for PWA compatibility
function detectLanguage() {
  // Try multiple storage keys for maximum compatibility
  const storedLang = localStorage.getItem('i18nextLng') || 
                     localStorage.getItem('language') || 
                     sessionStorage.getItem('i18nextLng') ||
                     sessionStorage.getItem('language');
  
  if (storedLang) {
    console.log('Found stored language:', storedLang);
    return storedLang;
  }
  
  // Check URL parameters for language (helps with PWA sharing)
  const urlParams = new URLSearchParams(window.location.search);
  const urlLang = urlParams.get('lang');
  if (urlLang && ['en', 'de'].includes(urlLang)) {
    console.log('Found URL language parameter:', urlLang);
    return urlLang;
  }
  
  // Fallback to browser language detection
  const browserLang = navigator.language.toLowerCase();
  if (browserLang.startsWith('en')) {
    console.log('Browser language detected as English');
    return 'en';
  }
  
  console.log('Defaulting to German');
  return 'de';
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: detectLanguage(),
    fallbackLng: 'de',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'sessionStorage', 'navigator'],
      caches: ['localStorage', 'sessionStorage'],
      lookupLocalStorage: 'i18nextLng',
      lookupSessionStorage: 'i18nextLng',
    },
    saveMissing: false,
  });

// Enhanced language change handler for PWA persistence
i18n.on('languageChanged', (lng) => {
  console.log('Language changed to:', lng);
  // Store in multiple locations for maximum persistence
  localStorage.setItem('i18nextLng', lng);
  localStorage.setItem('language', lng);
  sessionStorage.setItem('i18nextLng', lng);
  sessionStorage.setItem('language', lng);
  
  // Also set as URL parameter for future PWA launches
  const url = new URL(window.location.href);
  url.searchParams.set('lang', lng);
  window.history.replaceState({}, '', url.toString());
});

export default i18n;