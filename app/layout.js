import "./globals.css";
import KeyboardHelper from "@/components/KeyboardHelper";

export const metadata = {
  title: "CampusFix AI – Smart Campus Issue Reporting",
  description: "AI-Powered Smart Campus Issue Reporting and Resolution System",
};

// Mobile: proper scaling, and on Android Chrome the page resizes when the keyboard opens.
export const viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
  themeColor: "#0f2340",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <KeyboardHelper />
      </body>
    </html>
  );
}
