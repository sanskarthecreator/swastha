export type ChronicCondition =
  | "PCOS & Insulin Resistance"
  | "Diabetes"
  | "IBS & Gut Health"
  | "Hypertension"
  | "Celiac Disease"
  | "Thyroid Disorders"
  | "Fatty Liver"
  | "Chronic Kidney Disease"
  | "Heart Disease"
  | "High Cholesterol"
  | "Lactose Intolerance"
  | "Gout & Uric Acid"
  | "GERD & Acid Reflux"
  | "Peanut Allergy"
  | "Tree Nut Allergy"
  | "Egg Allergy"
  | "Soy Allergy"
  | "Shellfish Allergy"
  | "Wheat Allergy"
  | "Fish Allergy"
  | "Milk Allergy"
  | "Pregnancy & Lactation"
  | "Psoriasis & Eczema"
  | "Weight Management"
  | "General Wellness";

export const ALL_CONDITIONS: ChronicCondition[] = [
  "PCOS & Insulin Resistance",
  "Diabetes",
  "IBS & Gut Health",
  "Hypertension",
  "Celiac Disease",
  "Thyroid Disorders",
  "Fatty Liver",
  "Chronic Kidney Disease",
  "Heart Disease",
  "High Cholesterol",
  "Lactose Intolerance",
  "Gout & Uric Acid",
  "GERD & Acid Reflux",
  "Peanut Allergy",
  "Tree Nut Allergy",
  "Egg Allergy",
  "Soy Allergy",
  "Shellfish Allergy",
  "Wheat Allergy",
  "Fish Allergy",
  "Milk Allergy",
  "Pregnancy & Lactation",
  "Psoriasis & Eczema",
  "Weight Management",
  "General Wellness",
];

export type LanguageCode = "EN" | "HI" | "BN" | "MR" | "TA" | "TE" | "GU" | "KN";

export const LANGUAGE_OPTIONS: { code: LanguageCode; nativeLabel: string; englishName: string }[] = [
  { code: "EN", nativeLabel: "English", englishName: "English" },
  { code: "HI", nativeLabel: "हिन्दी", englishName: "Hindi" },
  { code: "BN", nativeLabel: "বাংলা", englishName: "Bengali" },
  { code: "MR", nativeLabel: "मराठी", englishName: "Marathi" },
  { code: "TA", nativeLabel: "தமிழ்", englishName: "Tamil" },
  { code: "TE", nativeLabel: "తెలుగు", englishName: "Telugu" },
  { code: "GU", nativeLabel: "ગુજરાતી", englishName: "Gujarati" },
  { code: "KN", nativeLabel: "ಕನ್ನಡ", englishName: "Kannada" },
];

export type AuditMode = "fast" | "deep";

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface WebVerificationResult {
  summary: string;
  sources: GroundingSource[];
  verifiedAt: string;
}

export interface ScanWarning {
  name: string;
  explanation: string;
}

export interface ScanAlternative {
  name: string;
  reason: string;
  link?: string;
}

export interface ScanNutrient {
  label: string;
  value: string;
  impact: "positive" | "negative" | "neutral";
}

export interface MarketingClaimCheck {
  claim: string;
  reality: string;
  isMisleading: boolean;
}

export interface ScanResult {
  id: string;
  timestamp: string;
  productName: string;
  image: string;
  secondaryImage?: string;
  scanSource?: "image" | "text";
  rawIngredientsText?: string;
  auditMode?: AuditMode;
  language?: LanguageCode;
  rating: "green" | "yellow" | "red";
  conditions: ChronicCondition[];
  summary: string;
  warnings: ScanWarning[];
  alternatives: ScanAlternative[];
  nutrients: ScanNutrient[];
  marketingClaimCheck?: MarketingClaimCheck | null;
  webVerification?: WebVerificationResult | null;
  translations?: Partial<
    Record<
      LanguageCode,
      {
        productName: string;
        summary: string;
        warnings: ScanWarning[];
        nutrients: ScanNutrient[];
        alternatives: ScanAlternative[];
        marketingClaimCheck?: MarketingClaimCheck | null;
      }
    >
  >;
}

export interface UserProfile {
  name: string;
  email: string;
  conditions: ChronicCondition[];
  avatar?: string;
  defaultAuditMode?: AuditMode;
}

export interface VitalEntry {
  id: string;
  type: "glucose" | "bp" | "weight" | "steps";
  label: string;
  value: string;
  unit: string;
  status: "Normal" | "Optimal" | "Elevated" | "Watch";
  recordedAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export interface SwapFinderResult {
  craving: string;
  whyToLimit: string;
  swaps: ScanAlternative[];
  sources: GroundingSource[];
}
