export type UserRole = 'PROVIDER' | 'PERSONAL';

export interface FinancialData {
  category: string;
  actual: number;
  budget: number;
}

export interface BalanceSheetItem {
  category: string;
  type: 'Asset' | 'Liability' | 'Equity';
  amount: number;
}

export interface ARAgingItem {
  bucket: string;
  amount: number;
  percentage: number;
}

export interface LaborMetrics {
  employeeName?: string;
  date: string;
  hoursWorked: number;
  overtimeHours: number;
  patientVolume: number;
  regularPay?: number;
  overtimePay?: number;
  totalPay?: number;
}

export interface ExpenseReceipt {
  id: string;
  image: string;
  fileName: string;
  analysis?: string;
  isDeductible?: boolean;
  amount?: number;
  category?: string;
  reasoning?: string;
  irsReference?: string;
  irsLink?: string;
  groundingSources?: { title: string; uri: string }[];
}

export interface PersonalExpense {
  id: string;
  date: string;
  provider: string;
  service: string;
  amount: number;
  insuranceCovered: number;
  patientPaid: number;
  category: 'Pharmacy' | 'Specialist' | 'Emergency' | 'Wellness' | 'Dental' | 'Other';
}

export interface HealthSignals {
  financialStress: boolean;
  operationalInstability: boolean;
  cashFlowFragility: boolean;
  details: string[];
}

export interface Procedure {
  name: string;
  charge: number;
  allowed: number;
  paid: number;
}

export interface PlanDetails {
  planType: string;
  carrier: string;
  memberId?: string;
  memberName?: string;
  groupNumber?: string;
  dob?: string;
  providerName?: string;
  taxId?: string;
  npi?: string;
  deductible: number;
  coinsurance: number;
  copay: number;
  oopMax: number;
  negotiatedRateEstimate?: number;
  grossChargeEstimate?: number;
  procedures?: Procedure[];
}

export interface BillingResult {
  grossCharge: number;
  negotiatedRate: number;
  insuranceCoverage: number;
  patientResponsibility: number;
  breakdown: {
    deductible: number;
    coinsurance: number;
    copay: number;
  };
  oopMaxReached: boolean;
  procedures?: Procedure[];
}

export interface PersonalSurvey {
  age: string;
  familySize: string;
  chronicConditions: string;
  selectedConditions: string[];
  typicalUsage: 'Low' | 'Medium' | 'High';
  currentPremium: number;
  currentDeductible: number;
  isSelfEmployed?: boolean;
  pcpVisits: number;
  specialistVisits: number;
  prescriptions: number;
  erVisits: number;
  monthlyPremiumInput: number;
  selectedPlanId?: string;
  isAnalyzed?: boolean;
}

export interface InsuranceRecommendation {
  planName: string;
  carrier: string;
  monthlyPremium: number;
  deductible: number;
  estimatedAnnualOOP: number;
  reasoning: string;
  savingsVsCurrent: number;
  url?: string;
  estimatedTotalAnnualCost?: number;
}

export interface InsuranceAlternative {
  name: string;
  premium: number;
  reason: string;
  risk: string;
  costBenefit: string;
  url: string;
  deductible: number;
  oopMax: number;
  pcpCopay: number;
  specCopay: number;
}

export interface InsuranceAnalysis {
  cardId: string;
  memberName: string;
  planName: string;
  currentPremium: number;
  deductibleValue: number;
  deductible: string;
  copays: string;
  typicalUsage: string;
  analysisType: 'overpaying' | 'well-suited' | 'moderate';
  savings: number;
  recommendation: string;
  alternativePlans: InsuranceAlternative[];
  pcpCopayValue: number;
  specCopayValue: number;
  oopMax: number;
}

export interface TaxDeductibleResult {
  yearlyPremiumTotal: number;
  deductiblePortion: number;
  reasoning: string;
  irsRuleLink: string;
}

export type ViewType = 
  | 'DASHBOARD' 
  | 'VARIANCE' 
  | 'LABOR' 
  | 'EXPENSES' 
  | 'SUMMARY' 
  | 'BILLING' 
  | 'PERSONAL_OPTIMIZER' 
  | 'PERSONAL_EXPENSES'
  | 'TAX_DEDUCTIBLES'
  | 'OTHER_PLANS';