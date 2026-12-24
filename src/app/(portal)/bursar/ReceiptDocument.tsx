import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { Letterhead } from "@/components/documents/Letterhead";
import { SignatureRow } from "@/components/documents/SignatureLine";
import { sharedStyles } from "@/components/documents/pdf-styles";
import { nairaAmountInWords } from "@/lib/documents/number-to-words";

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
                <Text style={sharedStyles.infoLabel}>Class</Text>
                <Text style={sharedStyles.infoValue}>{data.feeStructure.className}</Text>
              </View>
            </View>
            <View style={sharedStyles.infoRow}>
              <View>
                <Text style={sharedStyles.infoLabel}>Fee</Text>
                <Text style={sharedStyles.infoValue}>{data.feeStructure.name}</Text>
              </View>
              <View>
                <Text style={sharedStyles.infoLabel}>Session / Term</Text>
                <Text style={sharedStyles.infoValue}>
                  {data.feeStructure.sessionName} — {data.feeStructure.termName}
                </Text>
              </View>
            </View>
            <View style={sharedStyles.infoRow}>
              <View>
                <Text style={sharedStyles.infoLabel}>Receipt No.</Text>
                <Text style={sharedStyles.infoValue}>{data.reference}</Text>
              </View>
              <View>
                <Text style={sharedStyles.infoLabel}>Date Paid</Text>
                <Text style={sharedStyles.infoValue}>
                  {data.paidAt ? new Date(data.paidAt).toLocaleDateString() : "-"}
                </Text>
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

        <Text style={sharedStyles.sectionTitle}>Fee Breakdown</Text>
        {data.isOverride ? (
          <View style={sharedStyles.table}>
            <View style={sharedStyles.tr}>
              <Text style={sharedStyles.td}>Adjusted total (scholarship/discount applied)</Text>
              <Text style={[sharedStyles.td, { flex: 0, width: 90, textAlign: "right" }]}>
                ₦{data.totalOwed.toLocaleString()}
              </Text>
            </View>
          </View>
        ) : (
          <View style={sharedStyles.table}>
            <View style={sharedStyles.tr}>
              <Text style={sharedStyles.th}>Item</Text>
              <Text style={[sharedStyles.th, { flex: 0, width: 90, textAlign: "right" }]}>Amount</Text>
            </View>
            {data.items.map((item) => (
              <View style={sharedStyles.tr} key={item.name}>
                <Text style={sharedStyles.td}>{item.name}</Text>
                <Text style={[sharedStyles.td, { flex: 0, width: 90, textAlign: "right" }]}>
                  ₦{item.amount.toLocaleString()}
                </Text>
              </View>
            ))}
            <View style={sharedStyles.tr}>
              <Text style={[sharedStyles.td, { fontWeight: "bold" }]}>Total Payable</Text>
              <Text
                style={[sharedStyles.td, { flex: 0, width: 90, textAlign: "right", fontWeight: "bold" }]}
              >
                ₦{data.totalOwed.toLocaleString()}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.amountBox}>
          <Text style={styles.amountLabel}>Amount Paid This Receipt</Text>
          <Text style={styles.amountValue}>₦{Number(data.amount).toLocaleString()}</Text>
          <Text style={styles.amountWords}>{nairaAmountInWords(Number(data.amount))}</Text>

          <View style={styles.balanceRow}>
            <Text style={sharedStyles.infoLabel}>Outstanding Balance</Text>
            <Text style={sharedStyles.infoValue}>₦{data.outstandingBalance.toLocaleString()}</Text>
          </View>
        </View>

        <SignatureRow labels={["Received By (Bursary)", "Parent/Guardian Copy"]} />
      </Page>
    </Document>
  );
}
