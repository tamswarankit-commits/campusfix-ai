import "./globals.css";

export const metadata = {
  title: "CampusFix AI – Smart Campus Issue Reporting",
  description: "AI-Powered Smart Campus Issue Reporting and Resolution System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
