import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { Letterhead } from "./Letterhead";
import { SignatureRow } from "./SignatureLine";
import { InfoGrid } from "./InfoGrid";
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
          <View style={sharedStyles.infoTextColumn}>
            <InfoGrid
              fields={[
                { label: "Student", value: data.student.fullName },
                { label: "Admission No.", value: data.student.admissionNumber ?? "—" },
              ]}
            />
            <InfoGrid
              fields={[
                { label: "Date of Birth", value: data.student.dateOfBirth },
                {
                  label: "Gender",
                  value: data.student.gender.charAt(0).toUpperCase() + data.student.gender.slice(1),
                },
              ]}
            />
            <InfoGrid
              fields={[
                { label: "Class Placed", value: data.placement.className },
                { label: "Academic Session", value: data.placement.sessionName || "—" },
              ]}
            />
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
        <InfoGrid
          fields={[
            { label: "Name", value: `${data.guardian.fullName} (${data.guardian.relationship})` },
            { label: "Phone", value: data.guardian.phone },
            { label: "Email", value: data.guardian.email },
          ]}
        />

        {data.fees.total !== null && (
          <>
            <Text style={sharedStyles.sectionTitle}>Fees Payable Before Resumption</Text>
            <View style={sharedStyles.table}>
              <View style={sharedStyles.tr}>
                <Text style={sharedStyles.th}>Item</Text>
                <Text style={sharedStyles.amountHeaderCell}>Amount</Text>
              </View>
              {data.fees.items.map((item) => (
                <View style={sharedStyles.tr} key={item.name}>
                  <Text style={sharedStyles.td}>{item.name}</Text>
                  <Text style={sharedStyles.amountCell}>{formatNaira(item.amount)}</Text>
                </View>
              ))}
              <View style={sharedStyles.tr}>
                <Text style={[sharedStyles.td, { fontWeight: "bold" }]}>Total</Text>
                <Text style={[sharedStyles.amountCell, { fontWeight: "bold" }]}>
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
