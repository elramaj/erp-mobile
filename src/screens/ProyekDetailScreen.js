import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { Alert, Image, Linking, RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Baris, Isian, Kartu, Kosong, Lencana, PilihBerkas, Tombol } from "../components/ui";
import useAttachments from "../hooks/useAttachments";
import api from "../services/api";
import { warna } from "../theme";
import { BarProgres, STATUS_PROYEK } from "./ProyekScreen";

const URUTAN_MILESTONE = ["belum", "proses", "selesai"];
const LABEL_MILESTONE = { belum: "Belum", proses: "Proses", selesai: "Selesai" };
const WARNA_MILESTONE = { belum: "abu", proses: "kuning", selesai: "hijau" };

export default function ProyekDetailScreen({ route }) {
  const { id } = route.params;
  const [p, setP] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [namaDok, setNamaDok] = useState("");
  const [kirim, setKirim] = useState(false);
  const berkas = useAttachments();

  const muat = useCallback(async () => {
    setMemuat(true);
    try {
      const r = await api(`/proyek/${id}`);
      if (r.success) setP(r.data);
      else Alert.alert("Gagal", r.message ?? "Tidak bisa memuat proyek");
    } catch (e) {
      Alert.alert("Kesalahan", "Gagal memuat proyek");
    } finally {
      setMemuat(false);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { muat(); }, [muat]));

  const ubahMilestone = async (m) => {
    const berikut = URUTAN_MILESTONE[(URUTAN_MILESTONE.indexOf(m.status) + 1) % URUTAN_MILESTONE.length];
    try {
      const r = await api(`/proyek/milestone/${m.id}`, "POST", { status: berikut });
      if (r.success) muat();
      else Alert.alert("Gagal", r.message ?? "Gagal memperbarui milestone");
    } catch (e) {
      Alert.alert("Kesalahan", "Gagal memperbarui milestone");
    }
  };

  const unggah = async () => {
    const f = berkas.attachments[0];
    if (!f) return Alert.alert("Kesalahan", "Pilih foto atau PDF dulu.");
    if (namaDok.trim().length < 2) return Alert.alert("Kesalahan", "Nama dokumen wajib diisi.");
    setKirim(true);
    try {
      const fd = new FormData();
      fd.append("nama_dokumen", namaDok.trim());
      fd.append("file", { uri: f.uri, name: f.name, type: f.mimeType });
      const r = await api(`/proyek/${id}/dokumen`, "POST", fd, true);
      if (r.success) {
        setNamaDok("");
        berkas.resetAttachments();
        Alert.alert("Berhasil", r.message);
        muat();
      } else {
        Alert.alert("Gagal", (r.errors && Object.values(r.errors)[0]?.[0]) || r.message || "Gagal mengunggah");
      }
    } catch (e) {
      Alert.alert("Kesalahan", "Gagal mengunggah dokumen");
    } finally {
      setKirim(false);
    }
  };

  if (!p) {
    return <View style={{ flex: 1, backgroundColor: warna.latar }}>{!memuat && <Kosong teks="Proyek tidak ditemukan." />}</View>;
  }
  const [labelStatus, wk] = STATUS_PROYEK[p.status] ?? [p.status, "abu"];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: warna.latar }}
      contentContainerStyle={{ paddingTop: 12, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={memuat} onRefresh={muat} />}
    >
      <Kartu>
        <Text style={{ fontSize: 17, fontWeight: "800", color: warna.teks }}>{p.nama}</Text>
        <Text style={{ color: warna.teksRedup, fontSize: 12, marginBottom: 8 }}>{[p.kode, p.klien].filter(Boolean).join(" · ")}</Text>
        <Lencana teks={labelStatus} warnaKey={wk} />
        <View style={{ marginVertical: 10 }}><BarProgres nilai={p.progress} /></View>
        <Baris label="Progres" nilai={`${p.progress}% (${p.milestone_selesai ?? 0} dari ${p.milestone_total ?? 0} milestone selesai)`} />
        {p.tanggal_mulai ? <Baris label="Mulai" nilai={p.tanggal_mulai} /> : null}
        {p.deadline ? <Baris label="Tenggat" nilai={p.deadline} /> : null}
        {p.deskripsi ? <Text style={{ marginTop: 8, color: warna.teksSedang, fontSize: 13 }}>{p.deskripsi}</Text> : null}
      </Kartu>

      <Kartu judul={`Milestone (${p.milestone.length})`} ikon="flag-outline">
        {p.milestone.length === 0 && <Text style={{ color: warna.teksRedup }}>Belum ada milestone.</Text>}
        {p.milestone.map((m) => (
          <TouchableOpacity key={m.id} onPress={() => ubahMilestone(m)} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: warna.latar }}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={{ fontWeight: "600", color: warna.teks }}>{m.judul}</Text>
              {m.target ? <Text style={{ fontSize: 12, color: warna.teksRedup }}>Target {m.target}</Text> : null}
            </View>
            <Lencana teks={LABEL_MILESTONE[m.status] ?? m.status} warnaKey={WARNA_MILESTONE[m.status] ?? "abu"} />
          </TouchableOpacity>
        ))}
        {p.milestone.length > 0 && <Text style={{ marginTop: 8, fontSize: 11, color: warna.teksRedup }}>Ketuk milestone untuk mengubah statusnya.</Text>}
      </Kartu>

      <Kartu judul={`Anggota (${p.anggota.length})`} ikon="people-outline">
        {p.anggota.map((a, i) => <Baris key={i} label={a.nama} nilai={a.peran ?? "-"} />)}
      </Kartu>

      <Kartu judul={`Dokumen (${p.dokumen.length})`} ikon="document-attach-outline">
        {p.dokumen.length === 0 && <Text style={{ color: warna.teksRedup, marginBottom: 8 }}>Belum ada dokumen.</Text>}
        {p.dokumen.map((d) => (
          <TouchableOpacity key={d.id} onPress={() => Linking.openURL(d.url)} style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8 }}>
            {d.tipe === "image" ? (
              <Image source={{ uri: d.url }} style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: warna.latar }} />
            ) : (
              <View style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: warna.bahayaMuda, alignItems: "center", justifyContent: "center" }}>
                <Ionicons name="document-text" size={22} color={warna.utama} />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "600", color: warna.teks }}>{d.nama}</Text>
              <Text style={{ fontSize: 12, color: warna.teksRedup }}>{[d.jenis, d.oleh].filter(Boolean).join(" · ")}</Text>
            </View>
          </TouchableOpacity>
        ))}
        <View style={{ borderTopWidth: 1, borderTopColor: warna.latar, marginTop: 8, paddingTop: 12 }}>
          <Isian label="Unggah dokumen baru" value={namaDok} onChangeText={setNamaDok} placeholder="Nama dokumen" />
          <PilihBerkas berkas={berkas} maks={1} izinkanPdf />
          <Tombol label="Unggah" ikon="cloud-upload-outline" loading={kirim} onPress={unggah} />
        </View>
      </Kartu>
    </ScrollView>
  );
}
