import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { brandingConfig } from "@/lib/branding.config";
import { hslColor } from "@/components/documents/pdf-styles";

export interface IdCardData {
  school: { name: string };
  student: { fullName: string; admissionNumber: string | null; passportUrl: string | null };
  class: { name: string };
  session: { name: string };
}

// CR80 card size (85.6mm x 53.98mm) in points, the standard ID-card
// dimension printers expect. Everything below is deliberately laid out in
// a single row (passport + details + QR, no separate footer row) — a card
// this short (153pt) has very little vertical budget, and react-pdf
// silently overflows onto a second page rather than clipping, which is
// easy to not notice until you actually open the generated PDF.
const CARD_WIDTH = 242.65;
const CARD_HEIGHT = 153.0;

const styles = StyleSheet.create({
  page: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    padding: 8,
    fontFamily: "Helvetica",
    flexDirection: "column",
  },
  band: { height: 3, marginBottom: 4 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  schoolNameColumn: { flex: 1, paddingRight: 6 },
  schoolName: { fontSize: 9, fontWeight: "bold" },
  cardLabel: { fontSize: 6, color: "#777777", textTransform: "uppercase", letterSpacing: 0.5 },
  sessionLabel: { fontSize: 6, color: "#777777", textTransform: "uppercase", letterSpacing: 0.5, flexShrink: 0 },
  body: { flexDirection: "row", alignItems: "center", marginTop: 4, flex: 1 },
  passport: { width: 50, height: 60, borderWidth: 1, borderColor: "#cccccc", objectFit: "cover" },
  passportPlaceholder: {
    width: 50,
    height: 60,
    borderWidth: 1,
    borderColor: "#cccccc",
    backgroundColor: "#f3f4f6",
  },
  details: { marginLeft: 8, marginRight: 8, flex: 1 },
  studentName: { fontSize: 9.5, fontWeight: "bold" },
  detailLine: { fontSize: 6.5, color: "#555555", marginTop: 2 },
  qr: { width: 34, height: 34 },
});

export function IdCardDocument({ data, qrDataUrl }: { data: IdCardData; qrDataUrl: string | null }) {
  const brandColor = hslColor(brandingConfig.brandColors.primary);

  return (
    <Document>
      <Page size={[CARD_WIDTH, CARD_HEIGHT]} style={styles.page}>
        <View style={[styles.band, { backgroundColor: brandColor }]} />
        <View style={styles.topRow}>
          <View style={styles.schoolNameColumn}>
            <Text style={styles.schoolName}>{data.school.name}</Text>
            <Text style={styles.cardLabel}>Student Identity Card</Text>
          </View>
          <Text style={styles.sessionLabel}>{data.session.name}</Text>
        </View>

        <View style={styles.body}>
          {data.student.passportUrl ? (
            // eslint-disable-next-line jsx-a11y/alt-text -- @react-pdf/renderer's Image has no alt prop, this isn't HTML
            <Image src={data.student.passportUrl} style={styles.passport} />
          ) : (
            <View style={styles.passportPlaceholder} />
          )}
          <View style={styles.details}>
            <Text style={styles.studentName}>{data.student.fullName}</Text>
            <Text style={styles.detailLine}>Class: {data.class.name}</Text>
            <Text style={styles.detailLine}>Admission No: {data.student.admissionNumber ?? "—"}</Text>
          </View>
          {qrDataUrl && (
            // eslint-disable-next-line jsx-a11y/alt-text -- @react-pdf/renderer's Image has no alt prop, this isn't HTML
            <Image src={qrDataUrl} style={styles.qr} />
          )}
        </View>
      </Page>
    </Document>
  );
}
