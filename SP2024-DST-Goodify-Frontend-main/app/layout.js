import { Inter, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import ReduxProvider from "./reduxProvider";
import AuthInitializer from "./components/AuthInitializer";
import ServiceWorkerRegister from "./components/ServiceWorkerRegister";
import InitFCM from "./components/InitFCM";
import { ToastContainer } from "react-toastify";

const inter = Inter({
  subsets: ["latin"], // Inter supports only Latin characters
  weight: ["400", "700"], // Choose the font weights you need
  variable: "--font-inter",
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "700"],
  variable: "--font-noto-sans-thai",
});

export const metadata = {
  title: "Goodify",
  description: "A Community Spreading Good Vibes",
  generator: "Next.js",
  manifest: "/manifest.json",
  keywords: ["nextjs", "next14", "pwa", "next-pwa"],
  icons: [
    { rel: "apple-touch-icon", url: "/icons/gdf-icon-128.png" },
    { rel: "icon", url: "/icons/gdf-icon-128.png" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${notoSansThai.variable}`}
        suppressHydrationWarning
      >
        <ReduxProvider>
          <AuthInitializer />
          <ServiceWorkerRegister />
          <InitFCM />
          <ToastContainer />
          {children}
        </ReduxProvider>
      </body>
    </html>
  );
}
