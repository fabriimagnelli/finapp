import { NextRequest, NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';
import { categorySchema } from '@/lib/domain/accounts';

export async function GET() {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;
  const state = await auth.repo.getState(auth.session.userId);
  return NextResponse.json({ categories: state.categories });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Categoría inválida.' },
      { status: 400 },
    );
  }

  const category = await auth.repo.createCategory(auth.session.userId, parsed.data);
  return NextResponse.json({ category }, { status: 201 });
}
