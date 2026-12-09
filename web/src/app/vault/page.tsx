import { Suspense } from "react";
import type { Metadata } from "next";
import { VaultView } from "./VaultView";
import { getDoc } from "@/lib/data";

export const metadata: Metadata = { title: "Vault" };

export default function VaultPage({ searchParams }: PageProps<"/vault">) {
  // The list with nothing open is the prerendered shell; ?doc= streams in.
  return (
    <Suspense fallback={<VaultView initialDocId={null} />}>
      <VaultFromQuery searchParams={searchParams} />
    </Suspense>
  );
}

async function VaultFromQuery({ searchParams }: Pick<PageProps<"/vault">, "searchParams">) {
  const { doc } = await searchParams;
  const initial = typeof doc === "string" && getDoc(doc) ? doc : null;
  // Remount when the URL's document changes so links from other pages open it.
  return <VaultView key={initial ?? "none"} initialDocId={initial} />;
}
