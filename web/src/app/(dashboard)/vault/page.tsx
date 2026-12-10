import type { Metadata } from "next";
import { VaultView } from "./VaultView";

export const metadata: Metadata = { title: "Vault" };

export default function VaultPage() {
  // Each document opens on its own page, /vault/<id>.
  return <VaultView />;
}
