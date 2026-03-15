import './globals.css';
import Providers from '@/components/Providers';

export const metadata = {
  title: 'Stayovers - Discover Premium Lodging',
  description: 'Find your perfect escape with Stayovers.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <Providers>
          <div className="min-h-screen bg-white">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
