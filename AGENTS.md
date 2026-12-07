# ATURAN UTAMA PENGEMBANGAN

## UI dan Komponen
- UI memakai komponen shadcn-vue. Sebelum menulis elemen UI, cek apakah shadcn-vue menyediakannya (https://www.shadcn-vue.com/docs/components); kalau ada dan belum terpasang: `npx shadcn-vue@latest add <nama>`. Jangan menulis ulang.
- Dilarang memakai `<button>`, `<input>`, `<select>`, `<textarea>`, `<table>`, atau modal/overlay buatan sendiri di luar `components/ui/`. Dilarang mengedit `components/ui/*`.
- Error input memakai atribut `aria-invalid`, bukan class manual `border-destructive`.

## Keamanan dan Data
- Tanpa `v-html` untuk data dari server.
- Jangan menyimpan token atau data user di localStorage/sessionStorage (sesi memakai cookie).

## Kontrak Backend
- Kontrak backend WAJIB dibaca, bukan ditebak: untuk setiap resource baca `routes/api.php`, Controller, Resource, Form Request, dan model-nya (nama kolom, rule validasi, filter yang didukung, bentuk respons, aturan role).
- Jika kontrak tidak jelas atau backend perlu diubah, JANGAN ubah backend; laporkan.
- Frontend hanya UX untuk pembatasan role; keamanan sebenarnya di backend.

## Struktur Proyek
- Jangan install paket di luar yang disebut.
- Jangan menambah folder baru di luar struktur yang sudah ada.
- Bahasa UI: Indonesia.
- Tanpa `any` di TypeScript.
