import "./fonts/font.css";
import "./globals.css";

export const metadata = {
  title: "Fionails — Nail extensions, done by hand",
  description:
    "Book French tip, jelly, milky, 3D and marble nails with Fionails. Home service or home based.",
};

export const viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
