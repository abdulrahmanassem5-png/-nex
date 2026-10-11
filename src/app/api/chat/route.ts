import { streamText, tool } from 'ai';
import { z } from 'zod';
import { google } from '@ai-sdk/google';
import { prisma } from '@/lib/db';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const tools = {
    getProductsCount: tool({
      description: 'الحصول على العدد الإجمالي للأصناف (المنتجات) المسجلة في النظام.',
      parameters: z.object({}),
      // @ts-ignore
      execute: async () => {
        const count = await prisma.product.count();
        return { count };
      },
    }),
    getRecentSales: tool({
      description: 'الحصول على أحدث فواتير المبيعات مع قيمتها الإجمالية.',
      parameters: z.object({ limit: z.number().default(5) }),
      // @ts-ignore
      execute: async ({ limit }: { limit?: number }) => {
        const takeLimit = limit ?? 5;
        const sales = await prisma.salesInvoice.findMany({
          orderBy: { date: 'desc' },
          take: takeLimit,
          select: { number: true, date: true, netAmount: true, customer: { select: { name: true } } }
        });
        return { sales: sales.map(s => ({ ...s, date: s.date.toISOString(), netAmount: Number(s.netAmount) })) };
      },
    }),
    getLowStockProducts: tool({
      description: 'الحصول على قائمة بالمنتجات التي وصلت للحد الأدنى للمخزون أو التي لا يوجد لها كميات متبقية.',
      parameters: z.object({ limit: z.number().default(10) }),
      // @ts-ignore
      execute: async ({ limit }: { limit?: number }) => {
        const takeLimit = limit ?? 10;
        const products = await prisma.product.findMany({
          take: takeLimit,
          select: { name: true, sku: true, minStock: true, batches: { select: { qtyRemaining: true } } }
        });
        const mapped = products.map(p => {
          const totalStock = p.batches.reduce((sum, b) => sum + Number(b.qtyRemaining), 0);
          return { name: p.name, sku: p.sku, minStock: Number(p.minStock), totalStock };
        }).filter(p => p.totalStock <= p.minStock);
        return { products: mapped };
      },
    })
  };

  const result = streamText({
    model: google('gemini-1.5-flash'),
    system: 'أنت مساعد ذكي مدمج في نظام (مخزني). مهمتك هي مساعدة المستخدم في تحليل بيانات المخزون والمبيعات وإدارة النظام. أجب دائماً باللغة العربية بأسلوب احترافي ومختصر. يمكنك استخدام الأدوات المتاحة لجلب بيانات حقيقية من النظام.',
    messages,
    tools: tools as any,
  });

  return result.toTextStreamResponse();
}
