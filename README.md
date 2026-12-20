# batik

Mod **batik** untuk Claude Code: tema tampilan chat bernuansa batik sogan, dengan kain mori krem dan cokelat soga di mode terang, sogan gelap di mode gelap, aksen nila, merah mengkudu, emas soga, dan motif batik di latar. Pesan memakai huruf serif dengan kotak bergaya kain.

Tema ini tampil di aplikasi Claude desktop dan mobile. Terminal dan editor tidak menggambar tema.

## Motif

Ada dua motif latar: **kawung** (bawaan) dan **parang**. Ganti kapan saja dengan perintah:

```
/batik parang
/batik kawung
```

Ketik `/batik` saja untuk melihat motif yang sedang dipakai. Pilihan motif tersimpan dan berlaku di semua sesi.

## Instalasi

Di prompt sesi Claude Code (terminal):

```
/plugin install batik --marketplace alfisaitama/batik
```

Jawab `y` untuk menambahkan marketplace, lalu pilih scope **user** supaya tema aktif di semua sesi.

Dari shell:

```
claude plugin install batik --marketplace alfisaitama/batik
```

Di aplikasi desktop: klik **+** di samping kotak prompt, pilih **Plugins**, lalu **Add marketplace** dengan `alfisaitama/batik`, kemudian **Add plugin**.
