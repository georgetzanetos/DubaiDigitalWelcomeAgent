import type { Metadata } from "next";
import { ProfileView } from "./ProfileView";

export const metadata: Metadata = { title: "Personal info" };

export default function ProfilePage() {
  return <ProfileView />;
}
