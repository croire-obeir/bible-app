// src/theme/commonStyles.ts
// Layout building blocks shared by all screens.
import { StyleSheet } from 'react-native';
import { colors, layout, radius, spacing } from './tokens';

export const common = StyleSheet.create({
  // ---------- Screen ----------
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollView: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollContent: {
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: 13,
    paddingBottom: 0,
  },

  // ---------- Header ----------
  header: {
    height: layout.headerHeight,
    width: '100%',
    backgroundColor: colors.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: 20,
  },

  headerButton: {
    width: layout.headerButtonSize,
    height: layout.headerButtonSize,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ---------- Cards ----------
  card: {
    width: '100%',
    borderRadius: radius.xl,
    overflow: 'hidden',
  },

  // ---------- Grid (2 columns) ----------
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  gridItem: {
    width: '48.4%',
    borderRadius: radius.lg,
    marginBottom: spacing.md,
  },

  // ---------- Misc ----------
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  bottomSpace: {
    height: 10,
  },

  // ---------- Page heading block ----------
  pageHeader: {
    paddingHorizontal: spacing.xxl,   // 22
    paddingTop: spacing.lg,           // 12
    paddingBottom: 20,
  },

  // ---------- List card ----------
listCard: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  backgroundColor: colors.cardBackground,
  
  borderRadius: radius.lg,
  paddingHorizontal: spacing.xl,
  paddingVertical: 14,
  marginBottom: spacing.md,
},

// ---------- Pill ----------
badge: {
  backgroundColor: colors.maroneTint,
  borderRadius: 999,
  paddingHorizontal: 10,
  paddingVertical: 4,
},
});
