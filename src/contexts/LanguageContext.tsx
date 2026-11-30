import React, { createContext, useContext, useState, useEffect } from 'react';

export type LanguageCode = 'en' | 'hi' | 'te' | 'mr' | 'ta' | 'ml' | 'kn' | 'bn' | 'pa' | 'ur';

export interface Language {
  code: LanguageCode;
  name: string;
  native: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', native: 'English', dir: 'ltr' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', dir: 'ltr' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', dir: 'ltr' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', dir: 'ltr' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', dir: 'ltr' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', dir: 'ltr' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', dir: 'ltr' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', dir: 'ltr' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', dir: 'ltr' },
  { code: 'ur', name: 'Urdu', native: 'اردو', dir: 'rtl' },
];

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  t: (key: string) => string;
  autoDetect: boolean;
  setAutoDetect: (val: boolean) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Define a simplified translation dictionary structure
const translations: Partial<Record<LanguageCode, Record<string, string>>> = {
  "en": {
    "nav.search": "Search patients, records...",
    "nav.dashboard": "Dashboard",
    "nav.hospitals": "Hospitals",
    "nav.users": "Users",
    "nav.rolesPermissions": "Roles & Permissions",
    "nav.systemConfig": "System Config",
    "nav.auditLogs": "Audit Logs",
    "nav.patients": "Patients",
    "nav.appointments": "Appointments",
    "nav.billing": "Billing",
    "nav.bedManagement": "Bed Management",
    "nav.inventory": "Inventory",
    "nav.emr": "EMR",
    "nav.prescriptions": "Prescriptions",
    "nav.labOrders": "Lab Orders",
    "nav.patientCare": "Patient Care",
    "nav.medications": "Medications",
    "nav.registration": "Registration",
    "nav.home": "Home",
    "nav.records": "Records",
    "nav.telemedicine": "Teleconsult",
    "role.superAdmin": "Super Admin",
    "role.hospitalAdmin": "Hospital Admin",
    "role.doctor": "Doctor",
    "role.nurse": "Nurse",
    "role.receptionist": "Receptionist",
    "role.patient": "Patient",
    "profile.myProfile": "My Profile",
    "profile.settings": "Settings",
    "profile.changePassword": "Change Password",
    "profile.logout": "Logout",
    "profile.personalInfo": "Personal Info",
    "profile.accountSettings": "Account Settings",
    "profile.security": "Security",
    "profile.activity": "Activity",
    "profile.professionalInfo": "Professional Info",
    "profile.workInfo": "Work Info",
    "profile.healthInfo": "Health Info",
    "profile.insurance": "Insurance",
    "login.title": "MedCore HMS",
    "login.subtitle": "Select a role to view its dashboard prototype",
    "login.loginAs": "Login as"
  },
  "hi": {
    "nav.search": "मरीजों, रिकॉर्ड खोजें...",
    "nav.dashboard": "डैशबोर्ड",
    "nav.hospitals": "अस्पताल",
    "nav.users": "उपयोगकर्ता",
    "nav.rolesPermissions": "भूमिकाएं और अनुमतियां",
    "nav.systemConfig": "सिस्टम कॉन्फ़िगरेशन",
    "nav.auditLogs": "ऑडिट लॉग",
    "nav.patients": "मरीज़",
    "nav.appointments": "नियुक्तियां",
    "nav.billing": "बिलिंग",
    "nav.bedManagement": "बिस्तर प्रबंधन",
    "nav.inventory": "इन्वेंटरी",
    "nav.emr": "ईएमआर",
    "nav.prescriptions": "नुस्खे",
    "nav.labOrders": "लैब आदेश",
    "nav.patientCare": "रोगी देखभाल",
    "nav.medications": "दवाएं",
    "nav.registration": "पंजीकरण",
    "nav.home": "होम",
    "nav.records": "रिकॉर्ड",
    "nav.telemedicine": "टेलीमेडिसिन",
    "role.superAdmin": "सुपर व्यवस्थापक",
    "role.hospitalAdmin": "अस्पताल व्यवस्थापक",
    "role.doctor": "डॉक्टर",
    "role.nurse": "नर्स",
    "role.receptionist": "रिसेप्शनिस्ट",
    "role.patient": "मरीज़",
    "profile.myProfile": "मेरी प्रोफ़ाइल",
    "profile.settings": "सेटिंग्स",
    "profile.changePassword": "पासवर्ड बदलें",
    "profile.logout": "लॉग आउट",
    "profile.personalInfo": "व्यक्तिगत जानकारी",
    "profile.accountSettings": "खाता सेटिंग्स",
    "profile.security": "सुरक्षा",
    "profile.activity": "गतिविधि",
    "profile.professionalInfo": "व्यावसायिक जानकारी",
    "profile.workInfo": "कार्य की जानकारी",
    "profile.healthInfo": "स्वास्थ्य जानकारी",
    "profile.insurance": "बीमा",
    "login.title": "मेडकौर एचएमएस",
    "login.subtitle": "डैशबोर्ड देखने के लिए एक भूमिका चुनें",
    "login.loginAs": "के रूप में लॉग इन करें"
  },
  "te": {
    "nav.search": "రోగులను, రికార్డులను ఎతకండి...",
    "nav.dashboard": "డాష్‌బోర్డ్",
    "nav.hospitals": "ఆసుపత్రులు",
    "nav.users": "వినియోగదారులు",
    "nav.rolesPermissions": "పాత్రలు & అనుమతులు",
    "nav.systemConfig": "సిస్టమ్ కాన్ఫిగరేషన్",
    "nav.auditLogs": "ఆడిట్ లాగ్స్",
    "nav.patients": "రోగులు",
    "nav.appointments": "నియామకాలు",
    "nav.billing": "బిల్లింగ్",
    "nav.bedManagement": "బెడ్ మేనేజ్‌మెంట్",
    "nav.inventory": "ఇన్వెంటరీ",
    "nav.emr": "EMR",
    "nav.prescriptions": "ప్రిస్క్రిప్షన్లు",
    "nav.labOrders": "ల్యాబ్ ఆర్డర్లు",
    "nav.patientCare": "రోగి సంరక్షణ",
    "nav.medications": "మందులు",
    "nav.registration": "రిజిస్ట్రేషన్",
    "nav.home": "హోమ్",
    "nav.records": "రికార్డులు",
    "nav.telemedicine": "టెలిమెడిసిన్",
    "role.superAdmin": "సూపర్ అడ్మిన్",
    "role.hospitalAdmin": "ఆసుపత్రి అడ్మిన్",
    "role.doctor": "డాక్టర్",
    "role.nurse": "నర్సు",
    "role.receptionist": "రిసెప్షనిస్ట్",
    "role.patient": "రోగి",
    "profile.myProfile": "నా ప్రొఫైల్",
    "profile.settings": "సెట్టింగ్స్",
    "profile.changePassword": "పాస్వర్డ్ మార్చండి",
    "profile.logout": "లాగ్ అవుట్",
    "profile.personalInfo": "వ్యక్తిగత సమాచారం",
    "profile.accountSettings": "ఖాతా సెట్టింగ్స్",
    "profile.security": "భద్రత",
    "profile.activity": "కార్యకలాపం",
    "profile.professionalInfo": "వృత్తిపరమైన సమాచారం",
    "profile.workInfo": "పని సమాచారం",
    "profile.healthInfo": "ఆరోగ్య సమాచారం",
    "profile.insurance": "భీమా",
    "login.title": "మెడ్‌కోర్ హెచ్ఎంఎస్",
    "login.subtitle": "డాష్‌బోర్డ్ చూడటానికి డాష్‌బోర్డ్ ఎంచుకోండి",
    "login.loginAs": "లాగిన్ వలె"
  },
  "ta": {
    "nav.search": "நோயாளிகள், பதிவுகளைத் தேடுங்கள்...",
    "nav.dashboard": "டாஷ்போர்டு",
    "nav.hospitals": "மருத்துவமனைகள்",
    "nav.users": "பயனர்கள்",
    "nav.appointments": "நியமனங்கள்",
    "nav.billing": "பில்லிங்",
    "role.doctor": "மருத்துவர்",
    "role.nurse": "செவிலியர்",
    "role.patient": "நோயாளி",
    "profile.myProfile": "என் சுயவிவரம்",
    "profile.settings": "அமைப்புகள்",
    "profile.logout": "வெளியேறு"
  },
  "ur": {
    "nav.search": "مریض تلاش کریں...",
    "nav.dashboard": "ڈیش بورڈ",
    "nav.hospitals": "اسپتال",
    "nav.users": "صارفین",
    "nav.rolesPermissions": "کردار اور اجازتیں",
    "nav.patients": "مریض",
    "nav.appointments": "ملاقاتیں",
    "nav.billing": "بلنگ",
    "role.superAdmin": "سپر ایڈمن",
    "role.hospitalAdmin": "اسپتال ایڈمن",
    "role.doctor": "ڈاکٹر",
    "role.nurse": "نرس",
    "role.receptionist": "ریسیپشنسٹ",
    "role.patient": "مریض",
    "profile.myProfile": "میری پروفائل",
    "profile.settings": "ترتیبات",
    "profile.changePassword": "پاس ورڈ تبدیل کریں",
    "profile.logout": "لاگ آؤٹ",
    "profile.personalInfo": "ذاتی معلومات",
    "profile.accountSettings": "اکاؤنٹ کی ترتیبات",
    "profile.security": "سیکیورٹی",
    "profile.activity": "سرگرمی"
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('app_language') as LanguageCode;
    return SUPPORTED_LANGUAGES.some(l => l.code === saved) ? saved : 'en';
  });

  const [autoDetect, setAutoDetectState] = useState<boolean>(() => {
    return localStorage.getItem('app_language_auto') !== 'false';
  });

  const setLanguage = (code: LanguageCode) => {
    setLanguageState(code);
    localStorage.setItem('app_language', code);
    
    // Manage RTL
    const langConfig = SUPPORTED_LANGUAGES.find(l => l.code === code);
    if (langConfig) {
      document.documentElement.dir = langConfig.dir;
      document.documentElement.lang = langConfig.code;
    }
  };

  const setAutoDetect = (val: boolean) => {
    setAutoDetectState(val);
    localStorage.setItem('app_language_auto', String(val));
    if (val) {
      // Very basic auto-detection based on navigator.language
      const browserLang = navigator.language.split('-')[0] as LanguageCode;
      if (SUPPORTED_LANGUAGES.some(l => l.code === browserLang)) {
        setLanguage(browserLang);
      }
    }
  };

  // Initial setup for RTL document direction on load
  useEffect(() => {
    const langConfig = SUPPORTED_LANGUAGES.find(l => l.code === language);
    if (langConfig) {
      document.documentElement.dir = langConfig.dir;
      document.documentElement.lang = langConfig.code;
    }
  }, [language]);

  // Translation function
  const t = (key: string): string => {
    // If the translation exists for the current language, use it.
    // Otherwise fallback to English. Finally, fallback to the key itself.
    const dictionary = translations[language] || {};
    const fallbackDictionary = translations['en'] || {};
    return dictionary[key] || fallbackDictionary[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, autoDetect, setAutoDetect }}>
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
