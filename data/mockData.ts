
import { 
  FinancialData, 
  LaborMetrics, 
  BalanceSheetItem, 
  InsuranceAnalysis,
  PlanDetails
} from "../types";

export const SIMULATED_VARIANCE_DATA: FinancialData[] = [
  { category: "Sterile Syringes", actual: 450.00, budget: 430.00 },
  { category: "Needles (Clinical)", actual: 511.00, budget: 490.00 },
  { category: "Alcohol Prep Pads", actual: 294.00, budget: 280.00 },
  { category: "Cotton Rolls", actual: 262.00, budget: 250.00 },
  { category: "Medical Tape", actual: 189.90, budget: 180.00 },
  { category: "Blood Pressure Cuff", actual: 249.90, budget: 240.00 },
  { category: "Pulse Oximeter", actual: 204.00, budget: 200.00 },
  { category: "Tongue Depressors", actual: 87.50, budget: 80.00 },
  { category: "Specimen Collections", actual: 520.20, budget: 510.00 },
  { category: "Clinical Tax (FICA/VAT)", actual: 189.20, budget: 180.00 },
  { category: "Clinical Shipping", actual: 89.62, budget: 80.00 }
];

// Note: Total Actual is exactly $3,047.32. Total Budget is exactly $2,950.00.

export const SIMULATED_LABOR_DATA: LaborMetrics[] = [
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

export const MOCK_BALANCE_SHEET: BalanceSheetItem[] = [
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
];

export const MOCK_RECEIPT_ANALYSIS = [
  {
    amount: 127.50,
    category: "Office Supplies",
    isDeductible: true,
    image: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&q=60&w=400",
    reasoning: "PulsePoint AI Analysis: This expenditure for paper and basic clinical stationery is fully deductible as an ordinary and necessary business expense for your medical practice operations.",
    irsReference: "IRS PUB 535",
    irsLink: "https://www.irs.gov/publications/p535#en_US_2022_publink1000208611",
    groundingSources: [{ title: "IRS Pub 535 - Business Expenses (Supplies)", uri: "https://www.irs.gov/publications/p535#en_US_2022_publink1000208611" }]
  },
  {
    amount: 250.00,
    category: "Office Printer",
    isDeductible: true,
    image: "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&q=60&w=400", 
    reasoning: "PulsePoint AI Analysis: Assets such as printers used for medical documentation are eligible for full deduction under Section 179 expensing, providing immediate fiscal relief for the clinic.",
    irsReference: "IRS PUB 946",
    irsLink: "https://www.irs.gov/publications/p946#en_US_2023_publink1000107386",
    groundingSources: [{ title: "IRS Pub 946 - Depreciating Property", uri: "https://www.irs.gov/publications/p946#en_US_2023_publink1000107386" }]
  },
  {
    amount: 89.99,
    category: "Office Employee Lunch",
    isDeductible: false,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=60&w=400", 
    reasoning: "PulsePoint AI Analysis: Routine employee lunches without a clinical or business meeting purpose are classified as personal fringe benefits and are generally non-deductible for the practice.",
    irsReference: "IRS PUB 463",
    irsLink: "https://www.irs.gov/publications/p463#en_US_2023_publink100033748",
    groundingSources: [{ title: "IRS Pub 463 - Travel & Meals (Employee Benefits)", uri: "https://www.irs.gov/publications/p463#en_US_2023_publink100033748" }]
  },
  {
    amount: 156.75,
    category: "Client Meeting Lunch",
    isDeductible: false,
    image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=60&w=400",
    reasoning: "PulsePoint AI Analysis: While business meals can be deductible, this specific expenditure lacks documented clinical or strategic purpose and is categorized as non-deductible entertainment/personal expense.",
    irsReference: "IRS PUB 463",
    irsLink: "https://www.irs.gov/publications/p463",
    groundingSources: [{ title: "IRS Pub 463 - Entertainment & Meals", uri: "https://www.irs.gov/publications/p463" }]
  },
  {
    amount: 45.00,
    category: "Medical Prescriptions",
    isDeductible: true,
    image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=60&w=400",
    reasoning: "PulsePoint AI Analysis: Direct patient medication costs (Orange Bottle Protocol) incurred by the practice for emergency clinical administration are fully deductible as medical supply expenses.",
    irsReference: "IRS PUB 535",
    irsLink: "https://www.irs.gov/publications/p535",
    groundingSources: [{ title: "IRS Pub 535 - Medical Supplies", uri: "https://www.irs.gov/publications/p535" }]
  },
  {
    amount: 425.00,
    category: "Custom Luxury Pens",
    isDeductible: false,
    image: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&q=60&w=400",
    reasoning: "PulsePoint AI Analysis: High-value luxury items that exceed standard operational necessity are classified as lavish/extravagant and are non-deductible for medical business tax reporting.",
    irsReference: "IRS PUB 535",
    irsLink: "https://www.irs.gov/publications/p535",
    groundingSources: [{ title: "IRS Pub 535 - Lavish or Extravagant Expenses", uri: "https://www.irs.gov/publications/p535" }]
  }
];

export const MOCK_INSURANCE_DOC: PlanDetails = {
  carrier: "UnitedHealthcare",
  memberName: "Member Profile",
  memberId: "UHC987654321",
  groupNumber: "556789",
  dob: "07/22/1985",
  providerName: "Mountain View Family Medicine",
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

export const MOCK_BILLING_INSIGHT = "The negotiated rate of $355 offers significant practice savings compared to the $450 gross charge. David R. Martinez has a low $50 deductible which has been fully applied here. Insurance coverage is substantial at $260, leaving a manageable $95 patient responsibility.";

export const insuranceData: InsuranceAnalysis[] = [
  {
    cardId: 'uhc-gold',
    memberName: 'JENNIFER L CHEN',
    planName: 'UnitedHealthcare Gold Standard',
    currentPremium: 550,
    deductibleValue: 1400,
    deductible: '$1,400 Individual',
    pcpCopayValue: 25,
    specCopayValue: 45,
    oopMax: 5000,
    copays: '$25 PCP / $45 Specialist',
    typicalUsage: '2-3 doctor visits/year, 1 prescription/month, generally healthy',
    analysisType: 'overpaying',
    savings: 2880,
    recommendation: 'Based on your low healthcare usage patterns, you are overpaying by approximately $240/month. A Bronze or Silver plan would better match your needs.',
    alternativePlans: [
      {
        name: 'Oscar Bronze Classic',
        premium: 295,
        reason: 'Significant reduction in monthly fixed costs.',
        risk: 'High deductible ($8,700) means a single major event could be costly.',
        costBenefit: 'Saves $3,060/year in premiums. Best for those with minimal recurring medical needs.',
        url: 'https://www.hioscar.com/',
        deductible: 8700,
        oopMax: 9100,
        pcpCopay: 50,
        specCopay: 100
      },
      {
        name: 'Cigna Connect Silver 3500',
        premium: 385,
        reason: 'Balanced mid-tier coverage with lower premiums.',
        risk: 'Narrower provider network compared to UHC Gold.',
        costBenefit: 'Saves $1,980/year. Includes $0 virtual care which matches your usage.',
        url: 'https://www.hioscar.com/',
        deductible: 3500,
        oopMax: 7000,
        pcpCopay: 35,
        specCopay: 75
      },
      {
        name: 'Kaiser Permanente Bronze 60',
        premium: 310,
        reason: 'Lowest cost for integrated care models.',
        risk: 'Must use Kaiser facilities; no out-of-network coverage.',
        costBenefit: 'Saves $2,880/year. Streamlined billing reduces administrative stress.',
        url: 'https://www.kp.org/',
        deductible: 7000,
        oopMax: 9100,
        pcpCopay: 60,
        specCopay: 120
      }
    ]
  },
  {
    cardId: 'bcbs-platinum',
    memberName: 'MARCUS R JOHNSON',
    planName: 'Blue Cross Blue Shield Platinum (Family)',
    currentPremium: 1200,
    deductibleValue: 450,
    deductible: '$450 Individual / $900 Family',
    pcpCopayValue: 15,
    specCopayValue: 40,
    oopMax: 3000,
    copays: '$15 PCP / $40 Specialist',
    typicalUsage: 'Family of 4: 15+ doctor visits/year, multiple prescriptions, kids\' checkups, chronic condition management',
    analysisType: 'well-suited',
    savings: 0,
    recommendation: 'Your plan is WELL-SUITED for your family\'s needs. With high utilization across 4 family members, this Platinum plan\'s low deductible and copays will save you money compared to lower-tier plans.',
    alternativePlans: [
      {
        name: 'Ambetter Gold 80',
        premium: 980,
        reason: 'Potential savings if the specific chronic care doctors are in-network.',
        risk: 'Higher coinsurance (20%) after deductible could hurt during a surgery year.',
        costBenefit: 'Saves $2,640/year but increases financial volatility.',
        url: 'https://www.ambetterhealth.com/',
        deductible: 1000,
        oopMax: 4000,
        pcpCopay: 20,
        specCopay: 45
      },
      {
        name: 'Blue Cross Gold Advantage',
        premium: 1050,
        reason: 'Lower premium while staying in the same BCBS network.',
        risk: 'Deductible triples to $1,500; likely to be hit by your family.',
        costBenefit: 'Saves $1,800 in premiums, but likely spent back in higher copays.',
        url: 'https://www.bcbs.com/',
        deductible: 1500,
        oopMax: 6000,
        pcpCopay: 25,
        specCopay: 50
      },
      {
        name: 'Molina Silver 70',
        premium: 850,
        reason: 'Budget-focused family coverage.',
        risk: 'Very high out-of-pocket max ($17,000) for families.',
        costBenefit: 'High risk of debt if a medical emergency occurs. Not recommended.',
        url: 'https://www.molinahealthcare.com/',
        deductible: 5500,
        oopMax: 8500,
        pcpCopay: 40,
        specCopay: 80
      }
    ]
  },
  {
    cardId: 'aetna-silver',
    memberName: 'SARAH M WILLIAMS',
    planName: 'Aetna Silver HMO',
    currentPremium: 420,
    deductibleValue: 5000,
    deductible: '$5,000 Individual',
    pcpCopayValue: 35,
    specCopayValue: 65,
    oopMax: 8000,
    copays: '$35 PCP / $65 Specialist',
    typicalUsage: '4-5 doctor visits/year, 2 prescriptions/month, some ongoing care',
    analysisType: 'moderate',
    savings: 960,
    recommendation: 'MODERATE OPTIMIZATION OPPORTUNITY. Your usage is in the "gap zone" - too high for Bronze, but Silver\'s high deductible is costing you. Consider upgrading to Gold for better coverage.',
    alternativePlans: [
      {
        name: 'Aetna Gold PPO',
        premium: 510,
        reason: 'Lower deductible improves access to specialty care.',
        risk: 'Higher monthly commitment regardless of usage.',
        costBenefit: 'Pay $1,080 more/year, but save $3,000+ in deductible exposure.',
        url: 'https://www.aetna.com/',
        deductible: 1500,
        oopMax: 4500,
        pcpCopay: 20,
        specCopay: 40
      },
      {
        name: 'Blue Shield Silver 70 PPO',
        premium: 440,
        reason: 'Better PPO network access than current HMO.',
        risk: 'Slightly higher premium ($240/year total increase).',
        costBenefit: 'Provides flexibility to choose better specialists for your care.',
        url: 'https://www.blueshieldca.com/',
        deductible: 2500,
        oopMax: 6500,
        pcpCopay: 35,
        specCopay: 70
      },
      {
        name: 'Cigna Bronze 6500',
        premium: 330,
        reason: 'Cheapest option if care remains predictable.',
        risk: 'Very risky if "ongoing care" requires frequent imaging/labs.',
        costBenefit: 'Saves $1,080/year. Only recommended if labs are stable.',
        url: 'https://www.cigna.com/',
        deductible: 6500,
        oopMax: 9100,
        pcpCopay: 50,
        specCopay: 100
      }
    ]
  }
];
