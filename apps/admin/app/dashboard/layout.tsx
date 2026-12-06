import { InstallPwaBanner } from "@/components/install-pwa-banner";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <InstallPwaBanner />
    </>
  );
}
