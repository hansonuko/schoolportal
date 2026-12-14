import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

export interface ReportCardData {
  school: { name: string };
  student: { fullName: string };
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
}

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 10, fontFamily: "Helvetica" },
  header: {
    marginBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: "#4F46E5",
    paddingBottom: 8,
  },
  schoolName: { fontSize: 18, fontWeight: "bold" },
  subtitle: { fontSize: 11, color: "#555555", marginTop: 2 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  infoLabel: { fontSize: 9, color: "#555555" },
  infoValue: { fontSize: 11, fontWeight: "bold" },
  table: { marginTop: 8, borderWidth: 1, borderColor: "#cccccc" },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#cccccc" },
  th: {
    flex: 1,
    padding: 4,
    fontSize: 9,
    fontWeight: "bold",
    backgroundColor: "#f3f4f6",
  },
  td: { flex: 1, padding: 4, fontSize: 9 },
  sectionTitle: { fontSize: 12, fontWeight: "bold", marginTop: 16, marginBottom: 6 },
});

function RatingsTable({
  ratings,
}: {
  ratings: { name: string; rating: string }[];
}) {
  return (
    <View style={styles.table}>
      <View style={styles.tr}>
        <Text style={styles.th}>Trait</Text>
        <Text style={styles.th}>Rating</Text>
      </View>
      {ratings.map((r) => (
        <View style={styles.tr} key={r.name}>
          <Text style={styles.td}>{r.name}</Text>
          <Text style={[styles.td, { textTransform: "capitalize" }]}>
            {r.rating}
          </Text>
        </View>
      ))}
      {ratings.length === 0 && (
        <View style={styles.tr}>
          <Text style={styles.td}>Not rated yet.</Text>
        </View>
      )}
    </View>
  );
}

export function ReportCardDocument({ data }: { data: ReportCardData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.schoolName}>{data.school.name}</Text>
          <Text style={styles.subtitle}>Student Report Card</Text>
        </View>

        <View style={styles.infoRow}>
          <View>
            <Text style={styles.infoLabel}>Student</Text>
            <Text style={styles.infoValue}>{data.student.fullName}</Text>
          </View>
          <View>
            <Text style={styles.infoLabel}>Class</Text>
            <Text style={styles.infoValue}>
              {data.class.name}
              {data.stream ? ` (${data.stream})` : ""}
            </Text>
          </View>
          <View>
            <Text style={styles.infoLabel}>Session</Text>
            <Text style={styles.infoValue}>{data.session.name}</Text>
          </View>
          <View>
            <Text style={styles.infoLabel}>Term</Text>
            <Text style={styles.infoValue}>{data.term.name}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Academic Performance</Text>
        <View style={styles.table}>
          <View style={styles.tr}>
            <Text style={styles.th}>Subject</Text>
            <Text style={styles.th}>CA1</Text>
            <Text style={styles.th}>CA2</Text>
            <Text style={styles.th}>Exam</Text>
            <Text style={styles.th}>Total</Text>
            {data.class.isSecondary && <Text style={styles.th}>Grade</Text>}
            {data.class.isSecondary && <Text style={styles.th}>Remark</Text>}
          </View>
          {data.subjects.map((s) => (
            <View style={styles.tr} key={s.name}>
              <Text style={styles.td}>{s.name}</Text>
              <Text style={styles.td}>{s.ca1 ?? "-"}</Text>
              <Text style={styles.td}>{s.ca2 ?? "-"}</Text>
              <Text style={styles.td}>{s.exam ?? "-"}</Text>
              <Text style={styles.td}>{s.total ?? "-"}</Text>
              {data.class.isSecondary && (
                <Text style={styles.td}>{s.grade ?? "-"}</Text>
              )}
              {data.class.isSecondary && (
                <Text style={styles.td}>{s.remark ?? "-"}</Text>
              )}
            </View>
          ))}
          {data.subjects.length === 0 && (
            <View style={styles.tr}>
              <Text style={styles.td}>No scores recorded for this term yet.</Text>
            </View>
          )}
        </View>

        {!data.class.isSecondary && (
          <>
            <Text style={styles.sectionTitle}>Affective Domain</Text>
            <RatingsTable
              ratings={data.ratings.filter((r) => r.category === "affective")}
            />
            <Text style={styles.sectionTitle}>Psychomotor Domain</Text>
            <RatingsTable
              ratings={data.ratings.filter((r) => r.category === "psychomotor")}
            />
          </>
        )}
      </Page>
    </Document>
  );
}
