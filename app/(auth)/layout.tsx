export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-4 py-12">
      {/* gap-8 = 32px (xl token, logo/heading-to-card gap); py-12 = 48px (2xl token, page padding) */}
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
