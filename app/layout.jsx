import './globals.css';

export const metadata = {
  title: 'STARTRENDEA — Professional Forex Trading EAs',
  description: 'Battle-tested automated forex trading systems. Get free EAs via IB referral or buy a paid license. MT4 & MT5 ready.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
