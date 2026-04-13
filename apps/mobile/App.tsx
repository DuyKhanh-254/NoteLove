import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>K&A mobile</Text>
      <Text style={styles.title}>Web ships first.</Text>
      <Text style={styles.copy}>
        This Expo app stays intentionally minimal until the desktop-first web experience is stable.
      </Text>
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    backgroundColor: "#e1d1c6"
  },
  eyebrow: {
    marginBottom: 12,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.8,
    textTransform: "uppercase",
    color: "#8a4d57"
  },
  title: {
    marginBottom: 8,
    fontSize: 32,
    fontWeight: "700",
    color: "#4c3428"
  },
  copy: {
    maxWidth: 360,
    fontSize: 16,
    lineHeight: 25,
    textAlign: "center",
    color: "#775f53"
  }
});
