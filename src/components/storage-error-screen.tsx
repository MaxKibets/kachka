import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

/** Shown instead of the app when the database cannot be migrated on start. */
export function StorageErrorScreen() {
  const { t } = useTranslation();

  return (
    <View style={styles.container} testID="storage-error-screen">
      <Text style={styles.message}>{t("storageError.body")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  message: {
    textAlign: "center",
  },
});
