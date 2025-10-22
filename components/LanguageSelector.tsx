import React from 'react';
import { LanguageCode } from '../types';

interface LanguageSelectorProps {
  selectedLanguage: LanguageCode;
  onLanguageChange: (language: LanguageCode) => void;
}

const languageOptions = [
  { code: LanguageCode.Portuguese, label: 'Português', native: 'Português', flag: '🇧🇷' },
  { code: LanguageCode.English, label: 'English', native: 'English', flag: '🇺🇸' },
  { code: LanguageCode.Spanish, label: 'Spanish', native: 'Español', flag: '🇪🇸' },
  { code: LanguageCode.Arabic, label: 'Arabic', native: 'العربية', flag: '🇸🇦' },
  { code: LanguageCode.Chinese, label: 'Chinese', native: '中文', flag: '🇨🇳' },
  { code: LanguageCode.Czech, label: 'Czech', native: 'Čeština', flag: '🇨🇿' },
  { code: LanguageCode.Danish, label: 'Danish', native: 'Dansk', flag: '🇩🇰' },
  { code: LanguageCode.Dutch, label: 'Dutch', native: 'Nederlands', flag: '🇳🇱' },
  { code: LanguageCode.Finnish, label: 'Finnish', native: 'Suomi', flag: '🇫🇮' },
  { code: LanguageCode.French, label: 'French', native: 'Français', flag: '🇫🇷' },
  { code: LanguageCode.German, label: 'German', native: 'Deutsch', flag: '🇩🇪' },
  { code: LanguageCode.Greek, label: 'Greek', native: 'Ελληνικά', flag: '🇬🇷' },
  { code: LanguageCode.Hindi, label: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
  { code: LanguageCode.Hungarian, label: 'Hungarian', native: 'Magyar', flag: '🇭🇺' },
  { code: LanguageCode.Indonesian, label: 'Indonesian', native: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: LanguageCode.Italian, label: 'Italian', native: 'Italiano', flag: '🇮🇹' },
  { code: LanguageCode.Japanese, label: 'Japanese', native: '日本語', flag: '🇯🇵' },
  { code: LanguageCode.Korean, label: 'Korean', native: '한국어', flag: '🇰🇷' },
  { code: LanguageCode.Norwegian, label: 'Norwegian', native: 'Norsk', flag: '🇳🇴' },
  { code: LanguageCode.Polish, label: 'Polish', native: 'Polski', flag: '🇵🇱' },
  { code: LanguageCode.Romanian, label: 'Romanian', native: 'Română', flag: '🇷🇴' },
  { code: LanguageCode.Russian, label: 'Russian', native: 'Русский', flag: '🇷🇺' },
  { code: LanguageCode.Slovak, label: 'Slovak', native: 'Slovenčina', flag: '🇸🇰' },
  { code: LanguageCode.Swedish, label: 'Swedish', native: 'Svenska', flag: '🇸🇪' },
  { code: LanguageCode.Thai, label: 'Thai', native: 'ไทย', flag: '🇹🇭' },
  { code: LanguageCode.Turkish, label: 'Turkish', native: 'Türkçe', flag: '🇹🇷' },
  { code: LanguageCode.Vietnamese, label: 'Vietnamese', native: 'Tiếng Việt', flag: '🇻🇳' },
];


const LanguageSelector: React.FC<LanguageSelectorProps> = ({ selectedLanguage, onLanguageChange }) => {
  return (
    <div>
      <label htmlFor="language-select" className="block text-lg font-semibold text-gray-200 mb-3">
        Idioma da Narração
      </label>
      <select
        id="language-select"
        value={selectedLanguage}
        onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
        className="w-full p-3 bg-gray-700 text-white rounded-md border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
      >
        {languageOptions.map(({ code, label, native, flag }) => (
          <option key={code} value={code}>
            {flag} {label} ({native})
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSelector;
