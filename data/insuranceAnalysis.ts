
import { InsuranceAnalysis } from '../types';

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
        deductible: 8700,
        oopMax: 9100,
        pcpCopay: 50,
        specCopay: 100,
        reason: 'Significant reduction in monthly fixed costs.',
        risk: 'High deductible ($8,700) means a single major event could be costly.',
        costBenefit: 'Best for those with minimal recurring medical needs.',
        url: 'https://www.hioscar.com/'
      },
      {
        name: 'Cigna Connect Silver 3500',
        premium: 385,
        deductible: 3500,
        oopMax: 7000,
        pcpCopay: 35,
        specCopay: 75,
        reason: 'Balanced mid-tier coverage with lower premiums.',
        risk: 'Narrower provider network compared to UHC Gold.',
        costBenefit: 'Saves $1,980/year. Includes $0 virtual care.',
        url: 'https://www.cigna.com/'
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
    typicalUsage: 'Family of 4: 15+ doctor visits/year, multiple prescriptions, kids\' checkups',
    analysisType: 'well-suited',
    savings: 0,
    recommendation: 'Your plan is WELL-SUITED for your family\'s needs. With high utilization, this Platinum plan\'s low deductible saves you money.',
    alternativePlans: [
      {
        name: 'Blue Cross Gold Advantage',
        premium: 1050,
        deductible: 1500,
        oopMax: 6000,
        pcpCopay: 25,
        specCopay: 50,
        reason: 'Lower premium while staying in the same BCBS network.',
        risk: 'Deductible triples to $1,500.',
        costBenefit: 'Saves $1,800 in premiums, but likely spent back in higher copays.',
        url: 'https://www.bcbs.com/'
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
    typicalUsage: '4-5 doctor visits/year, some ongoing care',
    analysisType: 'moderate',
    savings: 960,
    recommendation: 'MODERATE OPTIMIZATION OPPORTUNITY. Silver\'s high deductible is costing you. Consider upgrading to Gold for better coverage.',
    alternativePlans: [
      {
        name: 'Aetna Gold PPO',
        premium: 510,
        deductible: 1500,
        oopMax: 4500,
        pcpCopay: 20,
        specCopay: 40,
        reason: 'Lower deductible improves access to specialty care.',
        risk: 'Higher monthly commitment regardless of usage.',
        costBenefit: 'Pay $1,080 more/year, but save $3,000+ in deductible exposure.',
        url: 'https://www.aetna.com/'
      }
    ]
  }
];
