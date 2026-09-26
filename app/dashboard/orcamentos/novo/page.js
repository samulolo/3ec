"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import QuoteEditor from "@/components/admin/QuoteEditor";
import { Spinner } from "@/components/admin/ui";

function NewQuote() {
  const sp = useSearchParams();
  return <QuoteEditor initialClientId={sp.get("client") || ""} contactId={sp.get("contact") || null} />;
}

export default function NovoOrcamentoPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <NewQuote />
    </Suspense>
  );
}
