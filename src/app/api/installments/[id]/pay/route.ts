import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuthorizedApi } from '@/lib/api/auth-guard';
import { getTodayIsoDate } from '@/lib/domain/transactions';

const paySchema = z.object({
  paymentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthorizedApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const parsed = paySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Fecha de pago inválida.' }, { status: 400 });
  }

  const paymentDate = parsed.data.paymentDate ?? getTodayIsoDate();
  const result = await auth.repo.payInstallment(auth.session.userId, id, paymentDate);
  if (!result) {
    return NextResponse.json({ error: 'Cuota no encontrada.' }, { status: 404 });
  }
  return NextResponse.json(result);
}
