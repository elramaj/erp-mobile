import { createContext, useContext } from "react";

// Daftar izin (hak akses) milik user yang sedang login, sama dengan matriks hak akses di web.
export const IzinContext = createContext([]);
export const useIzin = () => useContext(IzinContext);
export const bisa = (daftar, izin) => Array.isArray(daftar) && daftar.includes(izin);
