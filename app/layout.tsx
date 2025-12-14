import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Script from "next/script";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Calculator",
  description: "A modern calculator application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.NODE_ENV === "development";

  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        {isDev && (
          <Script
            id="nextjs-portal-styles"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                (function() {
                  function applyStyles() {
                    const portal = document.querySelector('nextjs-portal[data-cursor-element-id="cursor-el-5"]');
                    if (portal) {
                      portal.style.setProperty('left', '-262px', 'important');
                      portal.style.setProperty('top', '-67px', 'important');
                      portal.style.setProperty('position', 'absolute', 'important');
                    }
                  }
                  applyStyles();
                  // Reapply on mutations in case Next.js updates the element
                  const observer = new MutationObserver(applyStyles);
                  observer.observe(document.body, { childList: true, subtree: true });
                })();
              `,
            }}
          />
        )}
      </body>
    </html>
  );
}

