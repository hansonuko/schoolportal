import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { Letterhead } from "./Letterhead";
import { SignatureRow } from "./SignatureLine";
import { sharedStyles } from "./pdf-styles";
import type { AdmissionDocumentData } from "./AdmissionDocumentData";
import { formatNaira } from "@/lib/documents/number-to-words";

const styles = StyleSheet.create({
  clause: { fontSize: 9, marginBottom: 8, lineHeight: 1.4 },
  clauseTitle: { fontSize: 9, fontWeight: "bold" },
});

// Parent-signed form confirming acceptance of the offered place — the
// clauses below are deliberately generic, static boilerplate (not
// per-client-configurable copy), consistent with the "don't customize ahead
// of a second client's actual requirement" working agreement.
export function AcceptanceFormDocument({ data }: { data: AdmissionDocumentData }) {
  return (
    <Document>
      <Page size="A4" style={sharedStyles.page}>
        <Letterhead title="Admission Acceptance Form" />

        <View style={[sharedStyles.infoRow, { alignItems: "flex-start" }]}>
          <View style={{ flex: 1 }}>
            <View style={sharedStyles.infoRow}>
              <View>
                <Text style={sharedStyles.infoLabel}>Student</Text>
                <Text style={sharedStyles.infoValue}>{data.student.fullName}</Text>
              </View>
              <View>
                <Text style={sharedStyles.infoLabel}>Admission No.</Text>
                <Text style={sharedStyles.infoValue}>{data.student.admissionNumber ?? "—"}</Text>
              </View>
            </View>
            <View style={sharedStyles.infoRow}>
              <View>
                <Text style={sharedStyles.infoLabel}>Date of Birth</Text>
                <Text style={sharedStyles.infoValue}>{data.student.dateOfBirth}</Text>
              </View>
              <View>
                <Text style={sharedStyles.infoLabel}>Gender</Text>
                <Text style={[sharedStyles.infoValue, { textTransform: "capitalize" }]}>
                  {data.student.gender}
                </Text>
              </View>
            </View>
            <View style={sharedStyles.infoRow}>
              <View>
                <Text style={sharedStyles.infoLabel}>Class Placed</Text>
                <Text style={sharedStyles.infoValue}>{data.placement.className}</Text>
              </View>
              <View>
                <Text style={sharedStyles.infoLabel}>Academic Session</Text>
                <Text style={sharedStyles.infoValue}>{data.placement.sessionName || "—"}</Text>
              </View>
            </View>
          </View>
          {data.student.passportUrl ? (
            // eslint-disable-next-line jsx-a11y/alt-text -- @react-pdf/renderer's Image has no alt prop, this isn't HTML
            <Image src={data.student.passportUrl} style={sharedStyles.passportBox} />
          ) : (
            <View style={sharedStyles.passportPlaceholder}>
              <Text style={{ fontSize: 7, color: "#999999" }}>No photo</Text>
            </View>
          )}
        </View>

        <Text style={sharedStyles.sectionTitle}>Parent / Guardian</Text>
        <View style={sharedStyles.infoRow}>
          <View>
            <Text style={sharedStyles.infoLabel}>Name</Text>
            <Text style={sharedStyles.infoValue}>
              {data.guardian.fullName} ({data.guardian.relationship})
            </Text>
          </View>
          <View>
            <Text style={sharedStyles.infoLabel}>Phone</Text>
            <Text style={sharedStyles.infoValue}>{data.guardian.phone}</Text>
          </View>
          <View>
            <Text style={sharedStyles.infoLabel}>Email</Text>
            <Text style={sharedStyles.infoValue}>{data.guardian.email}</Text>
          </View>
        </View>

        {data.fees.total !== null && (
          <>
            <Text style={sharedStyles.sectionTitle}>Fees Payable Before Resumption</Text>
            <View style={sharedStyles.table}>
              <View style={sharedStyles.tr}>
                <Text style={sharedStyles.th}>Item</Text>
                <Text style={[sharedStyles.th, { flex: 0, width: 90, textAlign: "right" }]}>Amount</Text>
              </View>
              {data.fees.items.map((item) => (
                <View style={sharedStyles.tr} key={item.name}>
                  <Text style={sharedStyles.td}>{item.name}</Text>
                  <Text style={[sharedStyles.td, { flex: 0, width: 90, textAlign: "right" }]}>
                    {formatNaira(item.amount)}
                  </Text>
                </View>
              ))}
              <View style={sharedStyles.tr}>
                <Text style={[sharedStyles.td, { fontWeight: "bold" }]}>Total</Text>
                <Text
                  style={[sharedStyles.td, { flex: 0, width: 90, textAlign: "right", fontWeight: "bold" }]}
                >
                  {formatNaira(data.fees.total)}
                </Text>
              </View>
            </View>
          </>
        )}

        <Text style={sharedStyles.sectionTitle}>Terms of Acceptance</Text>
        <Text style={styles.clause}>
          <Text style={styles.clauseTitle}>1. Code of Conduct — </Text>
          I/We agree that the student named above shall abide by the school&apos;s
          code of conduct, academic policies, and disciplinary procedures as
          communicated by the school from time to time.
        </Text>
        <Text style={styles.clause}>
          <Text style={styles.clauseTitle}>2. Fees Policy — </Text>
          I/We understand that the fees stated above (where applicable) are due
          before resumption, and that the school&apos;s published fee and refund
          policy applies to this admission.
        </Text>
        <Text style={styles.clause}>
          <Text style={styles.clauseTitle}>3. Accuracy of Information — </Text>
          I/We confirm that the information supplied at the point of
          application is true and accurate, and understand that the school
          reserves the right to withdraw this offer if it is found otherwise.
        </Text>
        <Text style={styles.clause}>
          <Text style={styles.clauseTitle}>4. Withdrawal — </Text>
          I/We understand that a term&apos;s notice (or the school&apos;s published
          withdrawal policy) is required should the student be withdrawn from
          the school.
        </Text>

        <SignatureRow labels={["Parent / Guardian Signature", "School Registrar"]} />
      </Page>
    </Document>
  );
}
