import { headers } from "next/headers";

export async function getUserId() {
  const headerStore = await headers();
  return headerStore.get("x-user-id") || "demo-user";
}
