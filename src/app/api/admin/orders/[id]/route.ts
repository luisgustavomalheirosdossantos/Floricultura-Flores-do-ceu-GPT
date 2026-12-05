import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
const schema = z.object({
  status: z.enum(["PENDING","CONFIRMED","PREPARING","READY_FOR_DELIVERY","OUT_FOR_DELIVERY","DELIVERED","CANCELLED"]).optional(),
  paymentStatus: z.enum(["PENDING","PAID","FAILED","REFUNDED"]).optional(),
  deliveryStatus: z.enum(["NOT_SCHEDULED","SCHEDULED","IN_TRANSIT","DELIVERED","FAILED"]).optional()
}).refine(v => Object.keys(v).length > 0);
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = schema.parse(await req.json());
    const result = await prisma.$transaction(async tx => {
      const current = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!current) throw new Error("Pedido não encontrado.");
      if (body.status === "CANCELLED" && current.status !== "CANCELLED") {
        for (const item of current.items) {
          if (item.productId) {
            await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
            await tx.stockMovement.create({ data: { productId: item.productId, quantity: item.quantity, reason: "Estorno de estoque por cancelamento", reference: `Pedido #${current.orderNumber}` } });
          }
        }
      }
      return tx.order.update({ where: { id }, data: {
        ...(body.status ? { status: body.status } : {}),
        ...(body.paymentStatus ? { paymentStatus: body.paymentStatus } : {}),
        ...(body.deliveryStatus ? { deliveryStatus: body.deliveryStatus } : body.status === "OUT_FOR_DELIVERY" ? { deliveryStatus: "IN_TRANSIT" } : body.status === "DELIVERED" ? { deliveryStatus: "DELIVERED" } : {})
      } });
    });
    return NextResponse.json({ ok: true, status: result.status, paymentStatus: result.paymentStatus, deliveryStatus: result.deliveryStatus });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Não autorizado ou pedido inválido." }, { status: 400 });
  }
}
