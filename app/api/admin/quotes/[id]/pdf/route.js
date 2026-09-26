import { adminRoute } from "@/lib/admin/api";
import { getSettings, loadQuote } from "@/lib/admin/quotes";
import { renderQuotePdf } from "@/lib/admin/quote-pdf";

export const dynamic = "force-dynamic";

export const GET = adminRoute(async ({ request, params, db }) => {
  const [quote, settings] = await Promise.all([loadQuote(db, params.id), getSettings(db)]);
  const bytes = await renderQuotePdf(quote, settings);
  const download = new URL(request.url).searchParams.get("download") === "1";
  const filename = `orcamento_${quote.number || quote.id}.pdf`;
  return new Response(bytes, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
});
