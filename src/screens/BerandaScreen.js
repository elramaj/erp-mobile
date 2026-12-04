import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Baris, Kartu, Lencana } from "../components/ui";
import { bisa, useIzin } from "../hooks/useIzin";
import api from "../services/api";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { warna } from "../theme";

export default function BerandaScreen({ user, navigation }) {
  const izin = useIzin();
  const insets = useSafeAreaInsets();
  const [absensi, setAbsensi] = useState(null);
  const [antrian, setAntrian] = useState(null);
  const [memuat, setMemuat] = useState(true);

  const muat = useCallback(async () => {
    setMemuat(true);
    try {
      const r = await api("/absensi/status");
      if (r.success) setAbsensi(r.absensi);
      const [pa, pi, pr] = await Promise.all([
        bisa(izin, "absensi.setujui") ? api("/persetujuan/absensi") : null,
        bisa(izin, "izin.review") ? api("/persetujuan/izin") : null,
        bisa(izin, "reimburse.review") ? api("/persetujuan/reimburse") : null,
      ]);
      if (pa || pi || pr) {
        setAntrian(
          (pa?.success ? pa.data.luar.length + pa.data.lembur.length : 0) +
            (pi?.success ? pi.data.length : 0) +
            (pr?.success ? pr.data.length : 0),
        );
      }
    } catch (e) {
      // diam: beranda hanya ringkasan
    } finally {
      setMemuat(false);
    }
  }, [izin]);

  useFocusEffect(useCallback(() => { muat(); }, [muat]));

  const sapa = () => {
    const j = new Date().getHours();
    return j < 11 ? "Selamat pagi" : j < 15 ? "Selamat siang" : j < 18 ? "Selamat sore" : "Selamat malam";
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: warna.latar }}
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={memuat} onRefresh={muat} />}
    >
      <View style={{ backgroundColor: warna.utama, paddingHorizontal: 20, paddingTop: insets.top + 16, paddingBottom: 36, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, marginBottom: -20 }}>
        <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 13 }}>{sapa()},</Text>
        <Text style={{ color: "white", fontSize: 22, fontWeight: "800" }}>{user?.name}</Text>
        <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, marginTop: 2 }}>{user?.company ?? "-"} · {user?.role ?? ""}</Text>
      </View>

      <Kartu judul="Absensi hari ini" ikon="time-outline" style={{ marginTop: 8 }}>
        {absensi ? (
          <>
            <Baris label="Masuk" nilai={absensi.jam_masuk ?? "-"} warnaNilai={warna.sukses} />
            <Baris label="Pulang" nilai={absensi.jam_keluar ?? "Belum absen pulang"} />
            <View style={{ marginTop: 6, flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
              <Lencana teks={absensi.status === "terlambat" ? "Terlambat" : "Hadir"} warnaKey={absensi.status === "terlambat" ? "kuning" : "hijau"} />
              {absensi.status_persetujuan === "menunggu" && <Lencana teks="Menunggu persetujuan" warnaKey="kuning" />}
              {absensi.lembur_status === "terdeteksi" && <Lencana teks="Lembur belum diajukan" warnaKey="biru" />}
            </View>
          </>
        ) : (
          <Text style={{ color: warna.teksSedang }}>Belum absen hari ini.</Text>
        )}
        <TouchableOpacity onPress={() => navigation.navigate("Absensi")} style={{ marginTop: 12, flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Text style={{ color: warna.utama, fontWeight: "700" }}>Buka Absensi</Text>
          <Ionicons name="chevron-forward" size={16} color={warna.utama} />
        </TouchableOpacity>
      </Kartu>

      <Kartu judul="Pintasan" ikon="apps-outline">
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          {[
            ["Izin", "document-text-outline", () => navigation.navigate("Lainnya", { screen: "Izin" })],
            ["Reimburse", "receipt-outline", () => navigation.navigate("Lainnya", { screen: "Reimburse" })],
            ["Proyek", "briefcase-outline", () => navigation.navigate("Lainnya", { screen: "Proyek" })],
          ].map(([label, ikon, aksi]) => (
            <TouchableOpacity key={label} onPress={aksi} activeOpacity={0.7} style={{ alignItems: "center", flex: 1 }}>
              <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: warna.utamaMuda, alignItems: "center", justifyContent: "center", marginBottom: 6 }}>
                <Ionicons name={ikon} size={22} color={warna.utama} />
              </View>
              <Text style={{ fontSize: 12, fontWeight: "600", color: warna.teksSedang }}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Kartu>

      {antrian !== null && (
        <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate("Persetujuan")}>
          <Kartu aksen={antrian > 0 ? warna.peringatan : warna.sukses}>
            <Text style={{ fontWeight: "700", color: warna.teks }}>Menunggu persetujuan Anda</Text>
            <Text style={{ fontSize: 28, fontWeight: "800", color: antrian > 0 ? warna.peringatan : warna.sukses }}>{antrian}</Text>
          </Kartu>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}
