import { StyleSheet } from "@react-pdf/renderer";

// react-pdf's color parser accepts standard CSS hsl(h, s%, l%) syntax (comma-
// separated) — branding.config.ts stores the space-separated CSS-Color-4
// triplet design-tokens.css itself uses ("243 75% 59%"), so this just
// reformats it for react-pdf, no conversion needed.
export function hslColor(triplet: string): string {
  const [h, s, l] = triplet.trim().split(/\s+/);
  return `hsl(${h}, ${s}, ${l})`;
}

// Shared across every printable document (report card, receipt, acceptance
// form, admission letter, ID card, testimonial) so each one isn't
// reinventing the same letterhead/table/signature CSS-in-JS.
export const sharedStyles = StyleSheet.create({
  page: { padding: 32, fontSize: 10, fontFamily: "Helvetica", color: "#1a1a1a" },
  letterheadBand: {
    height: 6,
    marginBottom: 14,
  },
  letterheadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  schoolNameColumn: { flex: 1, paddingRight: 10 },
  schoolContactColumn: { flex: 1, alignItems: "flex-end" },
  schoolName: { fontSize: 20, fontWeight: "bold" },
  schoolMotto: { fontSize: 9, color: "#555555", marginTop: 2, fontStyle: "italic" },
  schoolContact: { fontSize: 8, color: "#777777", marginTop: 2, textAlign: "right" },
  documentTitle: {
    fontSize: 12,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 10,
    textAlign: "center",
  },
  headerDivider: {
    marginTop: 10,
    marginBottom: 14,
    borderBottomWidth: 2,
  },
  passportBox: {
    width: 72,
    height: 86,
    borderWidth: 1,
    borderColor: "#cccccc",
    objectFit: "cover",
  },
  passportPlaceholder: {
    width: 72,
    height: 86,
    borderWidth: 1,
    borderColor: "#cccccc",
    backgroundColor: "#f3f4f6",
    alignItems: "center",
    justifyContent: "center",
  },
  infoRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginBottom: 10 },
  infoTextColumn: { flex: 1, marginRight: 14 },
  infoLabel: { fontSize: 8, color: "#555555", textTransform: "uppercase" },
  infoValue: { fontSize: 11, fontWeight: "bold", marginTop: 1 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 6,
    textTransform: "uppercase",
  },
  table: { marginTop: 4, borderWidth: 1, borderColor: "#cccccc" },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#cccccc" },
  th: {
    flex: 1,
    padding: 5,
    fontSize: 8.5,
    fontWeight: "bold",
    backgroundColor: "#f3f4f6",
  },
  td: { flex: 1, padding: 5, fontSize: 9 },
  // Fixed-width right-aligned money column. `flex: 0` (the shorthand) sets
  // flexBasis to 0%, which wins over an explicit `width` for main-axis
  // sizing in a row and collapses the box to ~nothing — flexGrow/flexShrink
  // set individually (leaving flexBasis at its "auto" default) is what
  // actually lets `width` take effect.
  amountHeaderCell: {
    flexGrow: 0,
    flexShrink: 0,
    width: 110,
    textAlign: "right",
    padding: 5,
    fontSize: 8.5,
    fontWeight: "bold",
    backgroundColor: "#f3f4f6",
  },
  amountCell: {
    flexGrow: 0,
    flexShrink: 0,
    width: 110,
    textAlign: "right",
    padding: 5,
    fontSize: 9,
  },
  signatureRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 40,
  },
  signatureBlock: { width: "40%" },
  signatureLine: { borderBottomWidth: 1, borderBottomColor: "#333333", marginBottom: 4, height: 28 },
  signatureLabel: { fontSize: 8.5, color: "#555555" },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 32,
    right: 32,
    fontSize: 7,
    color: "#999999",
    textAlign: "center",
    borderTopWidth: 1,
    borderTopColor: "#eeeeee",
    paddingTop: 6,
  },
});
