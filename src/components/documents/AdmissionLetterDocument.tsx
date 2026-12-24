import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { Letterhead } from "./Letterhead";
import { SignatureRow } from "./SignatureLine";
import { sharedStyles } from "./pdf-styles";
import type { AdmissionDocumentData } from "./AdmissionDocumentData";

const styles = StyleSheet.create({
  dateLine: { fontSize: 9, textAlign: "right", marginBottom: 16 },
  salutation: { fontSize: 10, marginBottom: 10 },
  paragraph: { fontSize: 10, marginBottom: 10, lineHeight: 1.5 },
  requirementItem: { fontSize: 9, marginBottom: 4 },
});

// A formal congratulatory letter, distinct from the parent-signed
// acceptance form — common alongside each other in Nigerian private
// schools. Static boilerplate copy, same reasoning as AcceptanceFormDocument.
export function AdmissionLetterDocument({ data }: { data: AdmissionDocumentData }) {
  const issuedDate = new Date(data.approvedAt).toLocaleDateString("en-NG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <Document>
      <Page size="A4" style={sharedStyles.page}>
        <Letterhead title="Letter of Admission" />

        <Text style={styles.dateLine}>{issuedDate}</Text>

        <Text style={styles.salutation}>
          Dear Parent/Guardian of {data.student.fullName},
        </Text>

        <Text style={styles.paragraph}>
          We are pleased to inform you that <Text style={{ fontWeight: "bold" }}>{data.student.fullName}</Text>{" "}
          has been offered admission into <Text style={{ fontWeight: "bold" }}>{data.placement.className}</Text>{" "}
          for the {data.placement.sessionName || "upcoming"} academic session, with admission number{" "}
          <Text style={{ fontWeight: "bold" }}>{data.student.admissionNumber ?? "to be assigned"}</Text>.
        </Text>

        <Text style={styles.paragraph}>
          We look forward to welcoming {data.student.fullName} into our school community.
          Kindly note the following before resumption:
        </Text>

        <View style={{ marginLeft: 8, marginBottom: 10 }}>
          <Text style={styles.requirementItem}>• Complete and return the enclosed Admission Acceptance Form.</Text>
          <Text style={styles.requirementItem}>• Settle the applicable fees as communicated by the Bursary.</Text>
          <Text style={styles.requirementItem}>• Provide the student&apos;s birth certificate and two recent passport photographs.</Text>
          <Text style={styles.requirementItem}>• Provide a copy of the student&apos;s immunization/medical record.</Text>
        </View>

        <Text style={styles.paragraph}>
          Should you require any clarification, please do not hesitate to contact the school office.
        </Text>

        <Text style={styles.paragraph}>Congratulations once again, and welcome aboard.</Text>

        <SignatureRow labels={["Principal / Head Teacher", "School Registrar"]} />

        <View style={sharedStyles.footer} fixed>
          <Text>
            This letter is issued electronically and is valid without a physical stamp. Admission No.: {data.student.admissionNumber ?? "—"}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
