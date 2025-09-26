
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      // Common
      'welcome': 'Welcome',
      'continue': 'Continue',
      'back': 'Back',
      'save': 'Save',
      'cancel': 'Cancel',
      'loading': 'Loading...',
      
      // Auth
      'login': 'Login',
      'signup': 'Sign Up',
      'logout': 'Logout',
      'guest': 'Continue as Guest',
      'demo_login': 'Login (Demo)',
      
      // Navigation
      'home': 'Home',
      'progress': 'Progress',
      'badges': 'Badges',
      'leaderboard': 'Leaderboard',
      'profile': 'Profile',
      
      // Challenges
      'vertical_jump': 'Vertical Jump',
      'situps': 'Sit-ups',
      'shuttle_run': 'Shuttle Run',
      'endurance_run': 'Endurance Run',
      
      // App
      'app_tagline': 'Discover the Athlete in You',
    }
  },
  hi: {
    translation: {
      // Common
      'welcome': 'स्वागत है',
      'continue': 'जारी रखें',
      'back': 'वापस',
      'save': 'सेव करें',
      'cancel': 'रद्द करें',
      'loading': 'लोड हो रहा है...',
      
      // Auth
      'login': 'लॉगिन',
      'signup': 'साइन अप',
      'logout': 'लॉगआउट',
      'guest': 'अतिथि के रूप में जारी रखें',
      'demo_login': 'लॉगिन (डेमो)',
      
      // Navigation
      'home': 'होम',
      'progress': 'प्रगति',
      'badges': 'बैज',
      'leaderboard': 'लीडरबोर्ड',
      'profile': 'प्रोफाइल',
      
      // Challenges
      'vertical_jump': 'वर्टिकल जंप',
      'situps': 'सिट-अप्स',
      'shuttle_run': 'शटल रन',
      'endurance_run': 'एंड्योरेंस रन',
      
      // App
      'app_tagline': 'अपने अंदर के एथलीट को खोजें',
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
