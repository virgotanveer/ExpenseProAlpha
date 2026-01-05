export enum PaymentMethod {
  CASH = 'Cash',
  ONLINE = 'Online',
  CREDIT = 'Credit'
}

export enum Frequency {
  NONE = 'None',
  DAILY = 'Daily',
  WEEKLY = 'Weekly',
  MONTHLY = 'Monthly'
}

export enum ExpenseType {
  FIXED = 'Fixed',
  BUDGETED = 'Budgeted'
}

export interface Transaction {
  id: string;
  expenseId: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  notes?: string;
  receipt?: string; // base64
}

export interface Expense {
  id: string;
  name: string;
  baseAmount: number; // For Fixed: The full amount. For Budgeted: The target limit.
  openingBalance: number; 
  type: ExpenseType;
  category: string;
  frequency: Frequency;
  dueDate?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  createdAt: string;
  lastGeneratedDate?: string;
}

export interface Todo {
  id: string;
  text: string;
  estimatedPrice?: number;
  completed: boolean;
  createdAt: string;
}

export interface UserSettings {
  currencySymbol: string;
  currencyPosition: 'prefix' | 'suffix';
  theme: 'light' | 'dark';
  userName: string;
}

// Fix: Defined CategoryBudget interface to resolve the import error in BudgetManager.tsx
export interface CategoryBudget {
  category: string;
  limit: number;
}
