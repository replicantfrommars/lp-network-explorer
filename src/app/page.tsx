import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth-guard";

export default async function HomePage() {
  const session = await getSession();
  if (session) {
    redirect("/graph");
  } else {
    redirect("/login");
  }
}
