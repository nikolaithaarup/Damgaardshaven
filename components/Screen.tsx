import { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { colors, spacing } from "../constants/theme";

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  centered?: boolean;
};

export function Screen({
  children,
  scroll = true,
  centered = false,
}: ScreenProps) {
  if (scroll) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.scrollContent,
          centered && styles.centeredScrollContent,
        ]}
      >
        <View style={styles.page}>{children}</View>
      </ScrollView>
    );
  }

  return (
    <View style={styles.fixedContainer}>
      <View style={[styles.fixedPage, centered && styles.centeredFixedPage]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 72,
  },
  centeredScrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  page: {
    width: "100%",
    maxWidth: 920,
    alignSelf: "center",
  },

  fixedContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  fixedPage: {
    flex: 1,
    width: "100%",
    maxWidth: 920,
    alignSelf: "center",
  },
  centeredFixedPage: {
    justifyContent: "center",
    padding: spacing.lg,
  },
});
