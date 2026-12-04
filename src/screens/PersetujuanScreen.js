import { useCallback, useState } from "react";
import { Alert, Image, Linking, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Baris, Kartu, Kosong, Tombol } from "../components/ui";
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

export default function PersetujuanScreen() {
  const [data, setData] = useState({ luar: [], lembur: [] });
  const [memuat, setMemuat] = useState(true);

  const muat = useCallback(async () => {
    setMemuat(true);
    try {
      const r = await api("/persetujuan/absensi");
      if (r.success) setData(r.data);
      else Alert.alert("Gagal", r.message ?? "Tidak bisa memuat antrian");
    } catch (e) {
      Alert.alert("Kesalahan", "Gagal memuat antrian persetujuan");
    } finally {
      setMemuat(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { muat(); }, [muat]));

  const total = data.luar.length + data.lembur.length;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: warna.latar }}
      contentContainerStyle={{ paddingTop: 12, paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={memuat} onRefresh={muat} />}
    >
      {total === 0 && !memuat && <Kosong ikon="checkmark-done-outline" teks="Tidak ada yang menunggu persetujuan." />}
      {data.luar.length > 0 && (
        <Text style={{ marginHorizontal: 16, marginBottom: 8, fontWeight: "700", color: warna.teksSedang }}>
          Absen luar kantor / WFH ({data.luar.length})
        </Text>
      )}
      {data.luar.map((i) => <ItemPersetujuan key={`l${i.id}`} item={i} onSelesai={muat} />)}
      {data.lembur.length > 0 && (
        <Text style={{ marginHorizontal: 16, marginBottom: 8, fontWeight: "700", color: warna.teksSedang }}>
          Lembur ({data.lembur.length})
        </Text>
      )}
      {data.lembur.map((i) => <ItemPersetujuan key={`m${i.id}`} item={i} onSelesai={muat} />)}
    </ScrollView>
  );
}
