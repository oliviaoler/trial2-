import React from 'react';
import { 
  LayoutDashboard, 
  BarChart3, 
  Users, 
  Receipt, 
  ShieldCheck, 
  CreditCard, 
  Sparkles, 
  Aperture, 
  WalletCards,
  BookOpen
} from 'lucide-react';

export const COLORS = {
  hotPink: '#ff007f',      
  electricBlue: '#00f2ff', 
  neonYellow: '#ffff00',   
  bg: '#020617',      
  card: '#0f172a',    
  text: '#f8fafc',    
  slate: '#94a3b8'
};

export const PROVIDER_NAVIGATION = [
  { id: 'DASHBOARD', label: 'Clinical Overview', icon: <LayoutDashboard className="w-5 h-5" /> },
  { id: 'EXPENSES', label: 'Receipt Diagnostics', icon: <Receipt className="w-5 h-5" /> },
  { id: 'SUMMARY', label: 'Tax Audit', icon: <ShieldCheck className="w-5 h-5" /> },
  { id: 'VARIANCE', label: 'Variance Analysis', icon: <BarChart3 className="w-5 h-5" /> },
  { id: 'LABOR', label: 'Labor Efficiency', icon: <Users className="w-5 h-5" /> },
  { id: 'BILLING', label: 'Billing Specialist', icon: <CreditCard className="w-5 h-5" /> },
];

export const PERSONAL_NAVIGATION = [
  { id: 'PERSONAL_OPTIMIZER', label: 'Insurance Optimizer', icon: <Sparkles className="w-5 h-5" /> },
  { id: 'OTHER_PLANS', label: 'Other Insurance Plans', icon: <BookOpen className="w-5 h-5" /> },
  { id: 'PERSONAL_EXPENSES', label: 'Healthcare Expenses', icon: <WalletCards className="w-5 h-5" /> },
];