# TODO - Diagnosis & Perbaikan White Screen React

## Langkah 1: Konfirmasi error Console
- [ ] Ambil dan tempel pesan error paling atas dari tab Console browser

## Langkah 2: Isolasi komponen di `src/App.jsx`
- [ ] Comment-out `<MessageButton />` dan reload
- [ ] Jika masih putih: lanjut comment-out `<Counter />`
- [ ] Lanjut comment-out `<StudentCard />` dan `<Header />`

## Langkah 3: Pastikan file komponen tidak kosong + ada `export default`
- [x] Perbaiki `src/components/MessageButton.jsx` (pastikan kode valid & `export default`)

## Langkah 4: Pastikan import case-sensitive
- [ ] Cek import path di `App.jsx` dan semua komponen (huruf besar-kecil sesuai nama file)

## Langkah 5: Validasi entry point
- [x] `src/main.jsx` sudah benar memanggil `<App />` ke `#root`

## Langkah 6: Testing
- [ ] Jalankan dev server, reload, dan pastikan layar tampil normal

