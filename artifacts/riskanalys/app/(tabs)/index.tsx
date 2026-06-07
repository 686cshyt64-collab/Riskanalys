import * as Haptics from "expo-haptics";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useRiskAnalys } from "@/context/RiskAnalysContext";
import { buildPdfHtml } from "@/utils/pdfTemplate";

interface SectionCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  complete: boolean;
}

function SectionCard({ icon, title, value, complete }: SectionCardProps) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.sectionCard,
        {
          backgroundColor: colors.card,
          borderColor: complete ? colors.primary + "40" : colors.border,
          borderWidth: complete ? 1.5 : 1,
        },
      ]}
    >
      <View style={styles.sectionCardLeft}>
        <View
          style={[
            styles.iconBadge,
            { backgroundColor: complete ? colors.primary + "15" : colors.muted },
          ]}
        >
          {icon}
        </View>
        <View style={styles.sectionCardText}>
          <Text style={[styles.sectionCardTitle, { color: colors.mutedForeground }]}>
            {title}
          </Text>
          <Text
            style={[styles.sectionCardValue, { color: colors.text }]}
            numberOfLines={1}
          >
            {value || "—"}
          </Text>
        </View>
      </View>
      {complete && (
        <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
      )}
    </View>
  );
}

export default function HemScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { data, newAnalysis } = useRiskAnalys();
  const [generating, setGenerating] = useState(false);

  const isWebPlatform = Platform.OS === "web";

  const completedSections = [
    !!data.company.company_name,
    !!data.project.projekt,
    !!data.arbetsbeskrivning,
    data.risks.length > 0,
    data.ppe_items.length > 0,
    !!data.sign_ansvarig,
  ].filter(Boolean).length;

  const totalSections = 6;

  async function generatePdf() {
    setGenerating(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const html = buildPdfHtml(data);
      if (isWebPlatform) {
        const blob = new Blob([html], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        window.open(url, "_blank");
        setGenerating(false);
        return;
      }
      const { uri } = await Print.printToFileAsync({ html });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/pdf",
          dialogTitle: "Spara Riskanalys PDF",
          UTI: "com.adobe.pdf",
        });
      } else {
        Alert.alert("PDF skapad", `Filen sparades till: ${uri}`);
      }
    } catch (e) {
      Alert.alert("Fel", "Kunde inte generera PDF. Försök igen.");
    } finally {
      setGenerating(false);
    }
  }

  const progress = completedSections / totalSections;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingBottom: insets.bottom + 24,
          paddingTop: Platform.OS === "web" ? 67 + 16 : 16,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.heroCard,
          {
            backgroundColor: colors.navy,
          },
        ]}
      >
        <Text style={styles.heroEyebrow}>RISKANALYS</Text>
        <Text style={styles.heroTitle}>
          {data.project.projekt || "Nytt projekt"}
        </Text>
        <Text style={styles.heroSub}>{data.company.company_name}</Text>

        <View style={styles.progressRow}>
          <View
            style={[styles.progressBar, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          >
            <View
              style={[
                styles.progressFill,
                { backgroundColor: colors.primary, width: `${progress * 100}%` as any },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {completedSections}/{totalSections} sektioner
          </Text>
        </View>
      </View>

      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
        SAMMANFATTNING
      </Text>

      <SectionCard
        icon={<MaterialCommunityIcons name="domain" size={18} color={colors.primary} />}
        title="Företag"
        value={data.company.company_name}
        complete={!!data.company.company_name}
      />
      <SectionCard
        icon={<Ionicons name="folder-outline" size={18} color={colors.primary} />}
        title="Projekt"
        value={data.project.projekt}
        complete={!!data.project.projekt && !!data.project.datum}
      />
      <SectionCard
        icon={<Ionicons name="document-text-outline" size={18} color={colors.primary} />}
        title="Arbetsbeskrivning"
        value={data.arbetsbeskrivning.slice(0, 60) + "..."}
        complete={!!data.arbetsbeskrivning}
      />
      <SectionCard
        icon={<Ionicons name="warning-outline" size={18} color={colors.primary} />}
        title="Riskbedömning"
        value={`${data.risks.length} risker identifierade`}
        complete={data.risks.length > 0}
      />
      <SectionCard
        icon={<Ionicons name="shield-checkmark-outline" size={18} color={colors.primary} />}
        title="PPE & Ansvar"
        value={`${data.ppe_items.length} skyddsutrustningar`}
        complete={data.ppe_items.length > 0}
      />
      <SectionCard
        icon={<Ionicons name="create-outline" size={18} color={colors.primary} />}
        title="Godkännande"
        value={data.sign_ansvarig || "Ej signerat"}
        complete={!!data.sign_ansvarig && !!data.sign_datum}
      />

      <Pressable
        style={({ pressed }) => [
          styles.newButton,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
        onPress={() => {
          Alert.alert(
            "Ny riskanalys",
            "Projektdata, risker och PPE återställs till standardvärden. Företagsinformation behålls.",
            [
              { text: "Avbryt", style: "cancel" },
              {
                text: "Ny analys",
                style: "destructive",
                onPress: () => {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  newAnalysis();
                },
              },
            ],
          );
        }}
      >
        <Ionicons name="add-circle-outline" size={20} color={colors.text} />
        <Text style={[styles.newButtonText, { color: colors.text }]}>Ny riskanalys</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.pdfButton,
          { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
        ]}
        onPress={generatePdf}
        disabled={generating}
        testID="generate-pdf-btn"
      >
        {generating ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <>
            <Ionicons name="document-attach" size={22} color="#fff" />
            <Text style={styles.pdfButtonText}>Generera PDF</Text>
          </>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16 },
  heroCard: {
    borderRadius: 16,
    padding: 22,
    marginBottom: 24,
  },
  heroEyebrow: {
    color: "#E8601C",
    fontSize: 11,
    fontWeight: "700" as const,
    letterSpacing: 2,
    marginBottom: 4,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800" as const,
    marginBottom: 4,
  },
  heroSub: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 14,
    marginBottom: 18,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  progressBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressText: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "600" as const,
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  sectionCard: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionCardLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionCardText: { flex: 1 },
  sectionCardTitle: {
    fontSize: 11,
    fontWeight: "600" as const,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  sectionCardValue: {
    fontSize: 14,
    fontWeight: "500" as const,
  },
  newButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 20,
    borderWidth: 1.5,
  },
  newButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
  },
  pdfButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 10,
  },
  pdfButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700" as const,
  },
});
