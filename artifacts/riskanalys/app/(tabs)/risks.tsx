import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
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
import { Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useRiskAnalys, RiskRow } from "@/context/RiskAnalysContext";

interface RiskModalProps {
  visible: boolean;
  initial: Partial<RiskRow>;
  onSave: (row: Omit<RiskRow, "id">) => void;
  onClose: () => void;
}

function RiskModal({ visible, initial, onSave, onClose }: RiskModalProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [arbetsmoment, setArbetsmoment] = useState(initial.arbetsmoment ?? "");
  const [risk, setRisk] = useState(initial.risk ?? "");
  const [konsekvens, setKonsekvens] = useState(initial.konsekvens ?? "");
  const [skyddsatgard, setSkyddsatgard] = useState(initial.skyddsatgard ?? "");

  function handleSave() {
    if (!arbetsmoment.trim()) {
      Alert.alert("Obligatoriskt", "Ange arbetsmoment.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSave({ arbetsmoment, risk, konsekvens, skyddsatgard });
    onClose();
  }

  const inputStyle = {
    backgroundColor: colors.background,
    borderColor: colors.border,
    color: colors.text,
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.modalHeader,
            { backgroundColor: colors.card, borderBottomColor: colors.border },
          ]}
        >
          <Pressable onPress={onClose} style={styles.modalCancel}>
            <Text style={[styles.modalCancelText, { color: colors.primary }]}>Avbryt</Text>
          </Pressable>
          <Text style={[styles.modalTitle, { color: colors.text }]}>
            {initial.arbetsmoment ? "Redigera risk" : "Ny risk"}
          </Text>
          <Pressable onPress={handleSave} style={styles.modalSave}>
            <Text style={[styles.modalSaveText, { color: colors.primary }]}>Spara</Text>
          </Pressable>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[
            styles.modalContent,
            { paddingBottom: insets.bottom + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <ModalField
            label="Arbetsmoment *"
            value={arbetsmoment}
            onChangeText={setArbetsmoment}
            placeholder="t.ex. Arbete från ställning"
            colors={colors}
            inputStyle={inputStyle}
          />
          <ModalField
            label="Risk"
            value={risk}
            onChangeText={setRisk}
            placeholder="t.ex. Fall från höjd"
            colors={colors}
            inputStyle={inputStyle}
          />
          <ModalField
            label="Konsekvens"
            value={konsekvens}
            onChangeText={setKonsekvens}
            placeholder="t.ex. Personskada"
            colors={colors}
            inputStyle={inputStyle}
          />
          <ModalField
            label="Skyddsåtgärd"
            value={skyddsatgard}
            onChangeText={setSkyddsatgard}
            placeholder="Beskriv skyddsåtgärden..."
            multiline
            colors={colors}
            inputStyle={inputStyle}
          />
        </ScrollView>
      </View>
    </Modal>
  );
}

function ModalField({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  colors,
  inputStyle,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder: string;
  multiline?: boolean;
  colors: ReturnType<typeof useColors>;
  inputStyle: object;
}) {
  return (
    <View style={styles.modalField}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <TextInput
        style={[styles.fieldInput, inputStyle, multiline && styles.fieldMultiline]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
      />
    </View>
  );
}

export default function RisksScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { data, addRisk, updateRisk, deleteRisk } = useRiskAnalys();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRisk, setEditingRisk] = useState<RiskRow | null>(null);

  function openNew() {
    setEditingRisk(null);
    setModalVisible(true);
  }

  function openEdit(risk: RiskRow) {
    setEditingRisk(risk);
    setModalVisible(true);
  }

  function handleSave(row: Omit<RiskRow, "id">) {
    if (editingRisk) {
      updateRisk(editingRisk.id, row);
    } else {
      addRisk(row);
    }
  }

  function confirmDelete(id: string, label: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Ta bort risk", `Ta bort "${label}"?`, [
      { text: "Avbryt", style: "cancel" },
      {
        text: "Ta bort",
        style: "destructive",
        onPress: () => deleteRisk(id),
      },
    ]);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={data.risks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingBottom: insets.bottom + 80,
            paddingTop: Platform.OS === "web" ? 67 + 16 : 16,
          },
        ]}
        scrollEnabled={!!data.risks.length}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="warning-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Inga risker ännu
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              Lägg till risker med knappen nedan
            </Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <Pressable
            style={({ pressed }) => [
              styles.riskCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                opacity: pressed ? 0.92 : 1,
              },
            ]}
            onPress={() => openEdit(item)}
          >
            <View style={styles.riskCardHeader}>
              <View
                style={[
                  styles.riskNumber,
                  { backgroundColor: colors.primary + "18" },
                ]}
              >
                <Text style={[styles.riskNumberText, { color: colors.primary }]}>
                  {index + 1}
                </Text>
              </View>
              <Text
                style={[styles.riskArbetsmoment, { color: colors.text }]}
                numberOfLines={1}
              >
                {item.arbetsmoment}
              </Text>
              <Pressable
                onPress={() => confirmDelete(item.id, item.arbetsmoment)}
                hitSlop={10}
              >
                <Ionicons name="trash-outline" size={18} color={colors.mutedForeground} />
              </Pressable>
            </View>

            <View style={styles.riskMeta}>
              {item.risk ? (
                <View style={styles.riskBadge}>
                  <View
                    style={[
                      styles.riskBadgeDot,
                      { backgroundColor: "#F59E0B" },
                    ]}
                  />
                  <Text style={[styles.riskBadgeText, { color: colors.mutedForeground }]}>
                    {item.risk}
                  </Text>
                </View>
              ) : null}
              {item.konsekvens ? (
                <View style={styles.riskBadge}>
                  <View
                    style={[styles.riskBadgeDot, { backgroundColor: "#EF4444" }]}
                  />
                  <Text style={[styles.riskBadgeText, { color: colors.mutedForeground }]}>
                    {item.konsekvens}
                  </Text>
                </View>
              ) : null}
            </View>

            {item.skyddsatgard ? (
              <Text
                style={[styles.riskSkydds, { color: colors.mutedForeground }]}
                numberOfLines={2}
              >
                {item.skyddsatgard}
              </Text>
            ) : null}
          </Pressable>
        )}
      />

      <View
        style={[
          styles.fabContainer,
          { paddingBottom: insets.bottom + 12 },
        ]}
      >
        <Pressable
          style={({ pressed }) => [
            styles.fab,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
          onPress={openNew}
          testID="add-risk-btn"
        >
          <Ionicons name="add" size={26} color="#fff" />
          <Text style={styles.fabText}>Lägg till risk</Text>
        </Pressable>
      </View>

      <RiskModal
        visible={modalVisible}
        initial={editingRisk ?? {}}
        onSave={handleSave}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { paddingHorizontal: 16 },
  emptyState: {
    alignItems: "center",
    paddingTop: 80,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  riskCard: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    gap: 8,
  },
  riskCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  riskNumber: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  riskNumberText: {
    fontSize: 13,
    fontWeight: "700" as const,
  },
  riskArbetsmoment: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600" as const,
  },
  riskMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  riskBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  riskBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  riskBadgeText: {
    fontSize: 12,
  },
  riskSkydds: {
    fontSize: 12,
    lineHeight: 18,
  },
  fabContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  fab: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 14,
  },
  fabText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600" as const,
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
  modalTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
  },
  modalCancel: { minWidth: 60 },
  modalCancelText: { fontSize: 16 },
  modalSave: { minWidth: 60, alignItems: "flex-end" },
  modalSaveText: { fontSize: 16, fontWeight: "600" as const },
  modalContent: { paddingHorizontal: 16, paddingTop: 20 },
  modalField: { marginBottom: 16 },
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
    fontSize: 15,
  },
  fieldMultiline: {
    minHeight: 100,
    paddingTop: 11,
    textAlignVertical: "top",
  },
});
