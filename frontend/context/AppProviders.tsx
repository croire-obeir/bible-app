import React from "react";
import { BibleVersionProvider } from "./BibleVersionContext";
import { NotificationProvider } from "./NotificationContext";

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <NotificationProvider>
      <BibleVersionProvider>{children}</BibleVersionProvider>
    </NotificationProvider>
  );
}