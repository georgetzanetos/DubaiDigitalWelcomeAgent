import type { Metadata } from "next";
import { Settings } from "@/v2/Settings_AD";
import { PageHead } from "@/v2/ui_AD";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHead title="Settings" />
      <Settings />
    </>
  );
}
