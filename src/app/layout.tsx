import type { Metadata } from "next";
import "./globals.css";
import ErrorReporter from "@/components/ErrorReporter";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Recipe Finder - Discover Recipes from Your Ingredients",
  description: "Find delicious recipes based on the ingredients you have. Upload photos or manually enter ingredients to get personalized recipe suggestions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <ErrorReporter />
        {children}
      </body>
    </html>
  );
}