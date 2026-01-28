
import { FinancialData, BalanceSheetItem, ARAgingItem } from "../types";
import { GoogleGenAI } from "@google/genai";
import { getSimulationMode } from "./gemini";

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
        balanceSheet: [
          { category: "Checking (Bank)", type: "Asset", amount: 1201.00 },
          { category: "Savings (Bank)", type: "Asset", amount: 800.00 },
          { category: "Accounts Receivable", type: "Asset", amount: 5281.52 },
          { category: "Inventory Asset", type: "Asset", amount: 596.25 },
          { category: "Undeposited Funds", type: "Asset", amount: 2062.52 },
          { category: "Truck (Fixed Asset)", type: "Asset", amount: 13495.00 },
          { category: "Accounts Payable", type: "Liability", amount: 1602.67 },
          { category: "Mastercard", type: "Liability", amount: 157.72 },
          { category: "Board of Equalization", type: "Liability", amount: 370.94 },
          { category: "Short-term Loan", type: "Liability", amount: 4000.00 },
          { category: "Notes Payable (L-T)", type: "Liability", amount: 25000.00 },
          { category: "Retained Earnings", type: "Equity", amount: 1801.31 },
          { category: "Net Income", type: "Equity", amount: -158.85 }
        ],
        summary: "Clinical Balance Sheet sync complete. Total Assets: $23,436.29. Total Liabilities: $31,131.33. Equity Deficit identified."
      };
    }

    return {
      reportType: 'PL',
      financials: [
        { category: "Patient Co-pays (Rev)", actual: 4500, budget: 4000 },
        { category: "Insurance Reimbursements (Rev)", actual: 12000, budget: 15000 },
        { category: "Facility Rent", actual: 8000, budget: 8000 },
        { category: "Staff Wages", actual: 45000, budget: 45000 },
        { category: "Medical Supplies", actual: 1850, budget: 2000 },
        { category: "EHR Subscription", actual: 1500, budget: 1500 },
        { category: "Utilities", actual: 1200, budget: 1100 },
        { category: "Malpractice Insurance", actual: 2500, budget: 2500 },
        { category: "Lab Services", actual: 3200, budget: 3000 }
      ],
      summary: "I have uploaded our current clinic P&L and analyzed the new receipt. The new total for Medical Supplies is $1,850.00. You have exactly $150.00 left in your budget before hitting the $2,000.00 cap."
    };
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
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
