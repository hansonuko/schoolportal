import { Text, View } from "@react-pdf/renderer";
import { brandingConfig } from "@/lib/branding.config";
import { hslColor, sharedStyles } from "./pdf-styles";

export function Letterhead({ title }: { title: string }) {
  const brandColor = hslColor(brandingConfig.brandColors.primary);

  return (
    <View>
      <View style={[sharedStyles.letterheadBand, { backgroundColor: brandColor }]} />
      <View style={sharedStyles.letterheadRow}>
        <View style={sharedStyles.schoolNameColumn}>
          <Text style={sharedStyles.schoolName}>{brandingConfig.schoolName}</Text>
          {brandingConfig.schoolMotto && (
            <Text style={sharedStyles.schoolMotto}>&ldquo;{brandingConfig.schoolMotto}&rdquo;</Text>
          )}
        </View>
        <View style={sharedStyles.schoolContactColumn}>
          {brandingConfig.schoolAddress && (
            <Text style={sharedStyles.schoolContact}>{brandingConfig.schoolAddress}</Text>
          )}
          {(brandingConfig.schoolPhone || brandingConfig.schoolEmail) && (
            <Text style={sharedStyles.schoolContact}>
              {[brandingConfig.schoolPhone, brandingConfig.schoolEmail].filter(Boolean).join("  •  ")}
            </Text>
          )}
        </View>
      </View>
      <Text style={sharedStyles.documentTitle}>{title}</Text>
      <View style={[sharedStyles.headerDivider, { borderBottomColor: brandColor }]} />
    </View>
  );
}
