import type { Metadata } from "next";
import { Settings } from "@/v3/Settings";
import { PageHead } from "@/v3/ui";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHead title="Settings" />
      <Settings />
    </>
  );
}
