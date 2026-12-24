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
// dimension printers expect.
const CARD_WIDTH = 242.65;
const CARD_HEIGHT = 153.0;

const styles = StyleSheet.create({
  page: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    padding: 10,
    fontFamily: "Helvetica",
    flexDirection: "column",
  },
  band: { height: 4, marginBottom: 6 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  schoolName: { fontSize: 9, fontWeight: "bold" },
  cardLabel: { fontSize: 6, color: "#777777", textTransform: "uppercase", letterSpacing: 0.5 },
  body: { flexDirection: "row", marginTop: 6, flex: 1 },
  passport: { width: 56, height: 68, borderWidth: 1, borderColor: "#cccccc", objectFit: "cover" },
  passportPlaceholder: {
    width: 56,
    height: 68,
    borderWidth: 1,
    borderColor: "#cccccc",
    backgroundColor: "#f3f4f6",
  },
  details: { marginLeft: 8, flex: 1, justifyContent: "center" },
  studentName: { fontSize: 10, fontWeight: "bold" },
  detailLine: { fontSize: 7, color: "#555555", marginTop: 2 },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 6 },
  admissionNumber: { fontSize: 7.5, fontWeight: "bold" },
  qr: { width: 36, height: 36 },
});

export function IdCardDocument({ data, qrDataUrl }: { data: IdCardData; qrDataUrl: string | null }) {
  const brandColor = hslColor(brandingConfig.brandColors.primary);

  return (
    <Document>
      <Page size={[CARD_WIDTH, CARD_HEIGHT]} style={styles.page}>
        <View style={[styles.band, { backgroundColor: brandColor }]} />
        <View style={styles.topRow}>
          <View>
            <Text style={styles.schoolName}>{data.school.name}</Text>
            <Text style={styles.cardLabel}>Student Identity Card</Text>
          </View>
          <Text style={styles.cardLabel}>{data.session.name}</Text>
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
        </View>

        <View style={styles.footer}>
          <Text style={styles.admissionNumber}>{data.student.admissionNumber ?? ""}</Text>
          {qrDataUrl && (
            // eslint-disable-next-line jsx-a11y/alt-text -- @react-pdf/renderer's Image has no alt prop, this isn't HTML
            <Image src={qrDataUrl} style={styles.qr} />
          )}
        </View>
      </Page>
    </Document>
  );
}
