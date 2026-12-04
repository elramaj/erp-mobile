import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { Alert, RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Kartu, Kosong, Lencana } from "../components/ui";
import api from "../services/api";
import { warna } from "../theme";

export const STATUS_PROYEK = {
  draft: ["Draf", "abu"],
  bola_liar: ["Bola Liar", "kuning"],
  aktif: ["Aktif", "biru"],
  selesai: ["Selesai", "hijau"],
  dibatalkan: ["Dibatalkan", "merah"],
};

export function BarProgres({ nilai }) {
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: warna.garis, overflow: "hidden" }}>
      <View style={{ height: 8, width: `${Math.max(0, Math.min(100, nilai))}%`, backgroundColor: warna.utama }} />
    </View>
  );
}

export default function ProyekScreen({ navigation }) {
  const [data, setData] = useState([]);
  const [memuat, setMemuat] = useState(true);

  const muat = useCallback(async () => {
    setMemuat(true);
    try {
      const r = await api("/proyek");
      if (r.success) setData(r.data);
      else Alert.alert("Gagal", r.message ?? "Tidak bisa memuat proyek");
    } catch (e) {
      Alert.alert("Kesalahan", "Gagal memuat proyek");
    } finally {
      setMemuat(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { muat(); }, [muat]));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: warna.latar }}
      contentContainerStyle={{ paddingTop: 12, paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={memuat} onRefresh={muat} />}
    >
      {data.length === 0 && !memuat && <Kosong ikon="briefcase-outline" teks="Belum ada proyek yang Anda ikuti." />}
      {data.map((p) => {
        const [label, wk] = STATUS_PROYEK[p.status] ?? [p.status, "abu"];
        return (
          <TouchableOpacity key={p.id} activeOpacity={0.8} onPress={() => navigation.navigate("ProyekDetail", { id: p.id, nama: p.nama })}>
            <Kartu>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={{ fontWeight: "700", fontSize: 15, color: warna.teks }}>{p.nama}</Text>
                  <Text style={{ color: warna.teksRedup, fontSize: 12 }}>{[p.kode, p.klien].filter(Boolean).join(" · ")}</Text>
                </View>
                <Lencana teks={label} warnaKey={wk} />
              </View>
              <BarProgres nilai={p.progress} />
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 6 }}>
                <Text style={{ fontSize: 12, color: warna.teksSedang }}>{p.progress}% selesai</Text>
                {p.deadline ? <Text style={{ fontSize: 12, color: warna.teksSedang }}>Tenggat {p.deadline}</Text> : null}
              </View>
            </Kartu>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
