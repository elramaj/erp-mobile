import { Ionicons } from "@expo/vector-icons";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Kartu, Tombol } from "../components/ui";
import { warna } from "../theme";

function Baris({ ikon, judul, deskripsi, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 }}>
      <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: warna.utamaMuda, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name={ikon} size={20} color={warna.utama} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: "700", color: warna.teks }}>{judul}</Text>
        <Text style={{ fontSize: 12, color: warna.teksRedup }}>{deskripsi}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={warna.teksRedup} />
    </TouchableOpacity>
  );
}

export default function LainnyaScreen({ navigation, onLogout }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: warna.latar }} contentContainerStyle={{ paddingTop: 12 }}>
      <Kartu>
        <Baris ikon="document-text-outline" judul="Izin / Cuti" deskripsi="Ajukan izin, sakit, cuti, dinas luar" onPress={() => navigation.navigate("Izin")} />
        <Baris ikon="receipt-outline" judul="Reimburse" deskripsi="Ajukan klaim dan lihat riwayat" onPress={() => navigation.navigate("Reimburse")} />
        <Baris ikon="briefcase-outline" judul="Proyek" deskripsi="Progres, milestone, dan dokumen" onPress={() => navigation.navigate("Proyek")} />
        <Baris ikon="person-circle-outline" judul="Akun saya" deskripsi="Profil dan keluar" onPress={() => navigation.navigate("Akun")} />
      </Kartu>
      <View style={{ marginHorizontal: 16, marginTop: 4 }}>
        <Tombol
          label="Keluar"
          ikon="log-out-outline"
          varian="garis"
          onPress={() => Alert.alert("Keluar", "Yakin ingin keluar?", [{ text: "Batal", style: "cancel" }, { text: "Keluar", style: "destructive", onPress: onLogout }])}
        />
      </View>
    </ScrollView>
  );
}
