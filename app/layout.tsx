import { ReactNode } from "react";
import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";

import { ShellChrome } from "@/components/shell/shell-chrome";
import { WorkspaceHubProvider } from "@/providers/workspace-hub-provider";

import "./globals.css";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Workspace Hub",
  description: "Central hub for local workspaces, apps and streams.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="de">
      <body className={`${display.variable} ${mono.variable} font-[var(--font-display)]`}>
        <WorkspaceHubProvider>
          <ShellChrome>{children}</ShellChrome>
        </WorkspaceHubProvider>
      </body>
    </html>
  );
}
