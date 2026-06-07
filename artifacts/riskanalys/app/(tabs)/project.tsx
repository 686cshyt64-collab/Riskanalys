import React from "react";
import {
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { FormField } from "@/components/FormField";
import { useColors } from "@/hooks/useColors";
import { useRiskAnalys } from "@/context/RiskAnalysContext";

export default function ProjectScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { data, updateProject, setArbetsbeskrivning } = useRiskAnalys();
  const p = data.project;

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingBottom: insets.bottom + 24,
          paddingTop: Platform.OS === "web" ? 67 + 16 : 16,
        },
      ]}
    >
      <View
        style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Projektuppgifter</Text>
        <FormField
          label="Projekt"
          required
          value={p.projekt}
          onChangeText={(v) => updateProject({ projekt: v })}
          placeholder="Projektnamn"
        />
        <FormField
          label="Entreprenör"
          value={p.entreprenor}
          onChangeText={(v) => updateProject({ entreprenor: v })}
          placeholder="TOHUS AB"
        />
        <FormField
          label="Arbetsmoment"
          value={p.arbetsmoment_info}
          onChangeText={(v) => updateProject({ arbetsmoment_info: v })}
          placeholder="Installation av ventilationssystem"
        />
        <FormField
          label="Datum"
          required
          value={p.datum}
          onChangeText={(v) => updateProject({ datum: v })}
          placeholder="ÅÅÅÅ-MM-DD"
          keyboardType="numbers-and-punctuation"
        />
        <FormField
          label="Ansvarig arbetsledare"
          required
          value={p.ansvarig}
          onChangeText={(v) => updateProject({ ansvarig: v })}
          placeholder="Namn Efternamn"
          autoCapitalize="words"
        />
      </View>

      <View
        style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Arbetsbeskrivning</Text>
        <FormField
          label="Beskrivning av arbetet"
          value={data.arbetsbeskrivning}
          onChangeText={setArbetsbeskrivning}
          multiline
          numberOfLines={6}
          placeholder="Beskriv arbetet som ska utföras..."
          style={{ minHeight: 130 }}
        />
      </View>
    </KeyboardAwareScrollViewCompat>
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
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700" as const,
    marginBottom: 14,
  },
});
