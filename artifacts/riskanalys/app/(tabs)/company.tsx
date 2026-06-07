import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import React from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { FormField } from "@/components/FormField";
import { useColors } from "@/hooks/useColors";
import { useRiskAnalys } from "@/context/RiskAnalysContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function CompanyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { data, updateCompany } = useRiskAnalys();
  const c = data.company;

  async function pickLogo() {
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
      updateCompany({ logoBase64: asset.base64 ?? null, logoMime: mime });
    }
  }

  function removeLogo() {
    Alert.alert("Ta bort logotyp", "Är du säker?", [
      { text: "Avbryt", style: "cancel" },
      {
        text: "Ta bort",
        style: "destructive",
        onPress: () => updateCompany({ logoBase64: null, logoMime: null }),
      },
    ]);
  }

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
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Logotyp</Text>
        {c.logoBase64 ? (
          <View style={styles.logoContainer}>
            <Image
              source={{ uri: `data:${c.logoMime ?? "image/png"};base64,${c.logoBase64}` }}
              style={styles.logoPreview}
              resizeMode="contain"
            />
            <View style={styles.logoButtons}>
              <Pressable
                style={({ pressed }) => [
                  styles.outlineBtn,
                  { borderColor: colors.primary, opacity: pressed ? 0.7 : 1 },
                ]}
                onPress={pickLogo}
              >
                <Ionicons name="swap-horizontal" size={16} color={colors.primary} />
                <Text style={[styles.outlineBtnText, { color: colors.primary }]}>Byt</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.outlineBtn,
                  { borderColor: colors.destructive, opacity: pressed ? 0.7 : 1 },
                ]}
                onPress={removeLogo}
              >
                <Ionicons name="trash-outline" size={16} color={colors.destructive} />
                <Text style={[styles.outlineBtnText, { color: colors.destructive }]}>Ta bort</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            style={({ pressed }) => [
              styles.logoUpload,
              {
                backgroundColor: colors.muted,
                borderColor: colors.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
            onPress={pickLogo}
          >
            <Ionicons name="image-outline" size={28} color={colors.mutedForeground} />
            <Text style={[styles.uploadHint, { color: colors.mutedForeground }]}>
              Ladda upp logotyp
            </Text>
          </Pressable>
        )}
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Företagsinformation</Text>
        <FormField
          label="Företagsnamn"
          required
          value={c.company_name}
          onChangeText={(v) => updateCompany({ company_name: v })}
          placeholder="TOHUS AB"
        />
        <FormField
          label="Undertitel / tagline"
          value={c.company_tagline}
          onChangeText={(v) => updateCompany({ company_tagline: v })}
          placeholder="VVS bolag"
        />
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Kontaktuppgifter</Text>
        <FormField
          label="Webbplats"
          value={c.website}
          onChangeText={(v) => updateCompany({ website: v })}
          placeholder="www.tohus.se"
          keyboardType="url"
          autoCapitalize="none"
        />
        <FormField
          label="Telefon"
          value={c.phone}
          onChangeText={(v) => updateCompany({ phone: v })}
          placeholder="073-253 15 10"
          keyboardType="phone-pad"
        />
        <FormField
          label="E-post"
          value={c.email}
          onChangeText={(v) => updateCompany({ email: v })}
          placeholder="info@foretag.se"
          keyboardType="email-address"
          autoCapitalize="none"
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
  logoContainer: { alignItems: "center", gap: 12 },
  logoPreview: {
    width: 140,
    height: 80,
    borderRadius: 8,
  },
  logoButtons: { flexDirection: "row", gap: 10 },
  outlineBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  outlineBtnText: {
    fontSize: 13,
    fontWeight: "600" as const,
  },
  logoUpload: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: 10,
    height: 90,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  uploadHint: {
    fontSize: 13,
  },
});
