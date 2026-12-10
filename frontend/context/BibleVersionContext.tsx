// context/BibleVersionContext.tsx
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { HeaderAction } from '@/components/CustomHeader';
import type { MenuItem } from '@/components/VersionDropdownMenu';

const STORAGE_KEY = 'bibleVersion';

export const VERSIONS: MenuItem[] = [
  { id: 'LSG 1910', title: 'LSG 1910', description: 'Louis Segond 1910', icon: 'book-outline' },
  { id: 'LA_SEMEUR', title: 'La Semeur', description: 'Bible La Semeur', icon: 'book-outline',  },
];

const VERSION_LABELS: Record<string, string> = {
  LSG: 'LSG',
  LA_SEMEUR: 'Semeur',
};

// Versions whose content is ready. Add 'LA_SEMEUR' here when it is.
export const AVAILABLE_VERSIONS = ['LSG'];

type BibleVersionContextValue = {
  selectedVersion: string;
  isAvailable: boolean;                 // false => show <ComingSoon />
  handleVersionChange: (version: string) => void;
  versionAction: HeaderAction;          // ready-made globe button for <ScreenHeader />
};

const BibleVersionContext = createContext<BibleVersionContextValue | null>(null);

export function BibleVersionProvider({ children }: { children: React.ReactNode }) {
  const [selectedVersion, setSelectedVersion] = useState('LSG');

  // Restore the last choice
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved && VERSIONS.some((v) => v.id === saved)) setSelectedVersion(saved);
      })
      .catch(() => undefined);
  }, []);

  const handleVersionChange = useCallback((version: string) => {
    setSelectedVersion(version);
    AsyncStorage.setItem(STORAGE_KEY, version).catch(() => undefined);
  }, []);

  const versionAction = useMemo<HeaderAction>(
    () => ({
      icon: 'globe',
      label: VERSION_LABELS[selectedVersion] ?? selectedVersion,
      accessibilityLabel: 'Choisir la version de la Bible',
      menu: {
        title: 'Version de la Bible',
        items: VERSIONS,
        selectedId: selectedVersion,
        onSelect: handleVersionChange,
      },
    }),
    [selectedVersion, handleVersionChange]
  );

  const value = useMemo(
    () => ({
      selectedVersion,
      isAvailable: AVAILABLE_VERSIONS.includes(selectedVersion),
      handleVersionChange,
      versionAction,
    }),
    [selectedVersion, handleVersionChange, versionAction]
  );

  return <BibleVersionContext.Provider value={value}>{children}</BibleVersionContext.Provider>;
}

export function useBibleVersion() {
  const ctx = useContext(BibleVersionContext);
  if (!ctx) throw new Error('useBibleVersion must be used inside <BibleVersionProvider>');
  return ctx;
}
