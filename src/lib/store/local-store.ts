import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DEFAULT_CATEGORIES, DEFAULT_TAGS } from '@/lib/domain/defaults';
import {
  buildPaymentTransactionDraft,
  calculateInstallmentPlan,
  type InstallmentPlanInput,
} from '@/lib/domain/installments';
import type {
  Account,
  Category,
  FinzAppState,
  Goal,
  GoalContribution,
  Installment,
  InstallmentPlan,
  Tag,
  Transaction,
} from '@/lib/domain/types';

function getStorePath(userId: string): string {
  const customDir = process.env.FINZAPP_LOCAL_STORE_DIR;
  const dir = customDir && customDir.length > 0 ? customDir : path.join(os.tmpdir(), 'finzapp-store');
  fs.mkdirSync(dir, { recursive: true });
  const safeId = userId.replace(/[^a-zA-Z0-9_-]/g, '_');
  return path.join(dir, `${safeId}.json`);
}

function createInitialState(userId: string): FinzAppState {
  const now = new Date().toISOString();
  const categories: Category[] = DEFAULT_CATEGORIES.map((tpl) => ({
    id: crypto.randomUUID(),
    userId,
    name: tpl.name,
    kind: tpl.kind,
    color: tpl.color,
    icon: tpl.icon,
    isDefault: true,
    createdAt: now,
  }));

  const tags: Tag[] = DEFAULT_TAGS.map((tpl) => ({
    id: crypto.randomUUID(),
    userId,
    name: tpl.name,
    color: tpl.color,
    createdAt: now,
  }));

  return {
    accounts: [],
    categories,
    tags,
    transactions: [],
    installmentPlans: [],
    installments: [],
    goals: [],
    goalContributions: [],
  };
}

function readState(userId: string): FinzAppState {
  const filePath = getStorePath(userId);
  if (!fs.existsSync(filePath)) {
    const initial = createInitialState(userId);
    fs.writeFileSync(filePath, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }

  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as FinzAppState;
  } catch {
    const initial = createInitialState(userId);
    fs.writeFileSync(filePath, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

function writeState(userId: string, state: FinzAppState): void {
  const filePath = getStorePath(userId);
  fs.writeFileSync(filePath, JSON.stringify(state, null, 2), 'utf8');
}

export const localStore = {
  async getState(userId: string): Promise<FinzAppState> {
    return readState(userId);
  },

  async resetForTests(userId: string): Promise<FinzAppState> {
    const initial = createInitialState(userId);
    writeState(userId, initial);
    return initial;
  },

  async createAccount(
    userId: string,
    input: { name: string; type: Account['type']; initialBalance: number; archived?: boolean },
  ): Promise<Account> {
    const state = readState(userId);
    const acc: Account = {
      id: crypto.randomUUID(),
      userId,
      name: input.name,
      type: input.type,
      initialBalance: input.initialBalance,
      archived: Boolean(input.archived),
      createdAt: new Date().toISOString(),
    };
    state.accounts.push(acc);
    writeState(userId, state);
    return acc;
  },

  async updateAccount(
    userId: string,
    id: string,
    patch: Partial<{ name: string; type: Account['type']; initialBalance: number; archived: boolean }>,
  ): Promise<Account | null> {
    const state = readState(userId);
    const idx = state.accounts.findIndex((a) => a.id === id && a.userId === userId);
    if (idx === -1) return null;
    state.accounts[idx] = { ...state.accounts[idx], ...patch };
    writeState(userId, state);
    return state.accounts[idx];
  },

  async deleteAccount(userId: string, id: string): Promise<{ ok: boolean; reason?: string }> {
    const state = readState(userId);
    const hasTx = state.transactions.some(
      (t) => t.accountId === id || t.transferAccountId === id,
    );
    const hasPlan = state.installmentPlans.some((p) => p.accountId === id);
    if (hasTx || hasPlan) {
      return { ok: false, reason: 'La cuenta tiene movimientos o cuotas asociados; podés archivarla.' };
    }
    const before = state.accounts.length;
    state.accounts = state.accounts.filter((a) => a.id !== id);
    if (state.accounts.length === before) return { ok: false, reason: 'Cuenta no encontrada.' };
    writeState(userId, state);
    return { ok: true };
  },

  async createCategory(
    userId: string,
    input: { name: string; kind: Category['kind']; color: string; icon: string },
  ): Promise<Category> {
    const state = readState(userId);
    const cat: Category = {
      id: crypto.randomUUID(),
      userId,
      name: input.name,
      kind: input.kind,
      color: input.color,
      icon: input.icon,
      isDefault: false,
      createdAt: new Date().toISOString(),
    };
    state.categories.push(cat);
    writeState(userId, state);
    return cat;
  },

  async updateCategory(
    userId: string,
    id: string,
    patch: Partial<{ name: string; kind: Category['kind']; color: string; icon: string }>,
  ): Promise<Category | null> {
    const state = readState(userId);
    const idx = state.categories.findIndex((c) => c.id === id && c.userId === userId);
    if (idx === -1) return null;
    state.categories[idx] = { ...state.categories[idx], ...patch };
    writeState(userId, state);
    return state.categories[idx];
  },

  async deleteCategory(userId: string, id: string): Promise<boolean> {
    const state = readState(userId);
    const before = state.categories.length;
    state.categories = state.categories.filter((c) => c.id !== id);
    if (state.categories.length === before) return false;
    state.transactions = state.transactions.map((t) =>
      t.categoryId === id ? { ...t, categoryId: null } : t,
    );
    writeState(userId, state);
    return true;
  },

  async createTag(
    userId: string,
    input: { name: string; color: string },
  ): Promise<Tag> {
    const state = readState(userId);
    const existing = state.tags.find((t) => t.name === input.name);
    if (existing) return existing;
    const tag: Tag = {
      id: crypto.randomUUID(),
      userId,
      name: input.name,
      color: input.color,
      createdAt: new Date().toISOString(),
    };
    state.tags.push(tag);
    writeState(userId, state);
    return tag;
  },

  async deleteTag(userId: string, id: string): Promise<boolean> {
    const state = readState(userId);
    const before = state.tags.length;
    state.tags = state.tags.filter((t) => t.id !== id);
    if (state.tags.length === before) return false;
    state.transactions = state.transactions.map((t) => ({
      ...t,
      tagIds: t.tagIds.filter((tid) => tid !== id),
    }));
    writeState(userId, state);
    return true;
  },

  async createTransaction(
    userId: string,
    input: Omit<Transaction, 'id' | 'userId' | 'createdAt'>,
  ): Promise<Transaction> {
    const state = readState(userId);
    const tx: Transaction = {
      ...input,
      id: crypto.randomUUID(),
      userId,
      createdAt: new Date().toISOString(),
    };
    state.transactions.push(tx);
    writeState(userId, state);
    return tx;
  },

  async updateTransaction(
    userId: string,
    id: string,
    patch: Partial<Omit<Transaction, 'id' | 'userId' | 'createdAt'>>,
  ): Promise<Transaction | null> {
    const state = readState(userId);
    const idx = state.transactions.findIndex((t) => t.id === id && t.userId === userId);
    if (idx === -1) return null;
    state.transactions[idx] = { ...state.transactions[idx], ...patch };
    writeState(userId, state);
    return state.transactions[idx];
  },

  async deleteTransaction(userId: string, id: string): Promise<boolean> {
    const state = readState(userId);
    const before = state.transactions.length;
    state.transactions = state.transactions.filter((t) => t.id !== id);
    if (state.transactions.length === before) return false;
    state.installments = state.installments.map((inst) =>
      inst.paidTransactionId === id
        ? { ...inst, status: 'pending', paidTransactionId: null }
        : inst,
    );
    writeState(userId, state);
    return true;
  },

  async createInstallmentPlan(
    userId: string,
    input: InstallmentPlanInput,
  ): Promise<{ plan: InstallmentPlan; installments: Installment[] }> {
    const state = readState(userId);
    const calc = calculateInstallmentPlan(input);
    const now = new Date().toISOString();
    const planId = crypto.randomUUID();

    const plan: InstallmentPlan = {
      id: planId,
      userId,
      accountId: input.accountId,
      categoryId: input.categoryId ?? null,
      description: input.description,
      purchaseDate: input.purchaseDate,
      totalAmount: calc.totalAmount,
      financedAmount: calc.financedAmount,
      installmentsCount: input.installmentsCount,
      firstDueDate: input.firstDueDate,
      mode: input.mode,
      createdAt: now,
    };

    const newInstallments: Installment[] = calc.schedule.map((item) => ({
      id: crypto.randomUUID(),
      planId,
      userId,
      number: item.number,
      dueDate: item.dueDate,
      amount: item.amount,
      status: 'pending',
      paidTransactionId: null,
      createdAt: now,
    }));

    state.installmentPlans.push(plan);
    state.installments.push(...newInstallments);
    writeState(userId, state);
    return { plan, installments: newInstallments };
  },

  async deleteInstallmentPlan(userId: string, planId: string): Promise<boolean> {
    const state = readState(userId);
    const before = state.installmentPlans.length;
    state.installmentPlans = state.installmentPlans.filter((p) => p.id !== planId);
    if (state.installmentPlans.length === before) return false;
    state.installments = state.installments.filter((i) => i.planId !== planId);
    writeState(userId, state);
    return true;
  },

  async payInstallment(
    userId: string,
    installmentId: string,
    paymentDate: string,
  ): Promise<{ installment: Installment; transaction: Transaction } | null> {
    const state = readState(userId);
    const instIdx = state.installments.findIndex(
      (i) => i.id === installmentId && i.userId === userId,
    );
    if (instIdx === -1) return null;
    const inst = state.installments[instIdx];
    if (inst.status === 'paid' && inst.paidTransactionId) {
      const existingTx = state.transactions.find((t) => t.id === inst.paidTransactionId);
      if (existingTx) return { installment: inst, transaction: existingTx };
    }

    const plan = state.installmentPlans.find((p) => p.id === inst.planId);
    if (!plan) return null;

    const draft = buildPaymentTransactionDraft(plan, inst, paymentDate);
    const tx: Transaction = {
      ...draft,
      id: crypto.randomUUID(),
      userId,
      createdAt: new Date().toISOString(),
    };
    state.transactions.push(tx);

    const updatedInst: Installment = {
      ...inst,
      status: 'paid',
      paidTransactionId: tx.id,
    };
    state.installments[instIdx] = updatedInst;
    writeState(userId, state);
    return { installment: updatedInst, transaction: tx };
  },

  async createGoal(
    userId: string,
    input: { name: string; targetAmount: number; targetDate: string; color: string; icon: string },
  ): Promise<Goal> {
    const state = readState(userId);
    const goal: Goal = {
      id: crypto.randomUUID(),
      userId,
      name: input.name,
      targetAmount: input.targetAmount,
      targetDate: input.targetDate,
      color: input.color,
      icon: input.icon,
      createdAt: new Date().toISOString(),
    };
    state.goals.push(goal);
    writeState(userId, state);
    return goal;
  },

  async deleteGoal(userId: string, goalId: string): Promise<boolean> {
    const state = readState(userId);
    const before = state.goals.length;
    state.goals = state.goals.filter((g) => g.id !== goalId);
    if (state.goals.length === before) return false;
    state.goalContributions = state.goalContributions.filter((c) => c.goalId !== goalId);
    writeState(userId, state);
    return true;
  },

  async addGoalContribution(
    userId: string,
    input: { goalId: string; accountId: string | null; amount: number; date: string; note: string },
  ): Promise<GoalContribution | null> {
    const state = readState(userId);
    const exists = state.goals.some((g) => g.id === input.goalId && g.userId === userId);
    if (!exists) return null;

    const contrib: GoalContribution = {
      id: crypto.randomUUID(),
      goalId: input.goalId,
      userId,
      accountId: input.accountId,
      amount: input.amount,
      date: input.date,
      note: input.note,
      createdAt: new Date().toISOString(),
    };
    state.goalContributions.push(contrib);
    writeState(userId, state);
    return contrib;
  },
};
