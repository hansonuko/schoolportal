import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

export interface ReceiptData {
  school: { name: string };
  student: { fullName: string };
  feeStructure: {
    name: string;
    className: string;
    termName: string;
    sessionName: string;
  };
  amount: number;
  reference: string;
  paidAt: string | null;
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
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  label: { fontSize: 9, color: "#555555" },
  value: { fontSize: 11, fontWeight: "bold" },
  amountBox: {
    marginTop: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#cccccc",
    backgroundColor: "#f3f4f6",
  },
  amountLabel: { fontSize: 10, color: "#555555" },
  amountValue: { fontSize: 20, fontWeight: "bold", marginTop: 4 },
});

export function ReceiptDocument({ data }: { data: ReceiptData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.schoolName}>{data.school.name}</Text>
          <Text style={styles.subtitle}>Payment Receipt</Text>
        </View>

        <View style={styles.row}>
          <View>
            <Text style={styles.label}>Student</Text>
            <Text style={styles.value}>{data.student.fullName}</Text>
          </View>
          <View>
            <Text style={styles.label}>Class</Text>
            <Text style={styles.value}>{data.feeStructure.className}</Text>
          </View>
        </View>

        <View style={styles.row}>
          <View>
            <Text style={styles.label}>Fee</Text>
            <Text style={styles.value}>{data.feeStructure.name}</Text>
          </View>
          <View>
            <Text style={styles.label}>Session / Term</Text>
            <Text style={styles.value}>
              {data.feeStructure.sessionName} — {data.feeStructure.termName}
            </Text>
          </View>
        </View>

        <View style={styles.row}>
          <View>
            <Text style={styles.label}>Reference</Text>
            <Text style={styles.value}>{data.reference}</Text>
          </View>
          <View>
            <Text style={styles.label}>Paid</Text>
            <Text style={styles.value}>
              {data.paidAt ? new Date(data.paidAt).toLocaleString() : "-"}
            </Text>
          </View>
        </View>

        <View style={styles.amountBox}>
          <Text style={styles.amountLabel}>Amount Paid</Text>
          <Text style={styles.amountValue}>
            ₦{Number(data.amount).toLocaleString()}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
