import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Private Parlor",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-sumi text-washi">{children}</div>;
}
