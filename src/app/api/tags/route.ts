import { NextRequest, NextResponse } from 'next/server';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';
import { tagSchema } from '@/lib/domain/accounts';

export async function GET() {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;
  const state = await auth.repo.getState(auth.session.userId);
  return NextResponse.json({ tags: state.tags });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = tagSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Etiqueta inválida.' },
      { status: 400 },
    );
  }

  const tag = await auth.repo.createTag(auth.session.userId, parsed.data);
  return NextResponse.json({ tag }, { status: 201 });
}
