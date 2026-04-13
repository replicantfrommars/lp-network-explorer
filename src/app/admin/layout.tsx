import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth-guard";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session?.user) {
    redirect("/");
  }

  if ((session.user as { role: string }).role !== "ADMIN") {
    redirect("/");
  }

  return <>{children}</>;
}
