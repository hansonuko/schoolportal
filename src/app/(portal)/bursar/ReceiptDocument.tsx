import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { Letterhead } from "@/components/documents/Letterhead";
import { SignatureRow } from "@/components/documents/SignatureLine";
import { InfoGrid } from "@/components/documents/InfoGrid";
import { sharedStyles } from "@/components/documents/pdf-styles";
import { formatNaira, nairaAmountInWords } from "@/lib/documents/number-to-words";

export interface ReceiptData {
  school: { name: string };
  student: { fullName: string; admissionNumber: string | null; passportUrl: string | null };
  feeStructure: {
    name: string;
    className: string;
    termName: string;
    sessionName: string;
  };
  items: { name: string; amount: number }[];
  isOverride: boolean;
  totalOwed: number;
  amount: number;
  outstandingBalance: number;
  reference: string;
  paidAt: string | null;
}

const styles = StyleSheet.create({
  amountBox: {
    marginTop: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#cccccc",
    backgroundColor: "#f3f4f6",
  },
  amountLabel: { fontSize: 10, color: "#555555" },
  amountValue: { fontSize: 20, fontWeight: "bold", marginTop: 4 },
  amountWords: { fontSize: 9, fontStyle: "italic", marginTop: 6, color: "#444444" },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#cccccc",
  },
});

export function ReceiptDocument({ data }: { data: ReceiptData }) {
  return (
    <Document>
      <Page size="A4" style={sharedStyles.page}>
        <Letterhead title="Official Payment Receipt" />

        <View style={[sharedStyles.infoRow, { alignItems: "flex-start" }]}>
          <View style={sharedStyles.infoTextColumn}>
            <InfoGrid
              fields={[
                { label: "Student", value: data.student.fullName },
                { label: "Admission No.", value: data.student.admissionNumber ?? "—" },
                { label: "Class", value: data.feeStructure.className },
              ]}
            />
            <InfoGrid
              fields={[
                { label: "Fee", value: data.feeStructure.name },
                {
                  label: "Session / Term",
                  value: `${data.feeStructure.sessionName} — ${data.feeStructure.termName}`,
                },
              ]}
            />
            <InfoGrid
              fields={[
                { label: "Receipt No.", value: data.reference },
                {
                  label: "Date Paid",
                  value: data.paidAt ? new Date(data.paidAt).toLocaleDateString() : "-",
                },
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

        <Text style={sharedStyles.sectionTitle}>Fee Breakdown</Text>
        {data.isOverride ? (
          <View style={sharedStyles.table}>
            <View style={sharedStyles.tr}>
              <Text style={sharedStyles.td}>Adjusted total (scholarship/discount applied)</Text>
              <Text style={sharedStyles.amountCell}>{formatNaira(data.totalOwed)}</Text>
            </View>
          </View>
        ) : (
          <View style={sharedStyles.table}>
            <View style={sharedStyles.tr}>
              <Text style={sharedStyles.th}>Item</Text>
              <Text style={sharedStyles.amountHeaderCell}>Amount</Text>
            </View>
            {data.items.map((item) => (
              <View style={sharedStyles.tr} key={item.name}>
                <Text style={sharedStyles.td}>{item.name}</Text>
                <Text style={sharedStyles.amountCell}>{formatNaira(item.amount)}</Text>
              </View>
            ))}
            <View style={sharedStyles.tr}>
              <Text style={[sharedStyles.td, { fontWeight: "bold" }]}>Total Payable</Text>
              <Text style={[sharedStyles.amountCell, { fontWeight: "bold" }]}>
                {formatNaira(data.totalOwed)}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.amountBox}>
          <Text style={styles.amountLabel}>Amount Paid This Receipt</Text>
          <Text style={styles.amountValue}>{formatNaira(Number(data.amount))}</Text>
          <Text style={styles.amountWords}>{nairaAmountInWords(Number(data.amount))}</Text>

          <View style={styles.balanceRow}>
            <Text style={sharedStyles.infoLabel}>Outstanding Balance</Text>
            <Text style={sharedStyles.infoValue}>{formatNaira(data.outstandingBalance)}</Text>
          </View>
        </View>

        <SignatureRow labels={["Received By (Bursary)", "Parent/Guardian Copy"]} />
      </Page>
    </Document>
  );
}
