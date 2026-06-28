import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "../constants/theme";

export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTintColor: colors.greenDark,
          headerTitleStyle: {
            fontWeight: "900",
          },
          headerBackTitle: "Back",
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            headerShown: false,
            title: "Damgaardshaven",
          }}
        />
        <Stack.Screen
          name="plants"
          options={{
            title: "Plants",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="tasks"
          options={{
            title: "Monthly tasks",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="map"
          options={{
            title: "Garden map",
            headerBackTitle: "Back",
          }}
        />
      </Stack>

      <StatusBar style="dark" />
    </>
  );
}
