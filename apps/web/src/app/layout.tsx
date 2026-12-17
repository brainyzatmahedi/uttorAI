import localFont from 'next/font/local';
import './globals.css';

const inter = localFont({
  src: '../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--inter',
});
const bengali = localFont({
  src: '../../node_modules/@fontsource-variable/noto-sans-bengali/files/noto-sans-bengali-bengali-wght-normal.woff2',
  weight: '100 900',
  variable: '--bengali',
});
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={inter.variable + ' ' + bengali.variable}>
      <body className="bg-background text-foreground">{children}</body>
    </html>
  );
}
