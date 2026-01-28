import { FinancialData, BalanceSheetItem, ARAgingItem } from "../types";
import { GoogleGenAI } from "@google/genai";
import { getSimulationMode } from "./gemini";
import { SIMULATED_VARIANCE_DATA, MOCK_BALANCE_SHEET } from "../data/mockData";

export type ReportType = 'PL' | 'BALANCE_SHEET' | 'AR_AGING';

export interface QuickBooksSyncResult {
  reportType: ReportType;
  financials?: FinancialData[];
  balanceSheet?: BalanceSheetItem[];
  arAging?: ARAgingItem[];
  summary: string;
}

const ensureArray = <T>(input: any): T[] => {
  if (Array.isArray(input)) return input;
  if (input && typeof input === 'object') {
    const possibleArray = Object.values(input).find(val => Array.isArray(val));
    if (possibleArray) return possibleArray as T[];
  }
  return [];
};

export const processQuickBooksCSV = async (csvText: string): Promise<QuickBooksSyncResult> => {
  if (getSimulationMode()) {
    const isLikelyBalanceSheet = csvText.toLowerCase().includes('balance sheet') || csvText.toLowerCase().includes('assets');
    
    if (isLikelyBalanceSheet) {
      return {
        reportType: 'BALANCE_SHEET',
        balanceSheet: MOCK_BALANCE_SHEET,
        summary: "Clinical Balance Sheet sync complete. Total Assets verified."
      };
    }

    return {
      reportType: 'PL',
      financials: SIMULATED_VARIANCE_DATA,
      summary: "P&L synchronization complete. AI analysis identifying margin drift."
    };
  }

  // Corrected initialization to follow guidelines: new GoogleGenAI({apiKey: process.env.API_KEY})
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Classify and extract this medical practice QuickBooks CSV data: ${csvText.substring(0, 2000)}. 
    Determine if the report is a PL (Profit & Loss), BALANCE_SHEET, or AR_AGING. 
    Return a JSON object with: 
    - reportType: "PL" | "BALANCE_SHEET" | "AR_AGING"
    - data: An array of objects matching the specific structure.
    - summary: A 2-sentence health diagnostic.
    JSON only.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const parsed = JSON.parse(response.text);
    const dataArr = ensureArray(parsed.data);

    return {
      reportType: parsed.reportType,
      financials: parsed.reportType === 'PL' ? dataArr as FinancialData[] : undefined,
      balanceSheet: parsed.reportType === 'BALANCE_SHEET' ? dataArr as BalanceSheetItem[] : undefined,
      arAging: parsed.reportType === 'AR_AGING' ? dataArr as ARAgingItem[] : undefined,
      summary: parsed.summary || "Report sync complete."
    };
  } catch (err) {
    console.error("QB AI Parsing Error", err);
    throw new Error("Failed to interpret QuickBooks CSV data.");
  }
};