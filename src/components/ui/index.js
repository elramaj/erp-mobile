import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Image, Text, TextInput, TouchableOpacity, View } from "react-native";
import { bayangan, radius, warna } from "../../theme";

export function Kartu({ judul, ikon, children, style, aksen }) {
  return (
    <View
      style={[
        {
          backgroundColor: warna.kartu,
          borderRadius: radius.besar,
          padding: 16,
          marginHorizontal: 16,
          marginBottom: 12,
          ...bayangan,
        },
        aksen && { borderLeftWidth: 4, borderLeftColor: aksen },
        style,
      ]}
    >
      {judul ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 }}>
          {ikon ? <Ionicons name={ikon} size={18} color={warna.teks} /> : null}
          <Text style={{ fontSize: 15, fontWeight: "700", color: warna.teks }}>{judul}</Text>
        </View>
      ) : null}
      {children}
    </View>
  );
}

const WARNA_LENCANA = {
  hijau: [warna.suksesMuda, "#14532d"],
  kuning: [warna.peringatanMuda, "#92400e"],
  merah: [warna.bahayaMuda, "#991b1b"],
  biru: [warna.infoMuda, "#1e40af"],
  abu: ["#f3f4f6", "#4b5563"],
};

export function Lencana({ teks, warnaKey = "abu" }) {
  const [bg, fg] = WARNA_LENCANA[warnaKey] ?? WARNA_LENCANA.abu;
  return (
    <View style={{ backgroundColor: bg, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, alignSelf: "flex-start" }}>
      <Text style={{ color: fg, fontSize: 12, fontWeight: "700" }}>{teks}</Text>
    </View>
  );
}

export function Tombol({ label, onPress, ikon, varian = "utama", loading, disabled, style }) {
  const gaya = {
    utama: { bg: warna.utama, fg: "white", border: warna.utama },
    sukses: { bg: warna.sukses, fg: "white", border: warna.sukses },
    garis: { bg: "white", fg: warna.utama, border: warna.utama },
    abu: { bg: "#f3f4f6", fg: warna.teksSedang, border: "#f3f4f6" },
  }[varian];
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        {
          backgroundColor: gaya.bg,
          borderColor: gaya.border,
          borderWidth: 1,
          borderRadius: radius.sedang,
          paddingVertical: 12,
          paddingHorizontal: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={gaya.fg} />
      ) : (
        <>
          {ikon ? <Ionicons name={ikon} size={18} color={gaya.fg} /> : null}
          <Text style={{ color: gaya.fg, fontWeight: "700", fontSize: 14 }}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

export function Kosong({ ikon = "file-tray-outline", teks }) {
  return (
    <View style={{ alignItems: "center", padding: 32 }}>
      <Ionicons name={ikon} size={40} color={warna.teksRedup} />
      <Text style={{ color: warna.teksRedup, marginTop: 8, textAlign: "center" }}>{teks}</Text>
    </View>
  );
}

export function Baris({ label, nilai, warnaNilai }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 }}>
      <Text style={{ color: warna.teksSedang, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: warnaNilai ?? warna.teks, fontWeight: "600", fontSize: 13, flexShrink: 1, textAlign: "right" }}>{nilai}</Text>
    </View>
  );
}

// ---- Tambahan tahap 2 ----

export function Segmen({ pilihan, aktif, onPilih }) {
  return (
    <View style={{ flexDirection: "row", backgroundColor: "#e5e7eb", borderRadius: radius.sedang, padding: 3, marginHorizontal: 16, marginBottom: 12 }}>
      {pilihan.map((p) => {
        const dipilih = p.key === aktif;
        return (
          <TouchableOpacity
            key={p.key}
            onPress={() => onPilih(p.key)}
            style={{ flex: 1, paddingVertical: 9, borderRadius: radius.sedang - 3, alignItems: "center", backgroundColor: dipilih ? "white" : "transparent" }}
          >
            <Text style={{ fontWeight: "700", fontSize: 13, color: dipilih ? warna.utama : warna.teksSedang }}>
              {p.label}
              {p.jumlah ? `  (${p.jumlah})` : ""}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function Isian({ label, style, ...props }) {
  return (
    <View style={{ marginBottom: 12 }}>
      {label ? <Text style={{ fontSize: 12, fontWeight: "600", color: warna.teksSedang, marginBottom: 4 }}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={warna.teksRedup}
        {...props}
        style={[{ borderWidth: 1, borderColor: warna.garis, borderRadius: radius.sedang, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: warna.teks, backgroundColor: "white" }, style]}
      />
    </View>
  );
}

/** Pemilih foto/berkas. `berkas` adalah hasil useAttachments(). */
export function PilihBerkas({ berkas, maks = 1, izinkanPdf = false }) {
  const penuh = berkas.attachments.length >= maks;
  return (
    <View style={{ marginBottom: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {berkas.attachments.map((f) => (
          <TouchableOpacity key={f.id} onPress={() => berkas.removeAttachment(f.id)}>
            {f.type === "image" ? (
              <Image source={{ uri: f.uri }} style={{ width: 64, height: 64, borderRadius: 8 }} />
            ) : (
              <View style={{ width: 64, height: 64, borderRadius: 8, backgroundColor: warna.bahayaMuda, alignItems: "center", justifyContent: "center" }}>
                <Ionicons name="document-text" size={26} color={warna.utama} />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
      {!penuh && (
        <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
          <Tombol label="Kamera" ikon="camera-outline" varian="garis" onPress={berkas.pickFromCamera} style={{ flex: 1 }} />
          <Tombol label="Galeri" ikon="image-outline" varian="garis" onPress={berkas.pickFromGallery} style={{ flex: 1 }} />
          {izinkanPdf && <Tombol label="PDF" ikon="document-outline" varian="garis" onPress={berkas.pickDocument} style={{ flex: 1 }} />}
        </View>
      )}
    </View>
  );
}
