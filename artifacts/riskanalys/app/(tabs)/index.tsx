import * as Haptics from "expo-haptics";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useRiskAnalys, SavedAnalysis } from "@/context/RiskAnalysContext";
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

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("sv-SE", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HemScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { data, newAnalysis, saves, saveAnalysis, loadAnalysis, deleteSave } =
    useRiskAnalys();

  const [generating, setGenerating] = useState(false);
  const [saveModalVisible, setSaveModalVisible] = useState(false);
  const [loadModalVisible, setLoadModalVisible] = useState(false);
  const [saveName, setSaveName] = useState("");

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
  const progress = completedSections / totalSections;

  async function generatePdf() {
    setGenerating(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const html = buildPdfHtml(data);
      if (isWebPlatform) {
        const blob = new Blob([html], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        window.open(url, "_blank");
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
    } catch {
      Alert.alert("Fel", "Kunde inte generera PDF. Försök igen.");
    } finally {
      setGenerating(false);
    }
  }

  function openSaveModal() {
    const defaultName =
      data.project.projekt
        ? `${data.project.projekt}${data.project.datum ? " – " + data.project.datum : ""}`
        : "Ny riskanalys";
    setSaveName(defaultName);
    setSaveModalVisible(true);
  }

  function handleSave() {
    if (!saveName.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    saveAnalysis(saveName.trim());
    setSaveModalVisible(false);
    Alert.alert("Sparad", `"${saveName.trim()}" har sparats.`);
  }

  function handleLoad(item: SavedAnalysis) {
    Alert.alert(
      "Ladda analys",
      `Ladda "${item.name}"? Nuvarande analys ersätts.`,
      [
        { text: "Avbryt", style: "cancel" },
        {
          text: "Ladda",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            loadAnalysis(item.id);
            setLoadModalVisible(false);
          },
        },
      ],
    );
  }

  function handleDeleteSave(item: SavedAnalysis) {
    Alert.alert("Ta bort", `Ta bort "${item.name}"?`, [
      { text: "Avbryt", style: "cancel" },
      {
        text: "Ta bort",
        style: "destructive",
        onPress: () => deleteSave(item.id),
      },
    ]);
  }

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
      <View style={[styles.heroCard, { backgroundColor: colors.navy }]}>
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
                {
                  backgroundColor: colors.primary,
                  width: `${progress * 100}%` as any,
                },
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

      <View style={styles.actionRow}>
        <Pressable
          style={({ pressed }) => [
            styles.actionBtn,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
          onPress={openSaveModal}
        >
          <Ionicons name="save-outline" size={19} color={colors.text} />
          <Text style={[styles.actionBtnText, { color: colors.text }]}>Spara</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.actionBtn,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
          onPress={() => setLoadModalVisible(true)}
        >
          <Ionicons name="folder-open-outline" size={19} color={colors.text} />
          <Text style={[styles.actionBtnText, { color: colors.text }]}>
            Ladda{saves.length > 0 ? ` (${saves.length})` : ""}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.actionBtn,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
          onPress={() => {
            Alert.alert(
              "Ny riskanalys",
              "Projektdata återställs till standardvärden. Företagsinformation behålls.",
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
          <Ionicons name="add-circle-outline" size={19} color={colors.text} />
          <Text style={[styles.actionBtnText, { color: colors.text }]}>Ny</Text>
        </Pressable>
      </View>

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

      {/* ── Save modal ── */}
      <Modal
        visible={saveModalVisible}
        animationType="slide"
        presentationStyle="formSheet"
        onRequestClose={() => setSaveModalVisible(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View
            style={[
              styles.modalHeader,
              { backgroundColor: colors.card, borderBottomColor: colors.border },
            ]}
          >
            <Pressable onPress={() => setSaveModalVisible(false)}>
              <Text style={[styles.modalCancelText, { color: colors.primary }]}>
                Avbryt
              </Text>
            </Pressable>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Spara analys
            </Text>
            <Pressable onPress={handleSave}>
              <Text style={[styles.modalSaveText, { color: colors.primary }]}>
                Spara
              </Text>
            </Pressable>
          </View>
          <View style={styles.modalContent}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
              NAMN
            </Text>
            <TextInput
              style={[
                styles.fieldInput,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              value={saveName}
              onChangeText={setSaveName}
              placeholder="Analysens namn"
              placeholderTextColor={colors.mutedForeground}
              autoFocus
              selectTextOnFocus
            />
            <Text style={[styles.saveHint, { color: colors.mutedForeground }]}>
              Analysen sparas lokalt på enheten och kan laddas igen senare.
            </Text>
          </View>
        </View>
      </Modal>

      {/* ── Load modal ── */}
      <Modal
        visible={loadModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setLoadModalVisible(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View
            style={[
              styles.modalHeader,
              { backgroundColor: colors.card, borderBottomColor: colors.border },
            ]}
          >
            <View style={{ minWidth: 60 }} />
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Sparade analyser
            </Text>
            <Pressable onPress={() => setLoadModalVisible(false)}>
              <Text style={[styles.modalCancelText, { color: colors.primary }]}>
                Stäng
              </Text>
            </Pressable>
          </View>

          {saves.length === 0 ? (
            <View style={styles.emptyLoads}>
              <Ionicons
                name="folder-open-outline"
                size={52}
                color={colors.mutedForeground}
              />
              <Text style={[styles.emptyLoadsTitle, { color: colors.text }]}>
                Inga sparade analyser
              </Text>
              <Text style={[styles.emptyLoadsSub, { color: colors.mutedForeground }]}>
                Spara en analys från Hem-skärmen för att se den här.
              </Text>
            </View>
          ) : (
            <FlatList
              data={saves}
              keyExtractor={(item) => item.id}
              contentContainerStyle={[
                styles.loadList,
                { paddingBottom: insets.bottom + 24 },
              ]}
              renderItem={({ item }) => (
                <Pressable
                  style={({ pressed }) => [
                    styles.saveItem,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      opacity: pressed ? 0.9 : 1,
                    },
                  ]}
                  onPress={() => handleLoad(item)}
                >
                  <View style={styles.saveItemLeft}>
                    <View
                      style={[
                        styles.saveItemIcon,
                        { backgroundColor: colors.primary + "18" },
                      ]}
                    >
                      <Ionicons
                        name="document-text"
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                    <View style={styles.saveItemText}>
                      <Text
                        style={[styles.saveItemName, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>
                      <Text
                        style={[styles.saveItemMeta, { color: colors.mutedForeground }]}
                      >
                        {item.data.project.projekt || "Inget projekt"} •{" "}
                        {formatDate(item.savedAt)}
                      </Text>
                      <Text
                        style={[styles.saveItemRisks, { color: colors.mutedForeground }]}
                      >
                        {item.data.risks.length} risker •{" "}
                        {item.data.ppe_items.length} PPE
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    onPress={() => handleDeleteSave(item)}
                    hitSlop={10}
                    style={styles.saveDeleteBtn}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={colors.mutedForeground}
                    />
                  </Pressable>
                </Pressable>
              )}
            />
          )}
        </View>
      </Modal>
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
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 20,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    paddingVertical: 13,
    borderWidth: 1.5,
  },
  actionBtnText: {
    fontSize: 14,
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
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: { fontSize: 16, fontWeight: "600" as const },
  modalCancelText: { fontSize: 16 },
  modalSaveText: { fontSize: 16, fontWeight: "600" as const },
  modalContent: { paddingHorizontal: 16, paddingTop: 20 },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600" as const,
    letterSpacing: 0.3,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  fieldInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 16,
  },
  saveHint: {
    fontSize: 13,
    marginTop: 12,
    lineHeight: 18,
  },
  emptyLoads: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyLoadsTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
  },
  emptyLoadsSub: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  loadList: { paddingHorizontal: 16, paddingTop: 12 },
  saveItem: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  saveItemLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  saveItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  saveItemText: { flex: 1 },
  saveItemName: {
    fontSize: 15,
    fontWeight: "600" as const,
    marginBottom: 2,
  },
  saveItemMeta: {
    fontSize: 12,
    marginBottom: 2,
  },
  saveItemRisks: {
    fontSize: 12,
  },
  saveDeleteBtn: { padding: 4 },
});
