export type AccountType = 'cash' | 'bank' | 'wallet';
export type CategoryKind = 'expense' | 'income';
export type TransactionType = 'income' | 'expense' | 'transfer';
export type InstallmentMode = 'equal' | 'financed_plus_installment';
export type InstallmentStatus = 'pending' | 'paid';

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  initialBalance: number; // centavos enteros
  archived: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  userId: string;
  name: string;
  kind: CategoryKind;
  color: string;
  icon: string;
  isDefault: boolean;
  createdAt: string;
}

export interface Tag {
  id: string;
  userId: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  accountId: string;
  categoryId: string | null;
  type: TransactionType;
  amount: number; // centavos enteros > 0
  date: string; // YYYY-MM-DD
  note: string;
  transferAccountId: string | null;
  tagIds: string[];
  createdAt: string;
}

export interface InstallmentPlan {
  id: string;
  userId: string;
  accountId: string;
  categoryId: string | null;
  description: string;
  purchaseDate: string; // YYYY-MM-DD
  totalAmount: number; // centavos enteros
  financedAmount: number | null; // centavos enteros si mode === 'financed_plus_installment'
  installmentsCount: number;
  firstDueDate: string; // YYYY-MM-DD
  mode: InstallmentMode;
  createdAt: string;
}

export interface Installment {
  id: string;
  planId: string;
  userId: string;
  number: number;
  dueDate: string; // YYYY-MM-DD
  amount: number; // centavos enteros
  status: InstallmentStatus;
  paidTransactionId: string | null;
  createdAt: string;
}

export interface Goal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number; // centavos enteros
  targetDate: string; // YYYY-MM-DD
  color: string;
  icon: string;
  createdAt: string;
}

export interface GoalContribution {
  id: string;
  goalId: string;
  userId: string;
  accountId: string | null;
  amount: number; // centavos enteros
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: string;
}

export interface FinzAppState {
  accounts: Account[];
  categories: Category[];
  tags: Tag[];
  transactions: Transaction[];
  installmentPlans: InstallmentPlan[];
  installments: Installment[];
  goals: Goal[];
  goalContributions: GoalContribution[];
}
