import { Text, View } from "@react-pdf/renderer";
import { sharedStyles } from "./pdf-styles";

export function SignatureLine({ label, width }: { label: string; width: string }) {
  return (
    <View style={[sharedStyles.signatureBlock, { width }]}>
      <View style={sharedStyles.signatureLine} />
      <Text style={sharedStyles.signatureLabel}>{label}</Text>
    </View>
  );
}

export function SignatureRow({ labels }: { labels: string[] }) {
  const width = `${Math.floor(90 / labels.length)}%`;
  return (
    <View style={sharedStyles.signatureRow}>
      {labels.map((label) => (
        <SignatureLine key={label} label={label} width={width} />
      ))}
    </View>
  );
}
