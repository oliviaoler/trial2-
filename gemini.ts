
import { GoogleGenAI, Type } from "@google/genai";
import { 
  FinancialData, 
  LaborMetrics, 
  BillingResult, 
  PlanDetails, 
  ExpenseReceipt, 
  PersonalSurvey, 
  InsuranceRecommendation, 
  PersonalExpense, 
  TaxDeductibleResult 
} from "../types";

// Default set to true for Demo Mode / Engine Sync on start
let isSimulationMode = true;
let lastRequestTime = 0;
const MIN_REQUEST_GAP = 2000;

export const setSimulationMode = (val: boolean) => { 
  isSimulationMode = val; 
};
export const getSimulationMode = () => isSimulationMode;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const enforceRateLimit = async () => {
  const now = Date.now();
  const timeSinceLast = now - lastRequestTime;
  if (timeSinceLast < MIN_REQUEST_GAP) {
    const waitTime = MIN_REQUEST_GAP - timeSinceLast;
    await sleep(waitTime);
  }
  lastRequestTime = Date.now();
};

const ensureArray = <T>(input: any): T[] => {
  if (Array.isArray(input)) return input;
  if (input && typeof input === 'object') {
    const possibleArray = Object.values(input).find(val => Array.isArray(val));
    if (possibleArray) return possibleArray as T[];
  }
  return [];
};

const SIMULATED_VARIANCE_DATA: FinancialData[] = [
  { category: "Patient Co-pays (Rev)", actual: 4500, budget: 4000 },
  { category: "Insurance Reimbursements (Rev)", actual: 12000, budget: 15000 },
  { category: "Facility Rent", actual: 8000, budget: 8000 },
  { category: "Staff Wages", actual: 45000, budget: 45000 },
  { category: "Medical Supplies", actual: 1850, budget: 2000 },
  { category: "EHR Subscription", actual: 1500, budget: 1500 },
  { category: "Utilities", actual: 1200, budget: 1100 },
  { category: "Malpractice Insurance", actual: 2500, budget: 2500 },
  { category: "Lab Services", actual: 3200, budget: 3000 }
];

const SIMULATED_LABOR_DATA: LaborMetrics[] = [
  {
    employeeName: "Michael Thompson",
    date: "Jan 15 - Jan 21, 2025",
    hoursWorked: 40,
    overtimeHours: 3.5,
    patientVolume: 92,
    regularPay: 2320.00,
    overtimePay: 304.50,
    totalPay: 2624.50
  }
];

export interface OptimizationResult {
  spendingPatterns: string;
  savingOpportunities: string;
  recommendations: InsuranceRecommendation[];
}

export const optimizeInsurance = async (survey: PersonalSurvey, claimsData?: string, isImage: boolean = false): Promise<OptimizationResult> => {
  if (isSimulationMode) {
    await sleep(2000);
    return {
      spendingPatterns: "Frequent specialist visits and recurring pharmacy spend identified.",
      savingOpportunities: "Switching to an in-network lab provider could save $450 annually.",
      recommendations: [
        { planName: "Electric Blue Saver", carrier: "CyberHealth", monthlyPremium: 280, deductible: 2000, estimatedAnnualOOP: 4500, reasoning: "Optimized for moderate pharmacy needs.", savingsVsCurrent: 1800, url: "https://www.google.com/search?q=CyberHealth+Electric+Blue+Saver+Plan" },
        { planName: "Neon Gold PPO", carrier: "Vitality", monthlyPremium: 410, deductible: 250, estimatedAnnualOOP: 3000, reasoning: "Superior coverage for your chronic profile.", savingsVsCurrent: 800, url: "https://www.google.com/search?q=Vitality+Neon+Gold+PPO+Plan" }
      ]
    };
  }
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Analyze medical insurance profile for best fit: ${JSON.stringify(survey)}. Data: ${claimsData}`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text);
};

export const analyzeTaxDeductibles = async (base64: string, isSelfEmployed: boolean, survey: PersonalSurvey): Promise<TaxDeductibleResult> => {
  if (isSimulationMode) {
    await sleep(1500);
    return { yearlyPremiumTotal: 4800, deductiblePortion: isSelfEmployed ? 4800 : 0, reasoning: "Simulation active.", irsRuleLink: "https://www.irs.gov/publications/p535" };
  }
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Analyze this clinical expenditure document for SEHID tax deductibility.",
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text);
};

export const parsePersonalExpenseImage = async (base64: string): Promise<PersonalExpense[]> => {
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Extract personal medical expenditures into JSON format.",
    config: { responseMimeType: "application/json" }
  });
  return ensureArray<PersonalExpense>(JSON.parse(response.text));
};

export const parseFinancialImage = async (base64: string): Promise<FinancialData[]> => {
  if (isSimulationMode) return SIMULATED_VARIANCE_DATA;
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Extract clinical ledger financial nodes from this image into JSON.",
    config: { responseMimeType: "application/json" }
  });
  return ensureArray<FinancialData>(JSON.parse(response.text));
};

export const parseLaborImage = async (base64: string): Promise<LaborMetrics[]> => {
  if (isSimulationMode) return SIMULATED_LABOR_DATA;
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Extract clinical workforce timesheet data from this image into JSON.",
    config: { responseMimeType: "application/json" }
  });
  return ensureArray<LaborMetrics>(JSON.parse(response.text));
};

export const analyzeReceipt = async (base64: string, mimeType: string) => {
  if (isSimulationMode) {
    await sleep(2500);
    return [
      {
        amount: 127.50,
        category: "Office Supplies",
        isDeductible: true,
        image: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&q=60&w=400",
        reasoning: "PulsePoint AI Analysis: This expenditure for paper and basic clinical stationery is fully deductible as an ordinary and necessary business expense for your medical practice operations.",
        groundingSources: [{ title: "IRS Pub 535 - Business Expenses (Supplies)", uri: "https://www.irs.gov/publications/p535#en_US_2022_publink1000208611" }]
      },
      {
        amount: 250.00,
        category: "Office Printer",
        isDeductible: true,
        image: "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&q=60&w=400", 
        reasoning: "PulsePoint AI Analysis: Assets such as printers used for medical documentation are eligible for full deduction under Section 179 expensing, providing immediate fiscal relief for the clinic.",
        groundingSources: [{ title: "IRS Pub 946 - Depreciating Property", uri: "https://www.irs.gov/publications/p946#en_US_2023_publink1000107386" }]
      },
      {
        amount: 89.99,
        category: "Office Employee Lunch",
        isDeductible: false,
        image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=60&w=400", 
        reasoning: "PulsePoint AI Analysis: Routine employee lunches without a clinical or business meeting purpose are classified as personal fringe benefits and are generally non-deductible for the practice.",
        groundingSources: [{ title: "IRS Pub 463 - Travel & Meals (Employee Benefits)", uri: "https://www.irs.gov/publications/p463#en_US_2023_publink100033748" }]
      }
    ];
  }
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Perform deep clinical expense audit and IRS compliance check on this receipt.",
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text);
};

export const analyzeInsuranceDoc = async (base64: string): Promise<PlanDetails> => {
  if (isSimulationMode) {
    await sleep(2000);
    return {
      carrier: "UnitedHealthcare",
      memberName: "David R Martinez",
      memberId: "UHC987654321",
      groupNumber: "556789",
      dob: "07/22/1985",
      providerName: "Mountain View Family Medicine (Dr. Emily Thompson, DO)",
      taxId: "45-8876543",
      npi: "9876543210",
      planType: "PPO",
      deductible: 50,
      coinsurance: 20,
      copay: 25,
      oopMax: 5000,
      negotiatedRateEstimate: 355,
      grossChargeEstimate: 450,
      procedures: [
        { name: "Office Visit", charge: 245, allowed: 195, paid: 145 },
        { name: "Rapid Strep Test", charge: 85, allowed: 65, paid: 45 },
        { name: "Antibiotic Medication", charge: 120, allowed: 95, paid: 70 }
      ]
    };
  }
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Extract insurance policy details and claim data into JSON.",
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text);
};

export const parseFinancialSpreadsheet = async (csvText: string): Promise<FinancialData[]> => {
  if (isSimulationMode) return SIMULATED_VARIANCE_DATA;
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Parse this QuickBooks CSV into structured clinical financial data.",
    config: { responseMimeType: "application/json" }
  });
  return ensureArray<FinancialData>(JSON.parse(response.text));
};

export const parseLaborSpreadsheet = async (csvText: string): Promise<LaborMetrics[]> => {
  if (isSimulationMode) return SIMULATED_LABOR_DATA;
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Parse this timesheet CSV into structured clinical labor data.",
    config: { responseMimeType: "application/json" }
  });
  return ensureArray<LaborMetrics>(JSON.parse(response.text));
};

export const getBillingInsight = async (result: BillingResult, plan: string, deductibleMet: boolean) => {
  if (isSimulationMode) {
    return "The negotiated rate of $355 offers significant practice savings compared to the $450 gross charge. David R. Martinez has a low $50 deductible which has been fully applied here. Insurance coverage is substantial at $260, leaving a manageable $95 patient responsibility.";
  }
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Provide a clinical billing insight based on these claim results."
  });
  return response.text;
};

export const parsePersonalExpenseCSV = async (csvText: string): Promise<PersonalExpense[]> => {
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Convert this CSV of medical expenses into structured JSON.",
    config: { responseMimeType: "application/json" }
  });
  return ensureArray<PersonalExpense>(JSON.parse(response.text));
};
