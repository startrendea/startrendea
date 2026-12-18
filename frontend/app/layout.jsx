import './globals.css';
export const metadata = {
  title: 'STARTREND — MT5 EA Licensing & Storefront',
  description: 'Centralized licensing platform for STARTREND MetaTrader 5 Expert Advisors.',
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased">{children}</body>
    </html>
  );
}
