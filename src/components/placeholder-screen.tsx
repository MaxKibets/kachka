import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";

type PlaceholderScreenProps = {
  testID: string;
};

/** Stand-in body for a tab whose real screen is not built yet. */
export function PlaceholderScreen({ testID }: PlaceholderScreenProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container} testID={testID}>
      <Text>{t("placeholder.body")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
