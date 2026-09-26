import AdminShell from "@/components/admin/Shell";
import { isDashboardAuthEnabled } from "@/lib/dashboard-auth";

export const metadata = {
  title: "Gestão",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }) {
  return <AdminShell authEnabled={isDashboardAuthEnabled()}>{children}</AdminShell>;
}
