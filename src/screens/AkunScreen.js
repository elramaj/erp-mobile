import { Alert, ScrollView, View } from "react-native";
import { Baris, Kartu, Tombol } from "../components/ui";
import { warna } from "../theme";

export default function AkunScreen({ user, onLogout }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: warna.latar }} contentContainerStyle={{ paddingTop: 12 }}>
      <Kartu judul="Akun saya" ikon="person-circle-outline">
        <Baris label="Nama" nilai={user?.name ?? "-"} />
        <Baris label="Email" nilai={user?.email ?? "-"} />
        <Baris label="Jabatan" nilai={user?.role ?? "-"} />
        <Baris label="Perusahaan" nilai={user?.company ?? "-"} />
      </Kartu>
      <View style={{ marginHorizontal: 16 }}>
        <Tombol
          label="Keluar"
          ikon="log-out-outline"
          varian="garis"
          onPress={() =>
            Alert.alert("Keluar", "Yakin ingin keluar?", [
              { text: "Batal", style: "cancel" },
              { text: "Keluar", style: "destructive", onPress: onLogout },
            ])
          }
        />
      </View>
    </ScrollView>
  );
}
