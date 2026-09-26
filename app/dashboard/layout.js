import AdminShell from "@/components/admin/Shell";

export const metadata = {
  title: "Gestão",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
