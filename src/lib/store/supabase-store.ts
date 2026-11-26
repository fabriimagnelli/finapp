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
import { createSupabaseServerClient } from '@/lib/supabase/server';

interface DbAccount {
  id: string;
  user_id: string;
  name: string;
  type: Account['type'];
  initial_balance: number;
  archived: boolean;
  created_at: string;
}

interface DbCategory {
  id: string;
  user_id: string;
  name: string;
  kind: Category['kind'];
  color: string;
  icon: string;
  is_default: boolean;
  created_at: string;
}

interface DbTag {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
}

interface DbTransaction {
  id: string;
  user_id: string;
  account_id: string;
  category_id: string | null;
  type: Transaction['type'];
  amount: number;
  date: string;
  note: string;
  transfer_account_id: string | null;
  created_at: string;
}

interface DbInstallmentPlan {
  id: string;
  user_id: string;
  account_id: string;
  category_id: string | null;
  description: string;
  purchase_date: string;
  total_amount: number;
  financed_amount: number | null;
  installments_count: number;
  first_due_date: string;
  mode: InstallmentPlan['mode'];
  created_at: string;
}

interface DbInstallment {
  id: string;
  plan_id: string;
  user_id: string;
  number: number;
  due_date: string;
  amount: number;
  status: Installment['status'];
  paid_transaction_id: string | null;
  created_at: string;
}

interface DbGoal {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  target_date: string;
  color: string;
  icon: string;
  created_at: string;
}

interface DbGoalContribution {
  id: string;
  goal_id: string;
  user_id: string;
  account_id: string | null;
  amount: number;
  date: string;
  note: string;
  created_at: string;
}

const mapAccount = (r: DbAccount): Account => ({
  id: r.id,
  userId: r.user_id,
  name: r.name,
  type: r.type,
  initialBalance: Number(r.initial_balance),
  archived: r.archived,
  createdAt: r.created_at,
});

const mapCategory = (r: DbCategory): Category => ({
  id: r.id,
  userId: r.user_id,
  name: r.name,
  kind: r.kind,
  color: r.color,
  icon: r.icon,
  isDefault: r.is_default,
  createdAt: r.created_at,
});

const mapTag = (r: DbTag): Tag => ({
  id: r.id,
  userId: r.user_id,
  name: r.name,
  color: r.color,
  createdAt: r.created_at,
});

const mapPlan = (r: DbInstallmentPlan): InstallmentPlan => ({
  id: r.id,
  userId: r.user_id,
  accountId: r.account_id,
  categoryId: r.category_id,
  description: r.description,
  purchaseDate: r.purchase_date,
  totalAmount: Number(r.total_amount),
  financedAmount: r.financed_amount !== null ? Number(r.financed_amount) : null,
  installmentsCount: r.installments_count,
  firstDueDate: r.first_due_date,
  mode: r.mode,
  createdAt: r.created_at,
});

const mapInstallment = (r: DbInstallment): Installment => ({
  id: r.id,
  planId: r.plan_id,
  userId: r.user_id,
  number: r.number,
  dueDate: r.due_date,
  amount: Number(r.amount),
  status: r.status,
  paidTransactionId: r.paid_transaction_id,
  createdAt: r.created_at,
});

const mapGoal = (r: DbGoal): Goal => ({
  id: r.id,
  userId: r.user_id,
  name: r.name,
  targetAmount: Number(r.target_amount),
  targetDate: r.target_date,
  color: r.color,
  icon: r.icon,
  createdAt: r.created_at,
});

const mapContrib = (r: DbGoalContribution): GoalContribution => ({
  id: r.id,
  goalId: r.goal_id,
  userId: r.user_id,
  accountId: r.account_id,
  amount: Number(r.amount),
  date: r.date,
  note: r.note,
  createdAt: r.created_at,
});

export const supabaseStore = {
  async getState(userId: string): Promise<FinzAppState> {
    const sb = await createSupabaseServerClient();

    const [
      accountsRes,
      categoriesRes,
      tagsRes,
      txRes,
      txTagsRes,
      plansRes,
      instRes,
      goalsRes,
      contribRes,
    ] = await Promise.all([
      sb.from('accounts').select('*').order('created_at', { ascending: true }),
      sb.from('categories').select('*').order('created_at', { ascending: true }),
      sb.from('tags').select('*').order('name', { ascending: true }),
      sb.from('transactions').select('*').order('date', { ascending: false }),
      sb.from('transaction_tags').select('transaction_id, tag_id'),
      sb.from('installment_plans').select('*').order('created_at', { ascending: false }),
      sb.from('installments').select('*').order('due_date', { ascending: true }),
      sb.from('goals').select('*').order('target_date', { ascending: true }),
      sb.from('goal_contributions').select('*').order('date', { ascending: false }),
    ]);

    if (accountsRes.error) throw accountsRes.error;
    let categories = (categoriesRes.data ?? []) as DbCategory[];
    let tags = (tagsRes.data ?? []) as DbTag[];

    if (categories.length === 0) {
      const seededCats = await sb
        .from('categories')
        .insert(
          DEFAULT_CATEGORIES.map((c) => ({
            user_id: userId,
            name: c.name,
            kind: c.kind,
            color: c.color,
            icon: c.icon,
            is_default: true,
          })),
        )
        .select('*');
      if (!seededCats.error && seededCats.data) {
        categories = seededCats.data as DbCategory[];
      }
    }

    if (tags.length === 0) {
      const seededTags = await sb
        .from('tags')
        .insert(
          DEFAULT_TAGS.map((t) => ({
            user_id: userId,
            name: t.name,
            color: t.color,
          })),
        )
        .select('*');
      if (!seededTags.error && seededTags.data) {
        tags = seededTags.data as DbTag[];
      }
    }

    const txTagMap = new Map<string, string[]>();
    for (const row of (txTagsRes.data ?? []) as { transaction_id: string; tag_id: string }[]) {
      const list = txTagMap.get(row.transaction_id) ?? [];
      list.push(row.tag_id);
      txTagMap.set(row.transaction_id, list);
    }

    const transactions: Transaction[] = ((txRes.data ?? []) as DbTransaction[]).map((r) => ({
      id: r.id,
      userId: r.user_id,
      accountId: r.account_id,
      categoryId: r.category_id,
      type: r.type,
      amount: Number(r.amount),
      date: r.date,
      note: r.note,
      transferAccountId: r.transfer_account_id,
      tagIds: txTagMap.get(r.id) ?? [],
      createdAt: r.created_at,
    }));

    return {
      accounts: ((accountsRes.data ?? []) as DbAccount[]).map(mapAccount),
      categories: categories.map(mapCategory),
      tags: tags.map(mapTag),
      transactions,
      installmentPlans: ((plansRes.data ?? []) as DbInstallmentPlan[]).map(mapPlan),
      installments: ((instRes.data ?? []) as DbInstallment[]).map(mapInstallment),
      goals: ((goalsRes.data ?? []) as DbGoal[]).map(mapGoal),
      goalContributions: ((contribRes.data ?? []) as DbGoalContribution[]).map(mapContrib),
    };
  },

  async createAccount(
    userId: string,
    input: { name: string; type: Account['type']; initialBalance: number; archived?: boolean },
  ): Promise<Account> {
    const sb = await createSupabaseServerClient();
    const { data, error } = await sb
      .from('accounts')
      .insert({
        user_id: userId,
        name: input.name,
        type: input.type,
        initial_balance: input.initialBalance,
        archived: Boolean(input.archived),
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapAccount(data as DbAccount);
  },

  async updateAccount(
    userId: string,
    id: string,
    patch: Partial<{ name: string; type: Account['type']; initialBalance: number; archived: boolean }>,
  ): Promise<Account | null> {
    const sb = await createSupabaseServerClient();
    const payload: Record<string, unknown> = {};
    if (patch.name !== undefined) payload.name = patch.name;
    if (patch.type !== undefined) payload.type = patch.type;
    if (patch.initialBalance !== undefined) payload.initial_balance = patch.initialBalance;
    if (patch.archived !== undefined) payload.archived = patch.archived;

    const { data, error } = await sb
      .from('accounts')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data ? mapAccount(data as DbAccount) : null;
  },

  async deleteAccount(userId: string, id: string): Promise<{ ok: boolean; reason?: string }> {
    const sb = await createSupabaseServerClient();
    const { error } = await sb.from('accounts').delete().eq('id', id).eq('user_id', userId);
    if (error) {
      return { ok: false, reason: 'La cuenta tiene movimientos o cuotas asociados; podés archivarla.' };
    }
    return { ok: true };
  },

  async createCategory(
    userId: string,
    input: { name: string; kind: Category['kind']; color: string; icon: string },
  ): Promise<Category> {
    const sb = await createSupabaseServerClient();
    const { data, error } = await sb
      .from('categories')
      .insert({
        user_id: userId,
        name: input.name,
        kind: input.kind,
        color: input.color,
        icon: input.icon,
        is_default: false,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapCategory(data as DbCategory);
  },

  async updateCategory(
    userId: string,
    id: string,
    patch: Partial<{ name: string; kind: Category['kind']; color: string; icon: string }>,
  ): Promise<Category | null> {
    const sb = await createSupabaseServerClient();
    const { data, error } = await sb
      .from('categories')
      .update(patch)
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data ? mapCategory(data as DbCategory) : null;
  },

  async deleteCategory(userId: string, id: string): Promise<boolean> {
    const sb = await createSupabaseServerClient();
    const { error } = await sb.from('categories').delete().eq('id', id).eq('user_id', userId);
    return !error;
  },

  async createTag(
    userId: string,
    input: { name: string; color: string },
  ): Promise<Tag> {
    const sb = await createSupabaseServerClient();
    const { data, error } = await sb
      .from('tags')
      .upsert(
        { user_id: userId, name: input.name, color: input.color },
        { onConflict: 'user_id,name' },
      )
      .select('*')
      .single();
    if (error) throw error;
    return mapTag(data as DbTag);
  },

  async deleteTag(userId: string, id: string): Promise<boolean> {
    const sb = await createSupabaseServerClient();
    const { error } = await sb.from('tags').delete().eq('id', id).eq('user_id', userId);
    return !error;
  },

  async createTransaction(
    userId: string,
    input: Omit<Transaction, 'id' | 'userId' | 'createdAt'>,
  ): Promise<Transaction> {
    const sb = await createSupabaseServerClient();
    const { data, error } = await sb
      .from('transactions')
      .insert({
        user_id: userId,
        account_id: input.accountId,
        category_id: input.categoryId,
        type: input.type,
        amount: input.amount,
        date: input.date,
        note: input.note,
        transfer_account_id: input.transferAccountId,
      })
      .select('*')
      .single();
    if (error) throw error;

    const row = data as DbTransaction;
    if (input.tagIds.length > 0) {
      await sb
        .from('transaction_tags')
        .insert(input.tagIds.map((tagId) => ({ transaction_id: row.id, tag_id: tagId })));
    }

    return {
      id: row.id,
      userId: row.user_id,
      accountId: row.account_id,
      categoryId: row.category_id,
      type: row.type,
      amount: Number(row.amount),
      date: row.date,
      note: row.note,
      transferAccountId: row.transfer_account_id,
      tagIds: input.tagIds,
      createdAt: row.created_at,
    };
  },

  async updateTransaction(
    userId: string,
    id: string,
    patch: Partial<Omit<Transaction, 'id' | 'userId' | 'createdAt'>>,
  ): Promise<Transaction | null> {
    const sb = await createSupabaseServerClient();
    const payload: Record<string, unknown> = {};
    if (patch.accountId !== undefined) payload.account_id = patch.accountId;
    if (patch.categoryId !== undefined) payload.category_id = patch.categoryId;
    if (patch.type !== undefined) payload.type = patch.type;
    if (patch.amount !== undefined) payload.amount = patch.amount;
    if (patch.date !== undefined) payload.date = patch.date;
    if (patch.note !== undefined) payload.note = patch.note;
    if (patch.transferAccountId !== undefined) payload.transfer_account_id = patch.transferAccountId;

    const { data, error } = await sb
      .from('transactions')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;

    if (patch.tagIds !== undefined) {
      await sb.from('transaction_tags').delete().eq('transaction_id', id);
      if (patch.tagIds.length > 0) {
        await sb
          .from('transaction_tags')
          .insert(patch.tagIds.map((tagId) => ({ transaction_id: id, tag_id: tagId })));
      }
    }

    const row = data as DbTransaction;
    return {
      id: row.id,
      userId: row.user_id,
      accountId: row.account_id,
      categoryId: row.category_id,
      type: row.type,
      amount: Number(row.amount),
      date: row.date,
      note: row.note,
      transferAccountId: row.transfer_account_id,
      tagIds: patch.tagIds ?? [],
      createdAt: row.created_at,
    };
  },

  async deleteTransaction(userId: string, id: string): Promise<boolean> {
    const sb = await createSupabaseServerClient();
    const { error } = await sb.from('transactions').delete().eq('id', id).eq('user_id', userId);
    return !error;
  },

  async createInstallmentPlan(
    userId: string,
    input: InstallmentPlanInput,
  ): Promise<{ plan: InstallmentPlan; installments: Installment[] }> {
    const sb = await createSupabaseServerClient();
    const calc = calculateInstallmentPlan(input);

    const { data: planData, error: planErr } = await sb
      .from('installment_plans')
      .insert({
        user_id: userId,
        account_id: input.accountId,
        category_id: input.categoryId ?? null,
        description: input.description,
        purchase_date: input.purchaseDate,
        total_amount: calc.totalAmount,
        financed_amount: calc.financedAmount,
        installments_count: input.installmentsCount,
        first_due_date: input.firstDueDate,
        mode: input.mode,
      })
      .select('*')
      .single();
    if (planErr) throw planErr;

    const plan = mapPlan(planData as DbInstallmentPlan);
    const { data: instData, error: instErr } = await sb
      .from('installments')
      .insert(
        calc.schedule.map((s) => ({
          plan_id: plan.id,
          user_id: userId,
          number: s.number,
          due_date: s.dueDate,
          amount: s.amount,
          status: 'pending',
        })),
      )
      .select('*');
    if (instErr) throw instErr;

    return {
      plan,
      installments: ((instData ?? []) as DbInstallment[]).map(mapInstallment),
    };
  },

  async deleteInstallmentPlan(userId: string, planId: string): Promise<boolean> {
    const sb = await createSupabaseServerClient();
    const { error } = await sb
      .from('installment_plans')
      .delete()
      .eq('id', planId)
      .eq('user_id', userId);
    return !error;
  },

  async payInstallment(
    userId: string,
    installmentId: string,
    paymentDate: string,
  ): Promise<{ installment: Installment; transaction: Transaction } | null> {
    const sb = await createSupabaseServerClient();
    const { data: instRow } = await sb
      .from('installments')
      .select('*')
      .eq('id', installmentId)
      .eq('user_id', userId)
      .maybeSingle();
    if (!instRow) return null;

    const inst = mapInstallment(instRow as DbInstallment);
    const { data: planRow } = await sb
      .from('installment_plans')
      .select('*')
      .eq('id', inst.planId)
      .eq('user_id', userId)
      .maybeSingle();
    if (!planRow) return null;

    const plan = mapPlan(planRow as DbInstallmentPlan);
    const draft = buildPaymentTransactionDraft(plan, inst, paymentDate);
    const tx = await supabaseStore.createTransaction(userId, draft);

    const { data: updatedRow, error: updErr } = await sb
      .from('installments')
      .update({ status: 'paid', paid_transaction_id: tx.id })
      .eq('id', inst.id)
      .eq('user_id', userId)
      .select('*')
      .single();
    if (updErr) throw updErr;

    return {
      installment: mapInstallment(updatedRow as DbInstallment),
      transaction: tx,
    };
  },

  async createGoal(
    userId: string,
    input: { name: string; targetAmount: number; targetDate: string; color: string; icon: string },
  ): Promise<Goal> {
    const sb = await createSupabaseServerClient();
    const { data, error } = await sb
      .from('goals')
      .insert({
        user_id: userId,
        name: input.name,
        target_amount: input.targetAmount,
        target_date: input.targetDate,
        color: input.color,
        icon: input.icon,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapGoal(data as DbGoal);
  },

  async deleteGoal(userId: string, goalId: string): Promise<boolean> {
    const sb = await createSupabaseServerClient();
    const { error } = await sb.from('goals').delete().eq('id', goalId).eq('user_id', userId);
    return !error;
  },

  async addGoalContribution(
    userId: string,
    input: { goalId: string; accountId: string | null; amount: number; date: string; note: string },
  ): Promise<GoalContribution | null> {
    const sb = await createSupabaseServerClient();
    const { data, error } = await sb
      .from('goal_contributions')
      .insert({
        goal_id: input.goalId,
        user_id: userId,
        account_id: input.accountId,
        amount: input.amount,
        date: input.date,
        note: input.note,
      })
      .select('*')
      .single();
    if (error) return null;
    return mapContrib(data as DbGoalContribution);
  },
};
