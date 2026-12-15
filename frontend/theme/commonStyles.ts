// src/theme/commonStyles.ts
// Layout building blocks shared by all screens.
import { StyleSheet } from 'react-native';
import { colors, fonts, layout, radius, spacing } from './tokens';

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
    height: 100,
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

// ---------- Eye Brow ----------

  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  eyebrowLine: { width: 22, height: 2, backgroundColor: '#B18A32' },
  eyebrow: { color: '#A17C2C', fontSize: 10, letterSpacing: 2, fontWeight: '800' },

  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 25, marginBottom: 12 },

  // ---------- category chips ----------
  categoryList: { gap: 8, paddingBottom: 3 },
  categoryChip: { minHeight: 38, maxWidth: 240, paddingHorizontal: 14, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#fff', borderWidth: 1, borderColor: '#E9E7E0' },
  categoryChipActive: { backgroundColor: '#102B50', borderColor: '#102B50' },
  categoryText: { color: '#657184', fontSize: 10, fontFamily:fonts.sansSemiBold},
  categoryTextActive: { color: '#fff' },


  // ---------- media cards ----------
  inlineMediaCard: {
    marginHorizontal: 16,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E4E7EC',
    shadowColor: '#12294B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
},

});
