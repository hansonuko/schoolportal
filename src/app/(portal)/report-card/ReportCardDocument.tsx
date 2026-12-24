import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { Letterhead } from "@/components/documents/Letterhead";
import { SignatureRow } from "@/components/documents/SignatureLine";
import { sharedStyles } from "@/components/documents/pdf-styles";

export interface ReportCardData {
  school: { name: string };
  student: { fullName: string; admissionNumber: string | null; passportUrl: string | null };
  class: { name: string; isSecondary: boolean };
  session: { name: string };
  term: { name: string };
  stream: string | null;
  subjects: {
    name: string;
    ca1: number | null;
    ca2: number | null;
    exam: number | null;
    total: number | null;
    grade: string | null;
    remark: string | null;
  }[];
  ratings: { category: string; name: string; rating: string }[];
  summary: {
    studentTotal: number | null;
    studentAverage: number | null;
    classAverage: number | null;
    position: string | null;
    remark: string;
  };
  attendance: { present: number; absent: number; late: number; excused: number; totalDaysRecorded: number };
  gradingBands: { grade_label: string; min_score: number; max_score: number; remark: string | null }[];
}

const styles = StyleSheet.create({
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 6,
    marginBottom: 4,
  },
  summaryCell: { width: "25%", marginBottom: 10 },
  remarkBox: {
    marginTop: 4,
    padding: 10,
    borderWidth: 1,
    borderColor: "#cccccc",
    backgroundColor: "#f9fafb",
  },
  legendRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 4 },
  legendItem: { width: "20%", fontSize: 8, marginBottom: 4, color: "#555555" },
});

function RatingsTable({
  ratings,
}: {
  ratings: { name: string; rating: string }[];
}) {
  return (
    <View style={sharedStyles.table}>
      <View style={sharedStyles.tr}>
        <Text style={sharedStyles.th}>Trait</Text>
        <Text style={sharedStyles.th}>Rating</Text>
      </View>
      {ratings.map((r) => (
        <View style={sharedStyles.tr} key={r.name}>
          <Text style={sharedStyles.td}>{r.name}</Text>
          <Text style={[sharedStyles.td, { textTransform: "capitalize" }]}>
            {r.rating}
          </Text>
        </View>
      ))}
      {ratings.length === 0 && (
        <View style={sharedStyles.tr}>
          <Text style={sharedStyles.td}>Not rated yet.</Text>
        </View>
      )}
    </View>
  );
}

export function ReportCardDocument({ data }: { data: ReportCardData }) {
  return (
    <Document>
      <Page size="A4" style={sharedStyles.page}>
        <Letterhead title="Student Report Card" />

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
                <Text style={sharedStyles.infoLabel}>Class</Text>
                <Text style={sharedStyles.infoValue}>
                  {data.class.name}
                  {data.stream ? ` (${data.stream})` : ""}
                </Text>
              </View>
              <View>
                <Text style={sharedStyles.infoLabel}>Session</Text>
                <Text style={sharedStyles.infoValue}>{data.session.name}</Text>
              </View>
              <View>
                <Text style={sharedStyles.infoLabel}>Term</Text>
                <Text style={sharedStyles.infoValue}>{data.term.name}</Text>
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

        <Text style={sharedStyles.sectionTitle}>Academic Performance</Text>
        <View style={sharedStyles.table}>
          <View style={sharedStyles.tr}>
            <Text style={sharedStyles.th}>Subject</Text>
            <Text style={sharedStyles.th}>CA1</Text>
            <Text style={sharedStyles.th}>CA2</Text>
            <Text style={sharedStyles.th}>Exam</Text>
            <Text style={sharedStyles.th}>Total</Text>
            {data.class.isSecondary && <Text style={sharedStyles.th}>Grade</Text>}
            {data.class.isSecondary && <Text style={sharedStyles.th}>Remark</Text>}
          </View>
          {data.subjects.map((s) => (
            <View style={sharedStyles.tr} key={s.name}>
              <Text style={sharedStyles.td}>{s.name}</Text>
              <Text style={sharedStyles.td}>{s.ca1 ?? "-"}</Text>
              <Text style={sharedStyles.td}>{s.ca2 ?? "-"}</Text>
              <Text style={sharedStyles.td}>{s.exam ?? "-"}</Text>
              <Text style={sharedStyles.td}>{s.total ?? "-"}</Text>
              {data.class.isSecondary && (
                <Text style={sharedStyles.td}>{s.grade ?? "-"}</Text>
              )}
              {data.class.isSecondary && (
                <Text style={sharedStyles.td}>{s.remark ?? "-"}</Text>
              )}
            </View>
          ))}
          {data.subjects.length === 0 && (
            <View style={sharedStyles.tr}>
              <Text style={sharedStyles.td}>No scores recorded for this term yet.</Text>
            </View>
          )}
        </View>

        <View style={styles.summaryGrid}>
          <View style={styles.summaryCell}>
            <Text style={sharedStyles.infoLabel}>Total Score</Text>
            <Text style={sharedStyles.infoValue}>{data.summary.studentTotal ?? "—"}</Text>
          </View>
          <View style={styles.summaryCell}>
            <Text style={sharedStyles.infoLabel}>Average</Text>
            <Text style={sharedStyles.infoValue}>
              {data.summary.studentAverage !== null ? data.summary.studentAverage.toFixed(1) : "—"}
            </Text>
          </View>
          <View style={styles.summaryCell}>
            <Text style={sharedStyles.infoLabel}>Class Average</Text>
            <Text style={sharedStyles.infoValue}>
              {data.summary.classAverage !== null ? data.summary.classAverage.toFixed(1) : "—"}
            </Text>
          </View>
          <View style={styles.summaryCell}>
            <Text style={sharedStyles.infoLabel}>Position in Class</Text>
            <Text style={sharedStyles.infoValue}>{data.summary.position ?? "—"}</Text>
          </View>
        </View>

        <Text style={sharedStyles.sectionTitle}>Attendance This Term</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryCell}>
            <Text style={sharedStyles.infoLabel}>Present</Text>
            <Text style={sharedStyles.infoValue}>{data.attendance.present}</Text>
          </View>
          <View style={styles.summaryCell}>
            <Text style={sharedStyles.infoLabel}>Absent</Text>
            <Text style={sharedStyles.infoValue}>{data.attendance.absent}</Text>
          </View>
          <View style={styles.summaryCell}>
            <Text style={sharedStyles.infoLabel}>Late</Text>
            <Text style={sharedStyles.infoValue}>{data.attendance.late}</Text>
          </View>
          <View style={styles.summaryCell}>
            <Text style={sharedStyles.infoLabel}>Excused</Text>
            <Text style={sharedStyles.infoValue}>{data.attendance.excused}</Text>
          </View>
        </View>

        {!data.class.isSecondary && (
          <>
            <Text style={sharedStyles.sectionTitle}>Affective Domain</Text>
            <RatingsTable
              ratings={data.ratings.filter((r) => r.category === "affective")}
            />
            <Text style={sharedStyles.sectionTitle}>Psychomotor Domain</Text>
            <RatingsTable
              ratings={data.ratings.filter((r) => r.category === "psychomotor")}
            />
          </>
        )}

        <Text style={sharedStyles.sectionTitle}>Overall Remark</Text>
        <View style={styles.remarkBox}>
          <Text>{data.summary.remark}</Text>
        </View>

        {data.class.isSecondary && data.gradingBands.length > 0 && (
          <>
            <Text style={sharedStyles.sectionTitle}>Grading Scale</Text>
            <View style={styles.legendRow}>
              {data.gradingBands.map((b) => (
                <Text key={b.grade_label} style={styles.legendItem}>
                  {b.grade_label}: {b.min_score}-{b.max_score} ({b.remark ?? "—"})
                </Text>
              ))}
            </View>
          </>
        )}

        <SignatureRow labels={["Class Teacher", "Principal / Head Teacher"]} />
      </Page>
    </Document>
  );
}
