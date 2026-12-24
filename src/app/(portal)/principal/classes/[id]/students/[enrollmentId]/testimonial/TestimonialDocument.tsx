import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import { Letterhead } from "@/components/documents/Letterhead";
import { SignatureRow } from "@/components/documents/SignatureLine";
import { sharedStyles } from "@/components/documents/pdf-styles";

export interface TestimonialData {
  school: { name: string };
  student: { fullName: string; admissionNumber: string | null; passportUrl: string | null };
  enrollmentHistory: { className: string; sessionName: string }[];
  reason: "graduated" | "transferred" | "withdrawn";
  note: string | null;
  issuedAt: string;
}

const REASON_TEXT: Record<TestimonialData["reason"], string> = {
  graduated: "successfully completed the prescribed course of study at this school and is graduating in good standing",
  transferred: "is leaving this school to continue their education elsewhere, and leaves in good standing",
  withdrawn: "has been withdrawn from this school at the request of the parent/guardian, and leaves in good standing",
};

export function TestimonialDocument({ data }: { data: TestimonialData }) {
  const issuedDate = new Date(data.issuedAt).toLocaleDateString("en-NG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <Document>
      <Page size="A4" style={sharedStyles.page}>
        <Letterhead title="Testimonial / Statement of Result" />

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
              <View>
                <Text style={sharedStyles.infoLabel}>Date Issued</Text>
                <Text style={sharedStyles.infoValue}>{issuedDate}</Text>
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

        <Text style={sharedStyles.sectionTitle}>Record of Enrollment</Text>
        <View style={sharedStyles.table}>
          <View style={sharedStyles.tr}>
            <Text style={sharedStyles.th}>Class</Text>
            <Text style={sharedStyles.th}>Academic Session</Text>
          </View>
          {data.enrollmentHistory.map((e, i) => (
            <View style={sharedStyles.tr} key={`${e.className}-${i}`}>
              <Text style={sharedStyles.td}>{e.className}</Text>
              <Text style={sharedStyles.td}>{e.sessionName}</Text>
            </View>
          ))}
        </View>

        <Text style={sharedStyles.sectionTitle}>Statement</Text>
        <Text style={{ fontSize: 10, lineHeight: 1.5 }}>
          This is to certify that <Text style={{ fontWeight: "bold" }}>{data.student.fullName}</Text>{" "}
          (Admission No. {data.student.admissionNumber ?? "—"}) {REASON_TEXT[data.reason]}. During their
          time at {data.school.name}, the student exhibited good conduct and a satisfactory attitude
          towards academic work.
          {data.note ? ` ${data.note}` : ""}
        </Text>

        <SignatureRow labels={["Principal / Head Teacher", "School Seal"]} />
      </Page>
    </Document>
  );
}
