import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { getGardens } from "../services/garden";

export default function Home() {
  const [gardens, setGardens] = useState<any[]>([]);

  useEffect(() => {
    getGardens().then(setGardens);
  }, []);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text>🌱 Damgaardshaven</Text>

      {gardens.map((garden) => (
        <Text key={garden.id}>{garden.name}</Text>
      ))}
    </View>
  );
}
