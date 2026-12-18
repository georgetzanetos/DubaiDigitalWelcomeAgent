import { redirect } from "next/navigation";

/** The app opens on Today; the chat is at /v3/chat. */
export default function V3Home() {
  redirect("/v3/today");
}
