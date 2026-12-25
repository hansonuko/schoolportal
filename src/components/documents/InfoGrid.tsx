import { Text, View } from "@react-pdf/renderer";
import { sharedStyles } from "./pdf-styles";

export interface InfoField {
  label: string;
  value: string;
}

// Every printable document repeats this "N label/value fields across a row"
// pattern. Plain auto-width children under justifyContent:"space-between"
// (the original approach, inlined separately in every document) never
// shrinks or wraps a long value — it just overflows the row, which is what
// ran values past the page margin and under the passport photo column
// beside it. Giving each field an explicit width (same per-count technique
// SignatureRow already uses for signature blocks) forces react-pdf to wrap
// long text inside its own field instead of overflowing it.
export function InfoGrid({ fields }: { fields: InfoField[] }) {
  const width = `${Math.floor(100 / fields.length) - 2}%`;
  return (
    <View style={sharedStyles.infoRow}>
      {fields.map((f) => (
        <View key={f.label} style={{ width }}>
          <Text style={sharedStyles.infoLabel}>{f.label}</Text>
          <Text style={sharedStyles.infoValue}>{f.value}</Text>
        </View>
      ))}
    </View>
  );
}
