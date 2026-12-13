import './globals.css';

export const metadata = {
  title: 'AlgoForge — Professional Forex Trading Bots',
  description: 'Battle-tested automated forex trading systems with transparent backtests. Deploy in minutes on MT4/MT5.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
