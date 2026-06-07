import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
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
import { Ionicons } from "@expo/vector-icons";
import { FormField } from "@/components/FormField";
import { useColors } from "@/hooks/useColors";
import { useRiskAnalys } from "@/context/RiskAnalysContext";

function ppeIcon(label: string): string {
  const l = label.toLowerCase();
  if (l.includes("handskar")) return "🧤";
  if (l.includes("glasögon")) return "🥽";
  if (l.includes("skor")) return "👢";
  if (l.includes("hörsel")) return "🎧";
  if (l.includes("kläder")) return "👕";
  return "🦺";
}

export default function PPEScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    data,
    addPPE,
    updatePPE,
    deletePPE,
    setAnsvarText,
    setSignAnsvarig,
    setSignDatum,
    setSignatureImage,
  } = useRiskAnalys();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editPPEId, setEditPPEId] = useState<string | null>(null);
  const [newLabel, setNewLabel] = useState("");

  function openAdd() {
    setNewLabel("");
    setEditPPEId(null);
    setAddModalVisible(true);
  }

  function openEdit(id: string, label: string) {
    setNewLabel(label);
    setEditPPEId(id);
    setAddModalVisible(true);
  }

  function handleSavePPE() {
    if (!newLabel.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (editPPEId) {
      updatePPE(editPPEId, newLabel);
    } else {
      addPPE(newLabel);
    }
    setAddModalVisible(false);
  }

  function confirmDeletePPE(id: string, label: string) {
    Alert.alert("Ta bort", `Ta bort "${label}"?`, [
      { text: "Avbryt", style: "cancel" },
      { text: "Ta bort", style: "destructive", onPress: () => deletePPE(id) },
    ]);
  }

  async function pickSignature() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      quality: 0.8,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const mime = asset.mimeType ?? "image/jpeg";
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setSignatureImage(asset.base64 ?? null, mime);
    }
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
      keyboardShouldPersistTaps="handled"
    >
      <View
        style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>PPE</Text>
          <Pressable
            style={({ pressed }) => [
              styles.addBtn,
              { backgroundColor: colors.primary + "18", opacity: pressed ? 0.7 : 1 },
            ]}
            onPress={openAdd}
          >
            <Ionicons name="add" size={18} color={colors.primary} />
            <Text style={[styles.addBtnText, { color: colors.primary }]}>Lägg till</Text>
          </Pressable>
        </View>

        {data.ppe_items.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Inga skyddsutrustningar ännu
          </Text>
        ) : (
          <View style={styles.ppeGrid}>
            {data.ppe_items.map((item) => (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.ppeChip,
                  {
                    backgroundColor: colors.muted,
                    borderColor: colors.border,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
                onPress={() => openEdit(item.id, item.ppe_label)}
                onLongPress={() => confirmDeletePPE(item.id, item.ppe_label)}
              >
                <Text style={styles.ppeEmoji}>{ppeIcon(item.ppe_label)}</Text>
                <Text style={[styles.ppeLabel, { color: colors.text }]} numberOfLines={2}>
                  {item.ppe_label}
                </Text>
                <Pressable
                  onPress={() => confirmDeletePPE(item.id, item.ppe_label)}
                  hitSlop={8}
                >
                  <Ionicons name="close" size={14} color={colors.mutedForeground} />
                </Pressable>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <View
        style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Ansvar</Text>
        <FormField
          label="Ansvarsbeskrivning"
          value={data.ansvar_text}
          onChangeText={setAnsvarText}
          multiline
          numberOfLines={5}
          placeholder="Beskriv ansvarsfördelningen..."
          style={{ minHeight: 110 }}
        />
      </View>

      <View
        style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Godkännande</Text>
        <FormField
          label="Ansvarig arbetsledare"
          value={data.sign_ansvarig}
          onChangeText={setSignAnsvarig}
          placeholder="Namn Efternamn"
          autoCapitalize="words"
        />
        <FormField
          label="Datum"
          value={data.sign_datum}
          onChangeText={setSignDatum}
          placeholder="ÅÅÅÅ-MM-DD"
          keyboardType="numbers-and-punctuation"
        />
        <Text
          style={[
            styles.fieldLabel,
            { color: colors.mutedForeground, marginBottom: 8 },
          ]}
        >
          SIGNATUR
        </Text>
        {data.signatureBase64 ? (
          <View style={styles.sigContainer}>
            <Image
              source={{
                uri: `data:${data.signatureMime ?? "image/png"};base64,${data.signatureBase64}`,
              }}
              style={styles.sigPreview}
              resizeMode="contain"
            />
            <View style={styles.sigButtons}>
              <Pressable
                style={({ pressed }) => [
                  styles.outlineBtn,
                  { borderColor: colors.primary, opacity: pressed ? 0.7 : 1 },
                ]}
                onPress={pickSignature}
              >
                <Ionicons name="swap-horizontal" size={16} color={colors.primary} />
                <Text style={[styles.outlineBtnText, { color: colors.primary }]}>Byt</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.outlineBtn,
                  { borderColor: colors.destructive, opacity: pressed ? 0.7 : 1 },
                ]}
                onPress={() => setSignatureImage(null, null)}
              >
                <Ionicons name="trash-outline" size={16} color={colors.destructive} />
                <Text style={[styles.outlineBtnText, { color: colors.destructive }]}>
                  Ta bort
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            style={({ pressed }) => [
              styles.sigUpload,
              {
                backgroundColor: colors.muted,
                borderColor: colors.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
            onPress={pickSignature}
          >
            <Ionicons name="create-outline" size={24} color={colors.mutedForeground} />
            <Text style={[styles.uploadHint, { color: colors.mutedForeground }]}>
              Ladda upp signatur
            </Text>
          </Pressable>
        )}
      </View>

      <Modal visible={addModalVisible} animationType="slide" presentationStyle="formSheet">
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View
            style={[
              styles.modalHeader,
              { backgroundColor: colors.card, borderBottomColor: colors.border },
            ]}
          >
            <Pressable onPress={() => setAddModalVisible(false)}>
              <Text style={[styles.modalCancelText, { color: colors.primary }]}>Avbryt</Text>
            </Pressable>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {editPPEId ? "Redigera PPE" : "Ny skyddsutrustning"}
            </Text>
            <Pressable onPress={handleSavePPE}>
              <Text style={[styles.modalSaveText, { color: colors.primary }]}>Spara</Text>
            </Pressable>
          </View>
          <View style={styles.modalContent}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
              SKYDDSUTRUSTNING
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
              value={newLabel}
              onChangeText={setNewLabel}
              placeholder="t.ex. Skyddshandskar"
              placeholderTextColor={colors.mutedForeground}
              autoFocus
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16 },
  section: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700" as const,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: "600" as const,
  },
  emptyText: {
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 12,
  },
  ppeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  ppeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  ppeEmoji: { fontSize: 16 },
  ppeLabel: {
    fontSize: 13,
    fontWeight: "500" as const,
    maxWidth: 130,
  },
  sigContainer: { alignItems: "center", gap: 12 },
  sigPreview: { width: 160, height: 70, borderRadius: 8 },
  sigButtons: { flexDirection: "row", gap: 10 },
  outlineBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  outlineBtnText: { fontSize: 13, fontWeight: "600" as const },
  sigUpload: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: 10,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  uploadHint: { fontSize: 13 },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600" as const,
    letterSpacing: 0.3,
    textTransform: "uppercase",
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
  fieldInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    marginTop: 6,
  },
});
