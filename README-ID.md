# KOLAM POS Android

Project ini membungkus aplikasi React menjadi APK Android menggunakan Vite dan Capacitor.

## Membuat APK melalui GitHub Actions

1. Unggah seluruh isi project ke repository GitHub pada branch `main`.
2. Buka tab **Actions** di repository.
3. Pilih workflow **Build KOLAM POS APK**.
4. Tekan **Run workflow** jika build belum berjalan otomatis.
5. Tunggu sampai proses build berstatus hijau (**Success**).
6. Buka hasil workflow dan cari bagian **Artifacts**.
7. Unduh `KOLAM-POS-APK.zip`, ekstrak, lalu instal `app-debug.apk` di HP Android.

Build dilakukan di server GitHub Actions. Android SDK tidak perlu dipasang di Termux.

## Catatan

- Workflow menggunakan Node.js 20 dan Java 17.
- APK debug cocok untuk instalasi dan pengujian langsung. Android mungkin meminta izin untuk memasang aplikasi dari sumber ini.
- Artifact GitHub Actions disimpan selama 30 hari. Unduh APK dan simpan salinannya.
- Data transaksi offline disimpan di penyimpanan aplikasi. Jangan hapus data aplikasi sebelum membuat cadangan.
- Uji fitur nota, PDF, berbagi WhatsApp, dan printer Bluetooth setelah instalasi.
