import { Tabs } from "expo-router";
import { useTranslation } from "react-i18next";

export default function TabsLayout() {
  const { t } = useTranslation();

  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{ title: t("today.title"), tabBarButtonTestID: "tab-today" }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: t("history.title"),
          tabBarButtonTestID: "tab-history",
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t("profile.title"),
          tabBarButtonTestID: "tab-profile",
        }}
      />
    </Tabs>
  );
}
