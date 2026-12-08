import { LanguageCode } from "../types";

export const SPEECH_LOCALE_BY_LANG: Record<LanguageCode, string> = {
  EN: "en-IN",
  HI: "hi-IN",
  BN: "bn-IN",
  MR: "mr-IN",
  TA: "ta-IN",
  TE: "te-IN",
  GU: "gu-IN",
  KN: "kn-IN",
};

export interface UiStrings {
  // Navigation & shell
  navHome: string;
  navScan: string;
  navSwaps: string;
  navHistory: string;
  navSettings: string;
  signOut: string;
  back: string;
  edit: string;

  // Dashboard
  hiGreeting: string;
  findSafeSwapsBtn: string;
  checkFoodLabelTitle: string;
  checkFoodLabelDesc: string;
  scanLabelBtn: string;
  recentScans: string;
  viewAll: string;
  noScansYet: string;
  safe: string;
  caution: string;
  avoid: string;
  safeToConsumeShort: string;

  // Scanner
  fastMode: string;
  deepAuditMode: string;
  tabPhoto: string;
  tabPaste: string;
  scanFoodLabelTitle: string;
  scanFoodLabelDesc: string;
  openCamera: string;
  uploadPhoto: string;
  retake: string;
  clear: string;
  analyzeLabel: string;
  analyzingIngredients: string;
  runningDeepAudit: string;
  optionalFrontPack: string;
  frontPackAdded: string;
  addPhoto: string;
  remove: string;
  pasteLabelTitle: string;
  pastePlaceholder: string;

  // Result Page & Options
  listen: string;
  loadingVoice: string;
  stop: string;
  share: string;
  copied: string;
  shared: string;
  printPdf: string;
  translatingResult: string;
  harmfulElements: string;
  safeToConsumeTitle: string;
  safeToConsumeDesc: string;
  safeSwapsTitle: string;
  findOn: string;
  askFollowUp: string;
  verifyOnline: string;
  checkingWeb: string;
  webVerification: string;
  askPlaceholder: string;
  answering: string;
  labelClaimCheck: string;

  // Safe Swaps Page
  swapsPageDesc: string;
  swapsPlaceholder: string;
  findSwapsBtn: string;
  searching: string;
  fromRecentScans: string;
  insteadOf: string;

  // History Page
  historyTitle: string;
  historyDesc: string;
  exportReport: string;
  searchProducts: string;
  filterAll: string;
  noHistorySaved: string;
  noHistoryMatch: string;

  // Settings Page
  settingsTitle: string;
  settingsDesc: string;
  nameLabel: string;
  emailLabel: string;
  saveName: string;
  saved: string;
  conditionsHeading: string;
  editConditions: string;
  defaultScanMode: string;
  defaultScanModeDesc: string;
  darkTheme: string;
  darkThemeDesc: string;
  on: string;
  off: string;
  noScanSelected: string;
  backToHome: string;
}

const EN: UiStrings = {
  navHome: "Home",
  navScan: "Scan Label",
  navSwaps: "Safe Swaps",
  navHistory: "History",
  navSettings: "Settings",
  signOut: "Sign out",
  back: "Back",
  edit: "Edit",

  hiGreeting: "Hi",
  findSafeSwapsBtn: "Find Safe Swaps",
  checkFoodLabelTitle: "Check a food label",
  checkFoodLabelDesc:
    "Take a photo of the ingredients list or paste it from Zepto, Blinkit, or Instamart.",
  scanLabelBtn: "Scan Label",
  recentScans: "Recent Scans",
  viewAll: "View all",
  noScansYet: 'No products scanned yet. Click "Scan Label" above to check your first food item.',
  safe: "Safe",
  caution: "Caution",
  avoid: "Avoid",
  safeToConsumeShort: "Safe to consume",

  fastMode: "Fast",
  deepAuditMode: "Deep Audit",
  tabPhoto: "Photo",
  tabPaste: "Paste Ingredients",
  scanFoodLabelTitle: "Scan food label",
  scanFoodLabelDesc: "Capture or upload a clear photo of the ingredients list.",
  openCamera: "Open Camera",
  uploadPhoto: "Upload Photo",
  retake: "Retake",
  clear: "Clear",
  analyzeLabel: "Analyze Label",
  analyzingIngredients: "Analyzing ingredients...",
  runningDeepAudit: "Running deep audit...",
  optionalFrontPack: "Optional: add front-of-pack photo to check claims",
  frontPackAdded: "Front-of-pack photo added",
  addPhoto: "Add photo",
  remove: "Remove",
  pasteLabelTitle: "Product name & ingredients",
  pastePlaceholder: "Paste ingredients from Zepto, Blinkit, or Instamart...",

  listen: "Listen",
  loadingVoice: "Loading...",
  stop: "Stop",
  share: "Share",
  copied: "Copied",
  shared: "Shared",
  printPdf: "Print / PDF",
  translatingResult: "Translating result...",
  harmfulElements: "Harmful Elements",
  safeToConsumeTitle: "Safe To Consume",
  safeToConsumeDesc: "No harmful triggers were found for your selected conditions.",
  safeSwapsTitle: "Safe Swaps",
  findOn: "Find on",
  askFollowUp: "Ask a follow-up",
  verifyOnline: "Verify online",
  checkingWeb: "Checking web...",
  webVerification: "Web Verification",
  askPlaceholder: "Ask about portion size, timing, or an ingredient...",
  answering: "Answering...",
  labelClaimCheck: "Label claim check",

  swapsPageDesc: "Search any food to find simple, healthier Indian swaps for your health profile.",
  swapsPlaceholder: "e.g. Instant noodles, Chips, Biscuits, Soft drink...",
  findSwapsBtn: "Find Swaps",
  searching: "Searching...",
  fromRecentScans: "From your recent scans",
  insteadOf: "Instead of",

  historyTitle: "Scan History",
  historyDesc: "Review or export your past label audits.",
  exportReport: "Export Report",
  searchProducts: "Search products...",
  filterAll: "All",
  noHistorySaved: "No scans saved yet.",
  noHistoryMatch: "No scans match your current filter.",

  settingsTitle: "Settings",
  settingsDesc: "Manage your profile, health conditions, and app preferences.",
  nameLabel: "Name",
  emailLabel: "Email",
  saveName: "Save Name",
  saved: "Saved",
  conditionsHeading: "Health Conditions & Allergies",
  editConditions: "Edit Conditions",
  defaultScanMode: "Default scan mode",
  defaultScanModeDesc: "Deep Audit takes slightly longer for complex chemical labels.",
  darkTheme: "Dark theme",
  darkThemeDesc: "Switch between light and dark display.",
  on: "On",
  off: "Off",
  noScanSelected: "No scan selected.",
  backToHome: "Back to Home",
};

const HI: UiStrings = {
  navHome: "होम",
  navScan: "लेबल स्कैन",
  navSwaps: "सुरक्षित विकल्प",
  navHistory: "इतिहास",
  navSettings: "सेटिंग्स",
  signOut: "लॉग आउट",
  back: "वापस",
  edit: "बदलें",

  hiGreeting: "नमस्ते",
  findSafeSwapsBtn: "सुरक्षित विकल्प खोजें",
  checkFoodLabelTitle: "फ़ूड लेबल जांचें",
  checkFoodLabelDesc:
    "सामग्री (ingredients) की फ़ोटो लें या Zepto, Blinkit, Instamart से पेस्ट करें।",
  scanLabelBtn: "लेबल स्कैन करें",
  recentScans: "हाल के स्कैन",
  viewAll: "सभी देखें",
  noScansYet: "अभी कोई स्कैन नहीं है। पहला उत्पाद जांचने के लिए 'लेबल स्कैन करें' पर क्लिक करें।",
  safe: "सुरक्षित",
  caution: "सावधानी",
  avoid: "बचें",
  safeToConsumeShort: "खाने के लिए सुरक्षित",

  fastMode: "तेज़",
  deepAuditMode: "गहन जांच",
  tabPhoto: "फ़ोटो",
  tabPaste: "सामग्री पेस्ट करें",
  scanFoodLabelTitle: "फ़ूड लेबल स्कैन करें",
  scanFoodLabelDesc: "सामग्री सूची की साफ़ फ़ोटो लें या अपलोड करें।",
  openCamera: "कैमरा खोलें",
  uploadPhoto: "फ़ोटो अपलोड करें",
  retake: "दोबारा लें",
  clear: "साफ़ करें",
  analyzeLabel: "लेबल जांचें",
  analyzingIngredients: "सामग्री की जांच हो रही है...",
  runningDeepAudit: "गहन जांच चल रही है...",
  optionalFrontPack: "वैकल्पिक: दावे जांचने के लिए सामने की फ़ोटो जोड़ें",
  frontPackAdded: "सामने की फ़ोटो जोड़ी गई",
  addPhoto: "फ़ोटो जोड़ें",
  remove: "हटाएं",
  pasteLabelTitle: "उत्पाद का नाम और सामग्री",
  pastePlaceholder: "Zepto, Blinkit या Instamart से सामग्री यहाँ पेस्ट करें...",

  listen: "सुनें",
  loadingVoice: "तैयार हो रहा है...",
  stop: "रोकें",
  share: "शेयर करें",
  copied: "कॉपी हुआ",
  shared: "शेयर हुआ",
  printPdf: "प्रिंट / PDF",
  translatingResult: "परिणाम अनुवाद हो रहा है...",
  harmfulElements: "हानिकारक तत्व",
  safeToConsumeTitle: "खाने के लिए सुरक्षित",
  safeToConsumeDesc: "आपकी स्वास्थ्य स्थिति के लिए कोई हानिकारक तत्व नहीं मिला।",
  safeSwapsTitle: "सुरक्षित विकल्प",
  findOn: "खोजें:",
  askFollowUp: "सवाल पूछें",
  verifyOnline: "ऑनलाइन सत्यापित करें",
  checkingWeb: "वेब जांच हो रही है...",
  webVerification: "वेब सत्यापन",
  askPlaceholder: "मात्रा, समय या किसी तत्व के बारे में पूछें...",
  answering: "जवाब लिख रहे हैं...",
  labelClaimCheck: "लेबल दावा जांच",

  swapsPageDesc: "अपनी सेहत के लिए सरल और स्वस्थ भारतीय विकल्प खोजें।",
  swapsPlaceholder: "जैसे: नूडल्स, चिप्स, बिस्किट, कोल्ड ड्रिंक...",
  findSwapsBtn: "विकल्प खोजें",
  searching: "खोज रहे हैं...",
  fromRecentScans: "आपके हाल के स्कैन से",
  insteadOf: "इसके बजाय:",

  historyTitle: "स्कैन इतिहास",
  historyDesc: "अपने पुराने लेबल परिणाम देखें या एक्सपोर्ट करें।",
  exportReport: "रिपोर्ट एक्सपोर्ट करें",
  searchProducts: "उत्पाद खोजें...",
  filterAll: "सभी",
  noHistorySaved: "अभी कोई इतिहास नहीं है।",
  noHistoryMatch: "फ़िल्टर से कोई परिणाम मेल नहीं खाया।",

  settingsTitle: "सेटिंग्स",
  settingsDesc: "अपनी प्रोफ़ाइल, स्वास्थ्य स्थितियां और ऐप विकल्प प्रबंधित करें।",
  nameLabel: "नाम",
  emailLabel: "ईमेल",
  saveName: "नाम सेव करें",
  saved: "सेव हुआ",
  conditionsHeading: "स्वास्थ्य स्थितियां और एलर्जी",
  editConditions: "स्थितियां बदलें",
  defaultScanMode: "डिफ़ॉल्ट स्कैन मोड",
  defaultScanModeDesc: "जटिल लेबल के लिए गहन जांच थोड़ा अधिक समय लेती है।",
  darkTheme: "डार्क थीम",
  darkThemeDesc: "लाइट और डार्क डिस्प्ले के बीच बदलें।",
  on: "चालू",
  off: "बंद",
  noScanSelected: "कोई स्कैन चयनित नहीं है।",
  backToHome: "होम पर वापस जाएं",
};

const BN: UiStrings = {
  navHome: "হোম",
  navScan: "লেবেল স্ক্যান",
  navSwaps: "সুরক্ষিত বিকল্প",
  navHistory: "ইতিহাস",
  navSettings: "সেটিংস",
  signOut: "লগ আউট",
  back: "ফিরে যান",
  edit: "সম্পাদনা",

  hiGreeting: "নমস্কার",
  findSafeSwapsBtn: "সুরক্ষিত বিকল্প খুঁজুন",
  checkFoodLabelTitle: "খাবারের লেবেল পরীক্ষা করুন",
  checkFoodLabelDesc: "উপাদানের তালিকার ছবি তুলুন বা Zepto, Blinkit, Instamart থেকে পেস্ট করুন।",
  scanLabelBtn: "লেবেল স্ক্যান করুন",
  recentScans: "সাম্প্রতিক স্ক্যান",
  viewAll: "সব দেখুন",
  noScansYet: "এখনো কোনো স্ক্যান নেই। প্রথম খাবার পরীক্ষা করতে 'লেবেল স্ক্যান করুন'-এ ক্লিক করুন।",
  safe: "নিরাপদ",
  caution: "সতর্কতা",
  avoid: "এড়িয়ে চলুন",
  safeToConsumeShort: "খাওয়ার জন্য নিরাপদ",

  fastMode: "দ্রুত",
  deepAuditMode: "গভীর পরীক্ষা",
  tabPhoto: "ছবি",
  tabPaste: "উপাদান পেস্ট",
  scanFoodLabelTitle: "খাবারের লেবেল স্ক্যান করুন",
  scanFoodLabelDesc: "উপাদান তালিকার পরিষ্কার ছবি তুলুন বা আপলোড করুন।",
  openCamera: "ক্যামেরা খুলুন",
  uploadPhoto: "ছবি আপলোড",
  retake: "আবার তুলুন",
  clear: "মুছুন",
  analyzeLabel: "লেবেল পরীক্ষা করুন",
  analyzingIngredients: "উপাদান বিশ্লেষণ করা হচ্ছে...",
  runningDeepAudit: "গভীর পরীক্ষা চলছে...",
  optionalFrontPack: "ঐচ্ছিক: দাবি যাচাই করতে প্যাকেটের সামনের ছবি যোগ করুন",
  frontPackAdded: "সামনের ছবি যোগ করা হয়েছে",
  addPhoto: "ছবি যোগ করুন",
  remove: "মুছুন",
  pasteLabelTitle: "পণ্যের নাম ও উপাদান",
  pastePlaceholder: "Zepto, Blinkit বা Instamart থেকে উপাদান এখানে পেস্ট করুন...",

  listen: "শুনুন",
  loadingVoice: "লোড হচ্ছে...",
  stop: "থামান",
  share: "শেয়ার",
  copied: "কপি হয়েছে",
  shared: "শেয়ার হয়েছে",
  printPdf: "প্রিন্ট / PDF",
  translatingResult: "অনুবাদ করা হচ্ছে...",
  harmfulElements: "ক্ষতিকর উপাদান",
  safeToConsumeTitle: "খাওয়ার জন্য নিরাপদ",
  safeToConsumeDesc: "আপনার স্বাস্থ্য অবস্থার জন্য কোনো ক্ষতিকর উপাদান পাওয়া যায়নি।",
  safeSwapsTitle: "সুরক্ষিত বিকল্প",
  findOn: "খুঁজুন:",
  askFollowUp: "প্রশ্ন করুন",
  verifyOnline: "অনলাইনে যাচাই করুন",
  checkingWeb: "ওয়েব যাচাই চলছে...",
  webVerification: "ওয়েব যাচাইকরণ",
  askPlaceholder: "পরিমাণ, সময় বা কোনো উপাদান সম্পর্কে জিজ্ঞাসা করুন...",
  answering: "উত্তর লেখা হচ্ছে...",
  labelClaimCheck: "লেবেল দাবি যাচাই",

  swapsPageDesc: "আপনার স্বাস্থ্যের জন্য সহজ ও স্বাস্থ্যকর ভারতীয় বিকল্প খুঁজুন।",
  swapsPlaceholder: "যেমন: নুডলস, চিপস, বিস্কুট, কোল্ড ড্রিঙ্ক...",
  findSwapsBtn: "বিকল্প খুঁজুন",
  searching: "খোঁজা হচ্ছে...",
  fromRecentScans: "আপনার সাম্প্রতিক স্ক্যান থেকে",
  insteadOf: "এর পরিবর্তে:",

  historyTitle: "স্ক্যান ইতিহাস",
  historyDesc: "আপনার পূর্বের লেবেল ফলাফল দেখুন বা এক্সপোর্ট করুন।",
  exportReport: "রিপোর্ট ডাউনলোড",
  searchProducts: "পণ্য খুঁজুন...",
  filterAll: "সব",
  noHistorySaved: "এখনো কোনো ইতিহাস সংরক্ষিত নেই।",
  noHistoryMatch: "ফিল্টারের সাথে কোনো স্ক্যান মেলেনি।",

  settingsTitle: "সেটিংস",
  settingsDesc: "আপনার প্রোফাইল, স্বাস্থ্য অবস্থা ও অ্যাপ পছন্দ পরিচালনা করুন।",
  nameLabel: "নাম",
  emailLabel: "ইমেল",
  saveName: "নাম সংরক্ষণ করুন",
  saved: "সংরক্ষিত",
  conditionsHeading: "স্বাস্থ্য অবস্থা ও অ্যালার্জি",
  editConditions: "পরিবর্তন করুন",
  defaultScanMode: "ডিফল্ট স্ক্যান মোড",
  defaultScanModeDesc: "জটিল লেবেলের জন্য গভীর পরীক্ষায় কিছুটা বেশি সময় লাগে।",
  darkTheme: "ডার্ক থিম",
  darkThemeDesc: "লাইট এবং ডার্ক ডিসপ্লের মধ্যে পরিবর্তন করুন।",
  on: "চালু",
  off: "বন্ধ",
  noScanSelected: "কোনো স্ক্যান নির্বাচন করা হয়নি।",
  backToHome: "হোমে ফিরে যান",
};

const MR: UiStrings = {
  navHome: "होम",
  navScan: "लेबल स्कॅन",
  navSwaps: "सुरक्षित पर्याय",
  navHistory: "इतिहास",
  navSettings: "सेटिंग्ज",
  signOut: "बाहेर पडा",
  back: "मागे",
  edit: "बदला",

  hiGreeting: "नमस्कार",
  findSafeSwapsBtn: "सुरक्षित पर्याय शोधा",
  checkFoodLabelTitle: "अन्न लेबल तपासा",
  checkFoodLabelDesc: "घटकांच्या यादीचा फोटो घ्या किंवा Zepto, Blinkit, Instamart वरून पेस्ट करा.",
  scanLabelBtn: "लेबल स्कॅन करा",
  recentScans: "अलीकडील स्कॅन",
  viewAll: "सर्व पहा",
  noScansYet: "अद्याप कोणतेही स्कॅन नाहीत. पहिले उत्पादन तपासण्यासाठी 'लेबल स्कॅन करा' वर क्लिक करा.",
  safe: "सुरक्षित",
  caution: "काळजी घ्या",
  avoid: "टाळा",
  safeToConsumeShort: "खाण्यास सुरक्षित",

  fastMode: "जलद",
  deepAuditMode: "सखोल तपासणी",
  tabPhoto: "फोटो",
  tabPaste: "घटक पेस्ट करा",
  scanFoodLabelTitle: "अन्न लेबल स्कॅन करा",
  scanFoodLabelDesc: "घटकांच्या यादीचा स्पष्ट फोटो घ्या किंवा अपलोड करा.",
  openCamera: "कॅमेरा उघडा",
  uploadPhoto: "फोटो अपलोड करा",
  retake: "पुन्हा घ्या",
  clear: "साफ करा",
  analyzeLabel: "लेबल तपासा",
  analyzingIngredients: "घटकांचे विश्लेषण सुरू आहे...",
  runningDeepAudit: "सखोल तपासणी सुरू आहे...",
  optionalFrontPack: "पर्यायी: दावे तपासण्यासाठी पुढील बाजूचा फोटो जोडा",
  frontPackAdded: "पुढील बाजूचा फोटो जोडला",
  addPhoto: "फोटो जोडा",
  remove: "काढा",
  pasteLabelTitle: "उत्पादनाचे नाव आणि घटक",
  pastePlaceholder: "Zepto, Blinkit किंवा Instamart वरून घटक येथे पेस्ट करा...",

  listen: "ऐका",
  loadingVoice: "लोड होत आहे...",
  stop: "थांबा",
  share: "शेअर करा",
  copied: "कॉपी झाले",
  shared: "शेअर झाले",
  printPdf: "प्रिंट / PDF",
  translatingResult: "भाषांतर होत आहे...",
  harmfulElements: "हानिकारक घटक",
  safeToConsumeTitle: "खाण्यास सुरक्षित",
  safeToConsumeDesc: "तुमच्या आरोग्य स्थितीसाठी कोणतेही हानिकारक घटक आढळले नाहीत.",
  safeSwapsTitle: "सुरक्षित पर्याय",
  findOn: "शोधा:",
  askFollowUp: "प्रश्न विचारा",
  verifyOnline: "ऑनलाइन तपासा",
  checkingWeb: "वेब तपासणी सुरू आहे...",
  webVerification: "वेब पडताळणी",
  askPlaceholder: "प्रमाण, वेळ किंवा एखाद्या घटकाबद्दल विचारा...",
  answering: "उत्तर लिहित आहे...",
  labelClaimCheck: "लेबल दावा तपासणी",

  swapsPageDesc: "तुमच्या आरोग्यासाठी साधे व निरोगी भारतीय पर्याय शोधा.",
  swapsPlaceholder: "उदा. नूडल्स, चिप्स, बिस्किटे, सॉफ्ट ड्रिंक...",
  findSwapsBtn: "पर्याय शोधा",
  searching: "शोधत आहे...",
  fromRecentScans: "तुमच्या अलीकडील स्कॅनमधून",
  insteadOf: "याऐवजी:",

  historyTitle: "स्कॅन इतिहास",
  historyDesc: "तुमचे मागील लेबल निकाल पहा किंवा एक्सपोर्ट करा.",
  exportReport: "अहवाल डाउनलोड करा",
  searchProducts: "उत्पादने शोधा...",
  filterAll: "सर्व",
  noHistorySaved: "अद्याप कोणताही इतिहास जतन केलेला नाही.",
  noHistoryMatch: "फिल्टरशी कोणतेही स्कॅन जुळत नाहीत.",

  settingsTitle: "सेटिंग्ज",
  settingsDesc: "तुमची प्रोफाइल, आरोग्य स्थिती आणि ॲप प्राधान्ये व्यवस्थापित करा.",
  nameLabel: "नाव",
  emailLabel: "ईमेल",
  saveName: "नाव जतन करा",
  saved: "जतन झाले",
  conditionsHeading: "आरोग्य स्थिती व ॲलर्जी",
  editConditions: "स्थिती बदला",
  defaultScanMode: "डिफॉल्ट स्कॅन मोड",
  defaultScanModeDesc: "गुंतागुंतीच्या लेबल्ससाठी सखोल तपासणीला थोडा जास्त वेळ लागतो.",
  darkTheme: "डार्क थीम",
  darkThemeDesc: "लाइट आणि डार्क डिस्प्लेमध्ये बदला.",
  on: "चालू",
  off: "बंद",
  noScanSelected: "कोणतेही स्कॅन निवडलेले नाही.",
  backToHome: "होमवर परत जा",
};

const TA: UiStrings = {
  navHome: "முகப்பு",
  navScan: "லேபிள் ஸ்கேன்",
  navSwaps: "பாதுகாப்பான மாற்றுகள்",
  navHistory: "வரலாறு",
  navSettings: "அமைப்புகள்",
  signOut: "வெளியேறு",
  back: "பின்",
  edit: "திருத்து",

  hiGreeting: "வணக்கம்",
  findSafeSwapsBtn: "பாதுகாப்பான மாற்றுகளைத் தேடு",
  checkFoodLabelTitle: "உணவு லேபிளைச் சரிபார்க்கவும்",
  checkFoodLabelDesc: "பொருட்களின் பட்டியலைப் புகைப்படம் எடுக்கவும் அல்லது Zepto, Blinkit, Instamart இலிருந்து ஒட்டவும்.",
  scanLabelBtn: "லேபிள் ஸ்கேன்",
  recentScans: "சமீபத்திய ஸ்கேன்கள்",
  viewAll: "அனைத்தையும் காண்க",
  noScansYet: "இன்னும் ஸ்கேன்கள் இல்லை. உங்கள் முதல் உணவைச் சரிபார்க்க 'லேபிள் ஸ்கேன்' என்பதைத் தட்டவும்.",
  safe: "பாதுகாப்பானது",
  caution: "கவனம்",
  avoid: "தவிர்க்கவும்",
  safeToConsumeShort: "உண்ண பாதுகாப்பானது",

  fastMode: "வேகம்",
  deepAuditMode: "ஆழமான ஆய்வு",
  tabPhoto: "புகைப்படம்",
  tabPaste: "பொருட்களை ஒட்டு",
  scanFoodLabelTitle: "உணவு லேபிளை ஸ்கேன் செய்",
  scanFoodLabelDesc: "பொருட்களின் பட்டியலின் தெளிவான புகைப்படத்தை எடுக்கவும் அல்லது பதிவேற்றவும்.",
  openCamera: "கேமராவைத் திற",
  uploadPhoto: "புகைப்படம் பதிவேற்று",
  retake: "மீண்டும் எடு",
  clear: "அழி",
  analyzeLabel: "லேபிளை ஆராய்",
  analyzingIngredients: "பொருட்கள் ஆராயப்படுகின்றன...",
  runningDeepAudit: "ஆழமான ஆய்வு நடைபெறுகிறது...",
  optionalFrontPack: "விருப்பம்: கூற்றுகளைச் சரிபார்க்க முன்பக்கப் படத்தைச் சேர்க்கவும்",
  frontPackAdded: "முன்பக்கப் படம் சேர்க்கப்பட்டது",
  addPhoto: "படம் சேர்",
  remove: "நீக்கு",
  pasteLabelTitle: "பொருளின் பெயர் மற்றும் உள்ளடக்கம்",
  pastePlaceholder: "Zepto, Blinkit அல்லது Instamart இலிருந்து பொருட்களை இங்கே ஒட்டவும்...",

  listen: "கேளுங்கள்",
  loadingVoice: "ஏற்றுகிறது...",
  stop: "நிறுத்து",
  share: "பகிர்",
  copied: "நகலெடுக்கப்பட்டது",
  shared: "பகிரப்பட்டது",
  printPdf: "அச்சு / PDF",
  translatingResult: "மொழிபெயர்க்கப்படுகிறது...",
  harmfulElements: "தீங்கு விளைவிக்கும் கூறுகள்",
  safeToConsumeTitle: "உண்ண பாதுகாப்பானது",
  safeToConsumeDesc: "உங்கள் உடல்நிலைக்குத் தீங்கு விளைவிக்கும் கூறுகள் எதுவும் இல்லை.",
  safeSwapsTitle: "பாதுகாப்பான மாற்றுகள்",
  findOn: "தேடுக:",
  askFollowUp: "கேள்வி கேளுங்கள்",
  verifyOnline: "ஆன்லைனில் சரிபார்",
  checkingWeb: "இணையத்தில் சரிபார்க்கிறது...",
  webVerification: "இணைய சரிபார்ப்பு",
  askPlaceholder: "அளவு, நேரம் அல்லது ஒரு பொருளைப் பற்றி கேளுங்கள்...",
  answering: "பதில் எழுதுகிறது...",
  labelClaimCheck: "லேபிள் கூற்று சரிபார்ப்பு",

  swapsPageDesc: "உங்கள் ஆரோக்கியத்திற்கு எளிய, ஆரோக்கியமான இந்திய மாற்றுகளைத் தேடுங்கள்.",
  swapsPlaceholder: "எ.கா. நூடுல்ஸ், சிப்ஸ், பிஸ்கட், குளிர்பானம்...",
  findSwapsBtn: "மாற்றுகளைத் தேடு",
  searching: "தேடுகிறது...",
  fromRecentScans: "உங்கள் சமீபத்திய ஸ்கேன்களிலிருந்து",
  insteadOf: "இதற்குப் பதிலாக:",

  historyTitle: "ஸ்கேன் வரலாறு",
  historyDesc: "உங்கள் பழைய லேபிள் முடிவுகளைப் பார்க்கவும் அல்லது ஏற்றுமதி செய்யவும்.",
  exportReport: "அறிக்கையை ஏற்றுமதி செய்",
  searchProducts: "பொருட்களைத் தேடு...",
  filterAll: "அனைத்தும்",
  noHistorySaved: "இன்னும் வரலாறு சேமிக்கப்படவில்லை.",
  noHistoryMatch: "வடிகட்டிக்குப் பொருந்தும் ஸ்கேன்கள் இல்லை.",

  settingsTitle: "அமைப்புகள்",
  settingsDesc: "உங்கள் சுயவிவரம், உடல்நிலை மற்றும் ஆப் விருப்பங்களை நிர்வகிக்கவும்.",
  nameLabel: "பெயர்",
  emailLabel: "மின்னஞ்சல்",
  saveName: "பெயரைச் சேமி",
  saved: "சேமிக்கப்பட்டது",
  conditionsHeading: "உடல்நிலை மற்றும் ஒவ்வாமை",
  editConditions: "திருத்து",
  defaultScanMode: "இயல்புநிலை ஸ்கேன் முறை",
  defaultScanModeDesc: "சிக்கலான லேபிள்களுக்கு ஆழமான ஆய்வு சற்று அதிக நேரம் எடுக்கும்.",
  darkTheme: "இருள் தீம்",
  darkThemeDesc: "ஒளி மற்றும் இருள் திரைக்கு இடையே மாற்றவும்.",
  on: "இயக்கம்",
  off: "நிறுத்தம்",
  noScanSelected: "ஸ்கேன் எதுவும் தேர்ந்தெடுக்கப்படவில்லை.",
  backToHome: "முகப்புக்குத் திரும்பு",
};

const TE: UiStrings = {
  navHome: "హోమ్",
  navScan: "లేబుల్ స్కాన్",
  navSwaps: "సురక్షిత ప్రత్యామ్నాయాలు",
  navHistory: "చరిత్ర",
  navSettings: "సెట్టింగులు",
  signOut: "లాగ్ అవుట్",
  back: "వెనక్కి",
  edit: "మార్చు",

  hiGreeting: "నమస్కారం",
  findSafeSwapsBtn: "సురక్షిత ప్రత్యామ్నాయాలు కనుగొనండి",
  checkFoodLabelTitle: "ఆహార లేబుల్ తనిఖీ చేయండి",
  checkFoodLabelDesc: "పదార్థాల జాబితా ఫోటో తీయండి లేదా Zepto, Blinkit, Instamart నుండి పేస్ట్ చేయండి.",
  scanLabelBtn: "లేబుల్ స్కాన్ చేయండి",
  recentScans: "ఇటీవలి స్కాన్లు",
  viewAll: "అన్నీ చూడండి",
  noScansYet: "ఇంకా స్కాన్లు లేవు. మొదటి ఆహారాన్ని తనిఖీ చేయడానికి 'లేబుల్ స్కాన్ చేయండి' పై క్లిక్ చేయండి.",
  safe: "సురక్షితం",
  caution: "జాగ్రత్త",
  avoid: "తప్పించుకోండి",
  safeToConsumeShort: "తినడానికి సురక్షితం",

  fastMode: "వేగవంతం",
  deepAuditMode: "లోతైన తనిఖీ",
  tabPhoto: "ఫోటో",
  tabPaste: "పదార్థాలు పేస్ట్",
  scanFoodLabelTitle: "ఆహార లేబుల్ స్కాన్ చేయండి",
  scanFoodLabelDesc: "పదార్థాల జాబితా స్పష్టమైన ఫోటో తీయండి లేదా అప్‌లోడ్ చేయండి.",
  openCamera: "కెమెరా తెరవండి",
  uploadPhoto: "ఫోటో అప్‌లోడ్",
  retake: "మళ్ళీ తీయండి",
  clear: "తొలగించు",
  analyzeLabel: "లేబుల్ విశ్లేషించండి",
  analyzingIngredients: "పదార్థాలను విశ్లేషిస్తోంది...",
  runningDeepAudit: "లోతైన తనిఖీ జరుగుతోంది...",
  optionalFrontPack: "ఐచ్ఛికం: ప్రకటనలను తనిఖీ చేయడానికి ముందు ఫోటోను జోడించండి",
  frontPackAdded: "ముందు ఫోటో జోడించబడింది",
  addPhoto: "ఫోటో జోడించు",
  remove: "తొలగించు",
  pasteLabelTitle: "ఉత్పత్తి పేరు & పదార్థాలు",
  pastePlaceholder: "Zepto, Blinkit లేదా Instamart నుండి పదార్థాలను ఇక్కడ పేస్ట్ చేయండి...",

  listen: "వినండి",
  loadingVoice: "లోడ్ అవుతోంది...",
  stop: "ఆపు",
  share: "షేర్ చేయండి",
  copied: "కాపీ అయింది",
  shared: "షేర్ అయింది",
  printPdf: "ప్రింట్ / PDF",
  translatingResult: "అనువదిస్తోంది...",
  harmfulElements: "హానికరమైన అంశాలు",
  safeToConsumeTitle: "తినడానికి సురక్షితం",
  safeToConsumeDesc: "మీ ఆరోగ్య పరిస్థితికి హానికరమైన అంశాలు ఏవీ కనుగొనబడలేదు.",
  safeSwapsTitle: "సురక్షిత ప్రత్యామ్నాయాలు",
  findOn: "వెతకండి:",
  askFollowUp: "ప్రశ్న అడగండి",
  verifyOnline: "ఆన్‌లైన్‌లో తనిఖీ చేయండి",
  checkingWeb: "వెబ్‌లో తనిఖీ చేస్తోంది...",
  webVerification: "వెబ్ ధృవీకరణ",
  askPlaceholder: "పరిమాణం, సమయం లేదా ఏదైనా పదార్థం గురించి అడగండి...",
  answering: "సమాధానం రాస్తోంది...",
  labelClaimCheck: "లేబుల్ ప్రకటన తనిఖీ",

  swapsPageDesc: "మీ ఆరోగ్యానికి సులభమైన మరియు ఆరోగ్యకరమైన భారతీయ ఆహారాలను కనుగొనండి.",
  swapsPlaceholder: "ఉదా. నూడుల్స్, చిప్స్, బిస్కెట్లు, కూల్ డ్రింక్...",
  findSwapsBtn: "ప్రత్యామ్నాయాలు వెతకండి",
  searching: "వెతుకుతోంది...",
  fromRecentScans: "మీ ఇటీవలి స్కాన్ల నుండి",
  insteadOf: "దీనికి బదులుగా:",

  historyTitle: "స్కాన్ చరిత్ర",
  historyDesc: "మీ పాత లేబుల్ ఫలితాలను చూడండి లేదా ఎగుమతి చేయండి.",
  exportReport: "నివేదిక డౌన్‌లోడ్",
  searchProducts: "ఉత్పత్తులను వెతకండి...",
  filterAll: "అన్నీ",
  noHistorySaved: "ఇంకా స్కాన్లు సేవ్ కాలేదు.",
  noHistoryMatch: "ఫిల్టర్‌కు సరిపోలే స్కాన్లు లేవు.",

  settingsTitle: "సెట్టింగులు",
  settingsDesc: "మీ ప్రొఫైల్, ఆరోగ్య పరిస్థితులు మరియు యాప్ ప్రాధాన్యతలను నిర్వహించండి.",
  nameLabel: "పేరు",
  emailLabel: "ఇమెయిల్",
  saveName: "పేరు సేవ్ చేయండి",
  saved: "సేవ్ అయింది",
  conditionsHeading: "ఆరోగ్య పరిస్థితులు & అలెర్జీలు",
  editConditions: "మార్చండి",
  defaultScanMode: "డిఫాల్ట్ స్కాన్ మోడ్",
  defaultScanModeDesc: "క్లిష్టమైన లేబుల్స్ కోసం లోతైన తనిఖీకి కొంచెం ఎక్కువ సమయం పడుతుంది.",
  darkTheme: "డార్క్ థీమ్",
  darkThemeDesc: "లైట్ మరియు డార్క్ డిస్‌ప్లే మధ్య మార్చండి.",
  on: "ఆన్",
  off: "ఆఫ్",
  noScanSelected: "ఏ స్కాన్ ఎంచుకోబడలేదు.",
  backToHome: "హోమ్‌కు తిరిగి వెళ్ళండి",
};

const GU: UiStrings = {
  navHome: "હોમ",
  navScan: "લેબલ સ્કેન",
  navSwaps: "સુરક્ષિત વિકલ્પો",
  navHistory: "ઇતિહાસ",
  navSettings: "સેટિંગ્સ",
  signOut: "લૉગ આઉટ",
  back: "પાછા",
  edit: "બદલો",

  hiGreeting: "નમસ્તે",
  findSafeSwapsBtn: "સુરક્ષિત વિકલ્પો શોધો",
  checkFoodLabelTitle: "ફૂડ લેબલ તપાસો",
  checkFoodLabelDesc: "સામગ્રીની યાદીનો ફોટો લો અથવા Zepto, Blinkit, Instamart માંથી પેસ્ટ કરો.",
  scanLabelBtn: "લેબલ સ્કેન કરો",
  recentScans: "તાજેતરના સ્કેન",
  viewAll: "બધા જુઓ",
  noScansYet: "હજી સુધી કોઈ સ્કેન નથી. પ્રથમ ઉત્પાદન તપાસવા માટે 'લેબલ સ્કેન કરો' પર ક્લિક કરો.",
  safe: "સુરક્ષિત",
  caution: "સાવચેતી",
  avoid: "ટાળો",
  safeToConsumeShort: "ખાવા માટે સુરક્ષિત",

  fastMode: "ઝડપી",
  deepAuditMode: "ઊંડી તપાસ",
  tabPhoto: "ફોટો",
  tabPaste: "સામગ્રી પેસ્ટ કરો",
  scanFoodLabelTitle: "ફૂડ લેબલ સ્કેન કરો",
  scanFoodLabelDesc: "સામગ્રીની યાદીનો સ્પષ્ટ ફોટો લો અથવા અપલોડ કરો.",
  openCamera: "કેમેરા ખોલો",
  uploadPhoto: "ફોટો અપલોડ કરો",
  retake: "ફરીથી લો",
  clear: "સાફ કરો",
  analyzeLabel: "લેબલ તપાસો",
  analyzingIngredients: "સામગ્રીનું વિશ્લેષણ થઈ રહ્યું છે...",
  runningDeepAudit: "ઊંડી તપાસ ચાલી રહી છે...",
  optionalFrontPack: "વૈકલ્પિક: દાવા તપાસવા માટે આગળનો ફોટો ઉમેરો",
  frontPackAdded: "આગળનો ફોટો ઉમેરાયો",
  addPhoto: "ફોટો ઉમેરો",
  remove: "દૂર કરો",
  pasteLabelTitle: "ઉત્પાદનનું નામ અને સામગ્રી",
  pastePlaceholder: "Zepto, Blinkit અથવા Instamart માંથી સામગ્રી અહીં પેસ્ટ કરો...",

  listen: "સાંભળો",
  loadingVoice: "લોડ થઈ રહ્યું છે...",
  stop: "રોકો",
  share: "શેર કરો",
  copied: "કોપી થયું",
  shared: "શેર થયું",
  printPdf: "પ્રિન્ટ / PDF",
  translatingResult: "ભાષાંતર થઈ રહ્યું છે...",
  harmfulElements: "હાનિકારક તત્વો",
  safeToConsumeTitle: "ખાવા માટે સુરક્ષિત",
  safeToConsumeDesc: "તમારી આરોગ્ય સ્થિતિ માટે કોઈ હાનિકારક તત્વ મળ્યું નથી.",
  safeSwapsTitle: "સુરક્ષિત વિકલ્પો",
  findOn: "શોધો:",
  askFollowUp: "પ્રશ્ન પૂછો",
  verifyOnline: "ઓનલાઈન ચકાસો",
  checkingWeb: "વેબ ચકાસાઈ રહ્યું છે...",
  webVerification: "વેબ ચકાસણી",
  askPlaceholder: "માત્રા, સમય અથવા કોઈ સામગ્રી વિશે પૂછો...",
  answering: "જવાબ લખાઈ રહ્યો છે...",
  labelClaimCheck: "લેબલ દાવા તપાસ",

  swapsPageDesc: "તમારા આરોગ્ય માટે સરળ અને સ્વસ્થ ભારતીય વિકલ્પો શોધો.",
  swapsPlaceholder: "જેમ કે: નૂડલ્સ, ચિપ્સ, બિસ્કિટ, સોફ્ટ ડ્રિંક...",
  findSwapsBtn: "વિકલ્પો શોધો",
  searching: "શોધાઈ રહ્યું છે...",
  fromRecentScans: "તમારા તાજેતરના સ્કેનમાંથી",
  insteadOf: "આના બદલે:",

  historyTitle: "સ્કેન ઇતિહાસ",
  historyDesc: "તમારા જૂના લેબલ પરિણામો જુઓ અથવા એક્સપોર્ટ કરો.",
  exportReport: "રિપોર્ટ ડાઉનલોડ કરો",
  searchProducts: "ઉત્પાદનો શોધો...",
  filterAll: "બધા",
  noHistorySaved: "હજી સુધી કોઈ ઇતિહાસ સાચવ્યો નથી.",
  noHistoryMatch: "ફિલ્ટર સાથે કોઈ સ્કેન મેળ ખાતા નથી.",

  settingsTitle: "સેટિંગ્સ",
  settingsDesc: "તમારી પ્રોફાઇલ, આરોગ્ય સ્થિતિ અને એપ પસંદગીઓ સંચાલિત કરો.",
  nameLabel: "નામ",
  emailLabel: "ઇમેઇલ",
  saveName: "નામ સેવ કરો",
  saved: "સેવ થયું",
  conditionsHeading: "આરોગ્ય સ્થિતિ અને એલર્જી",
  editConditions: "બદલો",
  defaultScanMode: "ડિફોલ્ટ સ્કેન મોડ",
  defaultScanModeDesc: "જટિલ લેબલ માટે ઊંડી તપાસમાં થોડો વધુ સમય લાગે છે.",
  darkTheme: "ડાર્ક થીમ",
  darkThemeDesc: "લાઇટ અને ડાર્ક ડિસ્પ્લે વચ્ચે બદલો.",
  on: "ચાલુ",
  off: "બંધ",
  noScanSelected: "કોઈ સ્કેન પસંદ નથી.",
  backToHome: "હોમ પર પાછા જાઓ",
};

const KN: UiStrings = {
  navHome: "ಹೋಮ್",
  navScan: "ಲೇಬಲ್ ಸ್ಕ್ಯಾನ್",
  navSwaps: "ಸುರಕ್ಷಿತ ಪರ್ಯಾಯಗಳು",
  navHistory: "ಇತಿಹಾಸ",
  navSettings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
  signOut: "ಲಾಗ್ ಔಟ್",
  back: "ಹಿಂದೆ",
  edit: "ಬದಲಿಸಿ",

  hiGreeting: "ನಮಸ್ಕಾರ",
  findSafeSwapsBtn: "ಸುರಕ್ಷಿತ ಪರ್ಯಾಯಗಳನ್ನು ಹುಡುಕಿ",
  checkFoodLabelTitle: "ಆಹಾರದ ಲೇಬಲ್ ಪರಿಶೀಲಿಸಿ",
  checkFoodLabelDesc: "ಪದಾರ್ಥಗಳ ಪಟ್ಟಿಯ ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ Zepto, Blinkit, Instamart ನಿಂದ ಪೇಸ್ಟ್ ಮಾಡಿ.",
  scanLabelBtn: "ಲೇಬಲ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
  recentScans: "ಇತ್ತೀಚಿನ ಸ್ಕ್ಯಾನ್‌ಗಳು",
  viewAll: "ಎಲ್ಲಾ ನೋಡಿ",
  noScansYet: "ಇನ್ನೂ ಯಾವುದೇ ಸ್ಕ್ಯಾನ್‌ಗಳಿಲ್ಲ. ಮೊದಲ ಆಹಾರವನ್ನು ಪರಿಶೀಲಿಸಲು 'ಲೇಬಲ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ' ಕ್ಲಿಕ್ ಮಾಡಿ.",
  safe: "ಸುರಕ್ಷಿತ",
  caution: "ಎಚ್ಚರಿಕೆ",
  avoid: "ತಪ್ಪಿಸಿ",
  safeToConsumeShort: "ತಿನ್ನಲು ಸುರಕ್ಷಿತ",

  fastMode: "ವೇಗ",
  deepAuditMode: "ಆಳವಾದ ಪರಿಶೀಲನೆ",
  tabPhoto: "ಫೋಟೋ",
  tabPaste: "ಪದಾರ್ಥಗಳನ್ನು ಪೇಸ್ಟ್ ಮಾಡಿ",
  scanFoodLabelTitle: "ಆಹಾರದ ಲೇಬಲ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
  scanFoodLabelDesc: "ಪದಾರ್ಥಗಳ ಪಟ್ಟಿಯ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
  openCamera: "ಕ್ಯಾಮೆರಾ ತೆರೆಯಿರಿ",
  uploadPhoto: "ಫೋಟೋ ಅಪ್‌ಲೋಡ್",
  retake: "ಮತ್ತೆ ತೆಗೆಯಿರಿ",
  clear: "ತೆರವುಗೊಳಿಸಿ",
  analyzeLabel: "ಲೇಬಲ್ ವಿಶ್ಲೇಷಿಸಿ",
  analyzingIngredients: "ಪದಾರ್ಥಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...",
  runningDeepAudit: "ಆಳವಾದ ಪರಿಶೀಲನೆ ನಡೆಯುತ್ತಿದೆ...",
  optionalFrontPack: "ಐಚ್ಛಿಕ: ಹಕ್ಕುಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಮುಂಭಾಗದ ಫೋಟೋ ಸೇರಿಸಿ",
  frontPackAdded: "ಮುಂಭಾಗದ ಫೋಟೋ ಸೇರಿಸಲಾಗಿದೆ",
  addPhoto: "ಫೋಟೋ ಸೇರಿಸಿ",
  remove: "ತೆಗೆದುಹಾಕಿ",
  pasteLabelTitle: "ಉತ್ಪನ್ನದ ಹೆಸರು ಮತ್ತು ಪದಾರ್ಥಗಳು",
  pastePlaceholder: "Zepto, Blinkit ಅಥವಾ Instamart ನಿಂದ ಪದಾರ್ಥಗಳನ್ನು ಇಲ್ಲಿ ಪೇಸ್ಟ್ ಮಾಡಿ...",

  listen: "ಕೇಳಿ",
  loadingVoice: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
  stop: "ನಿಲ್ಲಿಸಿ",
  share: "ಹಂಚಿಕೊಳ್ಳಿ",
  copied: "ಕಾಪಿ ಆಯಿತು",
  shared: "ಹಂಚಿಕೊಳ್ಳಲಾಗಿದೆ",
  printPdf: "ಪ್ರಿಂಟ್ / PDF",
  translatingResult: "ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ...",
  harmfulElements: "ಹಾನಿಕಾರಕ ಅಂಶಗಳು",
  safeToConsumeTitle: "ತಿನ್ನಲು ಸುರಕ್ಷಿತ",
  safeToConsumeDesc: "ನಿಮ್ಮ ಆರೋಗ್ಯ ಸ್ಥಿತಿಗೆ ಯಾವುದೇ ಹಾನಿಕಾರಕ ಅಂಶಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
  safeSwapsTitle: "ಸುರಕ್ಷಿತ ಪರ್ಯಾಯಗಳು",
  findOn: "ಹುಡುಕಿ:",
  askFollowUp: "ಪ್ರಶ್ನೆ ಕೇಳಿ",
  verifyOnline: "ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ",
  checkingWeb: "ವೆಬ್ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
  webVerification: "ವೆಬ್ ಪರಿಶೀಲನೆ",
  askPlaceholder: "ಪ್ರಮಾಣ, ಸಮಯ ಅಥವಾ ಯಾವುದೇ ಪದಾರ್ಥದ ಬಗ್ಗೆ ಕೇಳಿ...",
  answering: "ಉತ್ತರ ಬರೆಯುತ್ತಿದೆ...",
  labelClaimCheck: "ಲೇಬಲ್ ಹಕ್ಕು ಪರಿಶೀಲನೆ",

  swapsPageDesc: "ನಿಮ್ಮ ಆರೋಗ್ಯಕ್ಕೆ ಸರಳ ಮತ್ತು ಆರೋಗ್ಯಕರ ಭಾರತೀಯ ಆಹಾರಗಳನ್ನು ಹುಡುಕಿ.",
  swapsPlaceholder: "ಉದಾ. ನೂಡಲ್ಸ್, ಚಿಪ್ಸ್, ಬಿಸ್ಕೆಟ್, ಕೋಲ್ಡ್ ಡ್ರಿಂಕ್...",
  findSwapsBtn: "ಪರ್ಯಾಯಗಳನ್ನು ಹುಡುಕಿ",
  searching: "ಹುಡುಕುತ್ತಿದೆ...",
  fromRecentScans: "ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಸ್ಕ್ಯಾನ್‌ಗಳಿಂದ",
  insteadOf: "ಇದರ ಬದಲಾಗಿ:",

  historyTitle: "ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸ",
  historyDesc: "ನಿಮ್ಮ ಹಳೆಯ ಲೇಬಲ್ ಫಲಿತಾಂಶಗಳನ್ನು ನೋಡಿ ಅಥವಾ ರಫ್ತು ಮಾಡಿ.",
  exportReport: "ವರದಿ ಡೌನ್‌ಲೋಡ್",
  searchProducts: "ಉತ್ಪನ್ನಗಳನ್ನು ಹುಡುಕಿ...",
  filterAll: "ಎಲ್ಲಾ",
  noHistorySaved: "ಇನ್ನೂ ಯಾವುದೇ ಸ್ಕ್ಯಾನ್‌ಗಳು ಉಳಿಸಲಾಗಿಲ್ಲ.",
  noHistoryMatch: "ಫಿಲ್ಟರ್‌ಗೆ ಹೊಂದುವ ಸ್ಕ್ಯಾನ್‌ಗಳಿಲ್ಲ.",

  settingsTitle: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
  settingsDesc: "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್, ಆರೋಗ್ಯ ಸ್ಥಿತಿ ಮತ್ತು ಆ್ಯಪ್ ಆದ್ಯತೆಗಳನ್ನು ನಿರ್ವಹಿಸಿ.",
  nameLabel: "ಹೆಸರು",
  emailLabel: "ಇಮೇಲ್",
  saveName: "ಹೆಸರು ಉಳಿಸಿ",
  saved: "ಉಳಿಸಲಾಗಿದೆ",
  conditionsHeading: "ಆರೋಗ್ಯ ಸ್ಥಿತಿ ಮತ್ತು ಅಲರ್ಜಿಗಳು",
  editConditions: "ಬದಲಿಸಿ",
  defaultScanMode: "ಡೀಫಾಲ್ಟ್ ಸ್ಕ್ಯಾನ್ ಮೋಡ್",
  defaultScanModeDesc: "ಸಂಕೀರ್ಣ ಲೇಬಲ್‌ಗಳಿಗೆ ಆಳವಾದ ಪರಿಶೀಲನೆಗೆ ಸ್ವಲ್ಪ ಹೆಚ್ಚು ಸಮಯ ಬೇಕಾಗುತ್ತದೆ.",
  darkTheme: "ಡಾರ್ಕ್ ಥೀಮ್",
  darkThemeDesc: "ಲೈಟ್ ಮತ್ತು ಡಾರ್ಕ್ ಡಿಸ್‌ಪ್ಲೇ ನಡುವೆ ಬದಲಿಸಿ.",
  on: "ಆನ್",
  off: "ಆಫ್",
  noScanSelected: "ಯಾವುದೇ ಸ್ಕ್ಯಾನ್ ಆಯ್ಕೆಯಾಗಿಲ್ಲ.",
  backToHome: "ಹೋಮ್‌ಗೆ ಹಿಂತಿರುಗಿ",
};

const DICTIONARIES: Record<LanguageCode, UiStrings> = {
  EN,
  HI,
  BN,
  MR,
  TA,
  TE,
  GU,
  KN,
};

export function getUiStrings(lang: LanguageCode): UiStrings {
  return DICTIONARIES[lang] || EN;
}
