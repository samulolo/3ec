"use client";

import QuoteEditor from "@/components/admin/QuoteEditor";
import { ErrorState, Spinner } from "@/components/admin/ui";
import { useRecord } from "@/components/admin/hooks";

export default function OrcamentoPage({ params }) {
  const quote = useRecord(`/api/admin/quotes/${params.id}`);
  if (quote.loading && !quote.data) return <Spinner />;
  if (quote.error) return <ErrorState message={quote.error} onRetry={quote.reload} />;
  return <QuoteEditor key={quote.data.id} quote={quote.data} />;
}
