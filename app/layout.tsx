import type { Metadata, Viewport } from "next";
import "./globals.css";

const BASE_URL = "https://sanpo-kiroku.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: "散歩記録",
  description: "GPS連動の散歩記録アプリ。ルートを重ねてアートに。",
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "散歩記録",
    description: "GPS連動の散歩記録アプリ。ルートを重ねてアートに。",
    url: BASE_URL,
    siteName: "散歩記録",
    images: [
      {
        url: `${BASE_URL}/ogp.png`,
        width: 1200,
        height: 630,
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "散歩記録",
    description: "GPS連動の散歩記録アプリ。ルートを重ねてアートに。",
    images: [`${BASE_URL}/ogp.png`],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#DBD6CD",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&family=Playfair+Display:wght@400;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
