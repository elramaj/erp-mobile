import { useCallback, useState } from "react";
import { Alert, Image, Linking, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Baris, Kartu, Kosong, Segmen, Tombol } from "../components/ui";
import { bisa, useIzin } from "../hooks/useIzin";
import { rupiah } from "../services/format";
import api from "../services/api";
import { warna } from "../theme";

function ItemPersetujuan({ item, onSelesai }) {
  const [catatan, setCatatan] = useState("");
  const [menit, setMenit] = useState(String(item.lembur_menit || ""));
  const [kirim, setKirim] = useState(false);

  const putuskan = async (setuju) => {
    if (!setuju && catatan.trim().length < 3) {
      Alert.alert("Catatan wajib", "Isi catatan bila menolak.");
      return;
    }
    setKirim(true);
    try {
      const body = { keputusan: setuju ? "setuju" : "tolak", catatan };
      if (item.jenis === "lembur" && menit !== "") body.menit = parseInt(menit, 10);
      const r = await api(`/persetujuan/absensi/${item.jenis}/${item.id}`, "POST", body);
      if (r.success) onSelesai();
      else Alert.alert("Gagal", r.message ?? "Gagal menyimpan keputusan");
    } catch (e) {
      Alert.alert("Kesalahan", "Gagal menyimpan keputusan");
    } finally {
      setKirim(false);
    }
  };

  return (
    <Kartu aksen={item.jenis === "lembur" ? warna.info : warna.peringatan}>
      <Text style={{ fontWeight: "700", fontSize: 15, color: warna.teks }}>{item.karyawan}</Text>
      <Baris label="Tanggal" nilai={item.tanggal} />
      {item.jenis === "luar" ? (
        <>
          <Baris label="Tipe" nilai={item.tipe === "wfh" ? "WFH" : "Luar kantor"} />
          <Baris label="Jam masuk" nilai={item.jam_masuk ?? "-"} />
          {item.jarak_meter != null && <Baris label="Jarak dari kantor" nilai={`${item.jarak_meter} m`} />}
        </>
      ) : (
        <>
          <Baris label="Pulang" nilai={item.jam_keluar ?? "-"} />
          <Baris label="Lembur terdeteksi" nilai={`${item.lembur_menit} menit`} />
        </>
      )}
      <Text style={{ color: warna.teksSedang, fontSize: 13, marginVertical: 6 }}>Alasan: {item.alasan || "-"}</Text>
      {item.jenis === "lembur" && item.bukti?.length > 0 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
          {item.bukti.map((url, i) => (
            <TouchableOpacity key={i} onPress={() => Linking.openURL(url)}>
              <Image source={{ uri: url }} style={{ width: 72, height: 72, borderRadius: 8, backgroundColor: warna.latar }} />
            </TouchableOpacity>
          ))}
        </View>
      )}
      {item.jenis === "lembur" && (
        <TextInput
          value={menit}
          onChangeText={setMenit}
          keyboardType="number-pad"
          placeholder="Menit disetujui"
          style={{ borderWidth: 1, borderColor: warna.garis, borderRadius: 8, padding: 8, marginBottom: 8 }}
        />
      )}
      <TextInput
        value={catatan}
        onChangeText={setCatatan}
        placeholder="Catatan (wajib bila menolak)"
        style={{ borderWidth: 1, borderColor: warna.garis, borderRadius: 8, padding: 8, marginBottom: 10 }}
      />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Tombol label="Tolak" varian="garis" onPress={() => putuskan(false)} disabled={kirim} style={{ flex: 1 }} />
        <Tombol label="Setujui" varian="sukses" onPress={() => putuskan(true)} loading={kirim} style={{ flex: 1 }} />
      </View>
    </Kartu>
  );
}

// Formulir keputusan umum (izin dan reimburse): catatan + tolak/setujui.
function KeputusanForm({ endpoint, onSelesai }) {
  const [catatan, setCatatan] = useState("");
  const [kirim, setKirim] = useState(false);
  const [galat, setGalat] = useState("");

  const putuskan = async (setuju) => {
    if (!setuju && catatan.trim().length < 3) {
      setGalat("Catatan wajib diisi bila menolak.");
      return Alert.alert("Catatan wajib", "Isi catatan bila menolak.");
    }
    setGalat("");
    setKirim(true);
    try {
      const r = await api(endpoint, "POST", { keputusan: setuju ? "setuju" : "tolak", catatan });
      if (r.success) onSelesai();
      else Alert.alert("Gagal", r.message ?? "Gagal menyimpan keputusan");
    } catch (e) {
      Alert.alert("Kesalahan", "Gagal menyimpan keputusan");
    } finally {
      setKirim(false);
    }
  };

  return (
    <>
      <TextInput
        value={catatan}
        onChangeText={(v) => { setCatatan(v); if (galat) setGalat(""); }}
        placeholder="Catatan (wajib bila menolak)"
        style={{ borderWidth: 1, borderColor: galat ? warna.bahaya : warna.garis, borderRadius: 8, padding: 8, marginTop: 10, marginBottom: galat ? 4 : 10 }}
      />
      {galat ? <Text style={{ color: warna.bahaya, fontSize: 12, marginBottom: 8 }}>{galat}</Text> : null}
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Tombol label="Tolak" varian="garis" onPress={() => putuskan(false)} disabled={kirim} style={{ flex: 1 }} />
        <Tombol label="Setujui" varian="sukses" onPress={() => putuskan(true)} loading={kirim} style={{ flex: 1 }} />
      </View>
    </>
  );
}

const LABEL_JENIS_IZIN = { izin: "Izin", sakit: "Sakit", cuti: "Cuti", dinas_luar: "Dinas Luar" };

function ItemIzin({ item, onSelesai }) {
  return (
    <Kartu aksen={warna.peringatan}>
      <Text style={{ fontWeight: "700", fontSize: 15, color: warna.teks }}>{item.karyawan}</Text>
      <Baris label="Jenis" nilai={LABEL_JENIS_IZIN[item.jenis] ?? item.jenis} />
      <Baris label="Tanggal" nilai={item.tanggal_mulai === item.tanggal_selesai ? item.tanggal_mulai : `${item.tanggal_mulai} s/d ${item.tanggal_selesai}`} />
      <Text style={{ color: warna.teksSedang, fontSize: 13, marginTop: 4 }}>Alasan: {item.alasan || "-"}</Text>
      {item.attachments?.length > 0 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
          {item.attachments.map((a, i) => (
            <TouchableOpacity key={i} onPress={() => Linking.openURL(a.url)}>
              {a.file_type === "image" ? (
                <Image source={{ uri: a.url }} style={{ width: 72, height: 72, borderRadius: 8, backgroundColor: warna.latar }} />
              ) : (
                <Text style={{ color: warna.utama, fontWeight: "700" }}>{a.file_name}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
      <KeputusanForm endpoint={`/persetujuan/izin/${item.id}`} onSelesai={onSelesai} />
    </Kartu>
  );
}

function ItemReimburse({ item, onSelesai }) {
  return (
    <Kartu aksen={warna.info}>
      <Text style={{ fontWeight: "700", fontSize: 15, color: warna.teks }}>{item.karyawan}</Text>
      <Baris label="Kategori" nilai={item.kategori_label} />
      <Baris label="Tanggal" nilai={item.tanggal} />
      <Text style={{ fontSize: 22, fontWeight: "800", color: warna.teks, marginVertical: 4 }}>{rupiah(item.nominal)}</Text>
      <Text style={{ color: warna.teksSedang, fontSize: 13 }}>{item.keterangan}</Text>
      {item.bukti_url ? (
        <TouchableOpacity onPress={() => Linking.openURL(item.bukti_url)} style={{ marginTop: 8 }}>
          <Text style={{ color: warna.utama, fontWeight: "700" }}>Lihat bukti</Text>
        </TouchableOpacity>
      ) : null}
      <KeputusanForm endpoint={`/persetujuan/reimburse/${item.id}`} onSelesai={onSelesai} />
    </Kartu>
  );
}

export default function PersetujuanScreen() {
  const izin = useIzin();
  const tabs = [
    bisa(izin, "absensi.setujui") && { key: "absensi", label: "Absensi" },
    bisa(izin, "izin.review") && { key: "izin", label: "Izin" },
    bisa(izin, "reimburse.review") && { key: "reimburse", label: "Reimburse" },
  ].filter(Boolean);

  const [aktif, setAktif] = useState(tabs[0]?.key ?? "absensi");
  const [data, setData] = useState({ absensi: { luar: [], lembur: [] }, izin: [], reimburse: [] });
  const [memuat, setMemuat] = useState(true);

  const muat = useCallback(async () => {
    setMemuat(true);
    try {
      const baru = { absensi: { luar: [], lembur: [] }, izin: [], reimburse: [] };
      const [a, i, r] = await Promise.all([
        bisa(izin, "absensi.setujui") ? api("/persetujuan/absensi") : null,
        bisa(izin, "izin.review") ? api("/persetujuan/izin") : null,
        bisa(izin, "reimburse.review") ? api("/persetujuan/reimburse") : null,
      ]);
      if (a?.success) baru.absensi = a.data;
      if (i?.success) baru.izin = i.data;
      if (r?.success) baru.reimburse = r.data;
      setData(baru);
    } catch (e) {
      Alert.alert("Kesalahan", "Gagal memuat antrian persetujuan");
    } finally {
      setMemuat(false);
    }
  }, [izin]);

  useFocusEffect(useCallback(() => { muat(); }, [muat]));

  const jumlah = { absensi: data.absensi.luar.length + data.absensi.lembur.length, izin: data.izin.length, reimburse: data.reimburse.length };
  const kosong = !memuat && jumlah[aktif] === 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: warna.latar }}
      contentContainerStyle={{ paddingTop: 12, paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={memuat} onRefresh={muat} />}
    >
      {tabs.length > 1 && <Segmen pilihan={tabs.map((t) => ({ ...t, jumlah: jumlah[t.key] }))} aktif={aktif} onPilih={setAktif} />}
      {kosong && <Kosong ikon="checkmark-done-outline" teks="Tidak ada yang menunggu persetujuan." />}

      {aktif === "absensi" && (
        <>
          {data.absensi.luar.length > 0 && (
            <Text style={{ marginHorizontal: 16, marginBottom: 8, fontWeight: "700", color: warna.teksSedang }}>
              Absen luar kantor / WFH ({data.absensi.luar.length})
            </Text>
          )}
          {data.absensi.luar.map((i) => <ItemPersetujuan key={`l${i.id}`} item={i} onSelesai={muat} />)}
          {data.absensi.lembur.length > 0 && (
            <Text style={{ marginHorizontal: 16, marginBottom: 8, fontWeight: "700", color: warna.teksSedang }}>
              Lembur ({data.absensi.lembur.length})
            </Text>
          )}
          {data.absensi.lembur.map((i) => <ItemPersetujuan key={`m${i.id}`} item={i} onSelesai={muat} />)}
        </>
      )}
      {aktif === "izin" && data.izin.map((i) => <ItemIzin key={i.id} item={i} onSelesai={muat} />)}
      {aktif === "reimburse" && data.reimburse.map((i) => <ItemReimburse key={i.id} item={i} onSelesai={muat} />)}
    </ScrollView>
  );
}
