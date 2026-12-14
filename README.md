# SHIPLABEL

Dua menu kerja untuk kiriman KOL:

- **Print**: paste alamat dari WhatsApp, drop file export TS / IO / SI. Nama KOL dicocokkan ke nota, asuransi dihitung dari harga SRP barang di file TS, lalu label dicetak di A5 (3 alamat per lembar) atau thermal label (1 alamat per lembar, mendatar).
- **Track**: drop file Laporan Resi CSS JNE. Resi dicocokkan ke nota yang sudah diupload di Print, lalu bisa disalin atau dikirim ke spreadsheet REPORT KOL.

Data nota, alamat dan resi disimpan di browser pengguna, tidak di repo ini.

- `index.html`: aplikasi (dibangun dari `src/` dengan `python3 src/build.py`)
- `lama.html`: versi sebelumnya
- `apps-script/ReportKol.gs`: skrip untuk tombol "Kirim ke Google Sheet"
