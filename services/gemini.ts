import { GoogleGenAI, Type } from "@google/genai";
import { 
  FinancialData, 
  LaborMetrics, 
  BillingResult, 
  PlanDetails, 
  PersonalSurvey, 
  InsuranceRecommendation, 
  PersonalExpense, 
  TaxDeductibleResult 
} from "../types";
import { 
  SIMULATED_VARIANCE_DATA, 
  SIMULATED_LABOR_DATA, 
  MOCK_RECEIPT_ANALYSIS, 
  MOCK_INSURANCE_DOC, 
  MOCK_BILLING_INSIGHT,
  insuranceData 
} from "../data/mockData";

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

export interface OptimizationResult {
  spendingPatterns: string;
  savingOpportunities: string;
  recommendations: InsuranceRecommendation[];
}

const analyzeInsuranceLogic = async (selectedCard: string, survey: PersonalSurvey): Promise<OptimizationResult> => {
  const dummyResult = insuranceData.find(d => d.cardId === selectedCard);
  
  if (dummyResult) {
    return {
      spendingPatterns: dummyResult.typicalUsage,
      savingOpportunities: dummyResult.recommendation,
      recommendations: dummyResult.alternativePlans.map(p => ({
        planName: p.name,
        carrier: p.name.split(' ')[0],
        monthlyPremium: p.premium,
        deductible: 1000,
        estimatedAnnualOOP: 5000,
        reasoning: p.reason,
        savingsVsCurrent: dummyResult.currentPremium - p.premium,
        url: p.url
      }))
    };
  } else {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Perform healthcare exchange analysis for profile: ${JSON.stringify(survey)}. Identification Data: ${selectedCard}`,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text);
  }
};

export const optimizeInsurance = async (survey: PersonalSurvey, claimsData?: string, isImage: boolean = false): Promise<OptimizationResult> => {
  if (isSimulationMode) {
    await sleep(2000);
    if (claimsData) {
      return await analyzeInsuranceLogic(claimsData, survey);
    }
    return {
      spendingPatterns: "Frequent specialist visits and recurring pharmacy spend identified in profile analysis.",
      savingOpportunities: "Switching to an in-network lab provider could save $450 annually.",
      recommendations: [
        { planName: "Electric Blue Saver", carrier: "CyberHealth", monthlyPremium: 280, deductible: 2000, estimatedAnnualOOP: 4500, reasoning: "Optimized for moderate pharmacy needs.", savingsVsCurrent: 1800, url: "https://www.google.com/search?q=CyberHealth+Electric+Blue+Saver+Plan" },
        { planName: "Neon Gold PPO", carrier: "Vitality", monthlyPremium: 410, deductible: 250, estimatedAnnualOOP: 3000, reasoning: "Superior coverage for your chronic profile.", savingsVsCurrent: 800, url: "https://www.google.com/search?q=Vitality+Neon+Gold+PPO+Plan" }
      ]
    };
  }
  
  await enforceRateLimit();
  return await analyzeInsuranceLogic(claimsData || "unknown", survey);
};

export const analyzeTaxDeductibles = async (base64: string, isSelfEmployed: boolean, survey: PersonalSurvey): Promise<TaxDeductibleResult> => {
  if (isSimulationMode) {
    await sleep(1500);
    return { yearlyPremiumTotal: 4800, deductiblePortion: isSelfEmployed ? 4800 : 0, reasoning: "Analysis complete.", irsRuleLink: "https://www.irs.gov/publications/p535" };
  }
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Analyze this clinical expenditure document for SEHID tax deductibility.",
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text);
};

export const parsePersonalExpenseImage = async (base64: string): Promise<PersonalExpense[]> => {
  if (isSimulationMode) {
    await sleep(1500);
    return []; // Use specific mock data in the component if needed, or define here
  }
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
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
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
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
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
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
    return MOCK_RECEIPT_ANALYSIS;
  }
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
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
    return MOCK_INSURANCE_DOC;
  }
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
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
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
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
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Parse this timesheet CSV into structured clinical labor data.",
    config: { responseMimeType: "application/json" }
  });
  return ensureArray<LaborMetrics>(JSON.parse(response.text));
};

export const getBillingInsight = async (result: BillingResult, plan: string, deductibleMet: boolean) => {
  if (isSimulationMode) {
    return MOCK_BILLING_INSIGHT;
  }
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Provide a clinical billing insight based on these claim results."
  });
  return response.text;
};

export const parsePersonalExpenseCSV = async (csvText: string): Promise<PersonalExpense[]> => {
  if (isSimulationMode) return [];
  await enforceRateLimit();
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Convert this CSV of medical expenses into structured JSON.",
    config: { responseMimeType: "application/json" }
  });
  return ensureArray<PersonalExpense>(JSON.parse(response.text));
};
