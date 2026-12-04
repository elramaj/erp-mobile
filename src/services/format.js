// Format angka rupiah tanpa Intl (tidak selalu tersedia di mesin JS HP): 1500000 -> "Rp 1.500.000"
export const rupiah = (n) => "Rp " + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const hariIni = () => {
  const d = new Date();
  const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const warnaStatus = (s) => ({ pending: "kuning", disetujui: "hijau", ditolak: "merah", dibatalkan: "abu" }[s] ?? "abu");
export const labelStatus = (s) => ({ pending: "Menunggu", disetujui: "Disetujui", ditolak: "Ditolak", dibatalkan: "Dibatalkan" }[s] ?? s);
