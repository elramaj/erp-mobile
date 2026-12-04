import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useState } from "react";
import { Alert, Linking, RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Baris, Isian, Kartu, Kosong, Lencana, PilihBerkas, Segmen, Tombol } from "../components/ui";
import useAttachments from "../hooks/useAttachments";
import api from "../services/api";
import { hariIni, labelStatus, rupiah, warnaStatus } from "../services/format";
import { warna } from "../theme";

export default function ReimburseScreen() {
  const [tab, setTab] = useState("ajukan");
  const [kategori, setKategori] = useState([]);
  const [riwayat, setRiwayat] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [form, setForm] = useState({ kategori: "", tanggal_pengeluaran: hariIni(), nominal: "", keterangan: "" });
  const [kirim, setKirim] = useState(false);
  const bukti = useAttachments();

  const muat = useCallback(async () => {
    setMemuat(true);
    try {
      const [k, r] = await Promise.all([api("/reimburse/kategori"), api("/reimburse")]);
      if (k.success) setKategori(k.data);
      if (r.success) setRiwayat(r.data);
    } catch (e) {
      Alert.alert("Kesalahan", "Gagal memuat data reimburse");
    } finally {
      setMemuat(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { muat(); }, [muat]));
  useEffect(() => {
    if (!form.kategori && kategori.length) setForm((f) => ({ ...f, kategori: kategori[0].key }));
  }, [kategori]);

  const ajukan = async () => {
    const nominal = parseInt(String(form.nominal).replace(/\D/g, ""), 10);
    if (!nominal || nominal < 1) return Alert.alert("Kesalahan", "Nominal wajib diisi.");
    if (form.keterangan.trim().length < 3) return Alert.alert("Kesalahan", "Keterangan wajib diisi.");
    setKirim(true);
    try {
      const fd = new FormData();
      fd.append("kategori", form.kategori);
      fd.append("tanggal_pengeluaran", form.tanggal_pengeluaran);
      fd.append("nominal", String(nominal));
      fd.append("keterangan", form.keterangan.trim());
      const f = bukti.attachments[0];
      if (f) fd.append("bukti", { uri: f.uri, name: f.name, type: f.mimeType });
      const r = await api("/reimburse", "POST", fd, true);
      if (r.success) {
        Alert.alert("Berhasil", r.message);
        setForm({ kategori: kategori[0]?.key ?? "", tanggal_pengeluaran: hariIni(), nominal: "", keterangan: "" });
        bukti.resetAttachments();
        setTab("riwayat");
        muat();
      } else {
        Alert.alert("Gagal", (r.errors && Object.values(r.errors)[0]?.[0]) || r.message || "Gagal mengajukan");
      }
    } catch (e) {
      Alert.alert("Kesalahan", "Gagal mengajukan reimburse");
    } finally {
      setKirim(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: warna.latar }}
      contentContainerStyle={{ paddingTop: 12, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={memuat} onRefresh={muat} />}
    >
      <Segmen pilihan={[{ key: "ajukan", label: "Ajukan" }, { key: "riwayat", label: "Riwayat", jumlah: riwayat.length }]} aktif={tab} onPilih={setTab} />

      {tab === "ajukan" ? (
        <Kartu judul="Klaim baru" ikon="receipt-outline">
          <Text style={{ fontSize: 12, fontWeight: "600", color: warna.teksSedang, marginBottom: 6 }}>Kategori</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            {kategori.map((k) => (
              <TouchableOpacity
                key={k.key}
                onPress={() => setForm((f) => ({ ...f, kategori: k.key }))}
                style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: form.kategori === k.key ? warna.utama : warna.garis, backgroundColor: form.kategori === k.key ? warna.utamaMuda : "white" }}
              >
                <Text style={{ color: form.kategori === k.key ? warna.utama : warna.teksSedang, fontWeight: "600", fontSize: 13 }}>{k.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Isian label="Tanggal pengeluaran (TTTT-BB-HH)" value={form.tanggal_pengeluaran} onChangeText={(v) => setForm((f) => ({ ...f, tanggal_pengeluaran: v }))} />
          <Isian label="Nominal (Rp)" keyboardType="number-pad" value={form.nominal} onChangeText={(v) => setForm((f) => ({ ...f, nominal: v.replace(/\D/g, "") }))} placeholder="0" />
          {form.nominal ? <Text style={{ marginTop: -8, marginBottom: 10, color: warna.teksSedang, fontSize: 12 }}>{rupiah(form.nominal)}</Text> : null}
          <Isian label="Keterangan" value={form.keterangan} onChangeText={(v) => setForm((f) => ({ ...f, keterangan: v }))} placeholder="Untuk keperluan apa?" multiline style={{ height: 80, textAlignVertical: "top" }} />
          <Text style={{ fontSize: 12, fontWeight: "600", color: warna.teksSedang, marginBottom: 6 }}>Foto bukti / struk (opsional)</Text>
          <PilihBerkas berkas={bukti} maks={1} izinkanPdf />
          <Tombol label="Kirim Pengajuan" ikon="send" loading={kirim} onPress={ajukan} />
        </Kartu>
      ) : riwayat.length === 0 ? (
        <Kosong ikon="receipt-outline" teks="Belum ada klaim reimburse." />
      ) : (
        riwayat.map((r) => (
          <Kartu key={r.id}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={{ fontWeight: "700", color: warna.teks }}>{r.kategori_label}</Text>
                <Text style={{ color: warna.teksRedup, fontSize: 12 }}>{r.tanggal}</Text>
              </View>
              <Lencana teks={labelStatus(r.status)} warnaKey={warnaStatus(r.status)} />
            </View>
            <Text style={{ fontSize: 20, fontWeight: "800", color: warna.teks, marginVertical: 6 }}>{rupiah(r.nominal)}</Text>
            <Text style={{ color: warna.teksSedang, fontSize: 13 }}>{r.keterangan}</Text>
            {r.catatan ? <Baris label="Catatan" nilai={r.catatan} /> : null}
            {r.bukti_url ? (
              <TouchableOpacity onPress={() => Linking.openURL(r.bukti_url)} style={{ marginTop: 8 }}>
                <Text style={{ color: warna.utama, fontWeight: "700" }}>Lihat bukti</Text>
              </TouchableOpacity>
            ) : null}
          </Kartu>
        ))
      )}
    </ScrollView>
  );
}
