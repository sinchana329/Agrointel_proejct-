import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'kn';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    'app.title': 'AgroIntel',
    'nav.home': 'Home',
    'nav.disease': 'Disease Detection',
    'nav.weather': 'Weather',
    'nav.analytics': 'Analytics',
    'nav.recommendations': 'Recommendations',
    'nav.history': 'History',
    'nav.chatbot': 'AI Chatbot',
    'nav.logout': 'Logout',
    'dash.welcome': 'Welcome to AgroIntel',
    'dash.upload': 'Upload an image of your crop to detect diseases and get recommendations.',
    'disease.title': 'Crop Disease Detection',
    'disease.select': 'Select Crop',
    'disease.upload': 'Upload Image',
    'disease.predict': 'Predict Disease',
    'result.crop': 'Crop',
    'result.disease': 'Disease',
    'result.confidence': 'Confidence',
    'result.recommendation': 'Recommendation',
    'history.title': 'Recent Scans',
    'history.empty': 'No scans yet.',
    'common.healthy': 'Healthy',
    'common.infected': 'Infected',
    'auth.login': 'Login',
    'auth.register': 'Register',
    'chat.title': 'AI Agricultural Assistant',
    'chat.placeholder': 'Ask about crop health, weather advice, or best practices...',
    'chat.send': 'Send',
    'chat.loading': 'Thinking...',
    'chat.welcome': 'Hello! I am your AgroIntel AI assistant. Ask me anything about agriculture in English or Kannada!'
  },
  kn: {
    'app.title': 'ಆಗ್ರೋಇಂಟೆಲ್ (AgroIntel)',
    'nav.home': 'ಮುಖಪುಟ',
    'nav.disease': 'ರೋಗ ಪತ್ತೆಹಚ್ಚುವಿಕೆ',
    'nav.weather': 'ಹವಾಮಾನ',
    'nav.analytics': 'ವಿಶ್ಲೇಷಣೆ',
    'nav.recommendations': 'ಶಿಫಾರಸುಗಳು',
    'nav.history': 'ಇತಿಹಾಸ',
    'nav.chatbot': 'ಕೃಷಿ ಚಾಟ್‌ಬಾಟ್',
    'nav.logout': 'ಲಾಗ್ ಔಟ್',
    'dash.welcome': 'ಆಗ್ರೋಇಂಟೆಲ್ ಗೆ ಸ್ವಾಗತ',
    'dash.upload': 'ರೋಗಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಮತ್ತು ಶಿಫಾರಸುಗಳನ್ನು ಪಡೆಯಲು ನಿಮ್ಮ ಬೆಳೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    'disease.title': 'ಬೆಳೆ ರೋಗ ಪತ್ತೆಹಚ್ಚುವಿಕೆ',
    'disease.select': 'ಬೆಳೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    'disease.upload': 'ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    'disease.predict': 'ರೋಗವನ್ನು ಪತ್ತೆಹಚ್ಚಿ',
    'result.crop': 'ಬೆಳೆ',
    'result.disease': 'ರೋಗ',
    'result.confidence': 'ನಿಖರತೆ',
    'result.recommendation': 'ಶಿಫಾರಸು',
    'history.title': 'ಇತ್ತೀಚಿನ ಸ್ಕ್ಯಾನ್‌ಗಳು',
    'history.empty': 'ಯಾವುದೇ ಸ್ಕ್ಯಾನ್‌ಗಳಿಲ್ಲ.',
    'common.healthy': 'ಆರೋಗ್ಯಕರ',
    'common.infected': 'ಸೋಂಕಿತ',
    'auth.login': 'ಲಾಗಿನ್',
    'auth.register': 'ನೋಂದಣಿ',
    'chat.title': 'ಕೃಷಿ ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಸಹಾಯಕ',
    'chat.placeholder': 'ಬೆಳೆ ಆರೋಗ್ಯ, ಹವಾಮಾನ ಮಾಹಿತಿ ಅಥವಾ ಕೃಷಿ ಪದ್ಧತಿಗಳ ಬಗ್ಗೆ ಕೇಳಿ...',
    'chat.send': 'ಕಳುಹಿಸು',
    'chat.loading': 'ಚಿಂತಿಸುತ್ತಿದೆ...',
    'chat.welcome': 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಆಗ್ರೋಇಂಟೆಲ್ ಕೃಷಿ ಸಹಾಯಕ. ಕೃಷಿಗೆ ಸಂಬಂಧಿಸಿದ ಯಾವುದೇ ಪ್ರಶ್ನೆಯನ್ನು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಕೇಳಿ!'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>('en');

  const t = (key: string): string => {
    return translations[lang][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
