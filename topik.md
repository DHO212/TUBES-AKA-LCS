# Topik Tugas Besar Analisis Kompleksitas Algoritma

## Judul

**Analisis Kemiripan Keanggotaan Circle Pengguna Facebook Menggunakan Algoritma Longest Common Subsequence (LCS)**

## Latar Belakang

Stanford Facebook Ego Network menyediakan data circle, yaitu kelompok sosial yang dibentuk di sekitar suatu ego network. Dua akun dapat dibandingkan dengan melihat circle mana yang mencantumkan keduanya sebagai anggota. Perbandingan ini memberi ukuran kesamaan keanggotaan kelompok sosial yang dapat dihitung secara terstruktur.

Proyek ini menggunakan Longest Common Subsequence (LCS) untuk membandingkan sekuens ID circle dua akun. Dataset `.circles` tidak menyimpan urutan waktu. Loader proyek mengurutkan ID circle secara menaik dan menghapus duplikasi sebelum membentuk sekuens. Dengan representasi tersebut, LCS setara dengan menghitung jumlah circle yang dimiliki bersama.

Penelitian ini sekaligus membandingkan biaya komputasi dua pendekatan LCS: iteratif berbasis Dynamic Programming dan rekursif naif tanpa memoization. Hasil waktu pengujian berasal dari implementasi C++ proyek.

## Rumusan Masalah

1. Berapa panjang LCS dari sekuens keanggotaan circle dua akun pada ego network yang dipilih?
2. Berapa tingkat kemiripan kedua akun menurut Dice Similarity dan Jaccard Similarity?
3. Bagaimana perbandingan waktu eksekusi LCS iteratif dan rekursif naif pada input yang sama?
4. Bagaimana batas ukuran dan batas langkah memengaruhi kelayakan menjalankan algoritma rekursif naif?

## Tujuan

1. Membentuk sekuens ID circle setiap akun dari file `.circles`.
2. Menghitung panjang LCS dengan algoritma iteratif dan rekursif naif yang tersedia pada backend C++.
3. Menyajikan Dice Similarity dan Jaccard Similarity sebagai ukuran kesamaan keanggotaan.
4. Mengukur dan membandingkan waktu eksekusi kedua algoritma menggunakan data sintetis dengan ukuran input yang sama.
5. Menampilkan hasil, validasi, dan status eksekusi secara transparan, termasuk pengujian rekursif yang dilewati karena batas keamanan.

## Dataset dan Representasi Data

Dataset yang digunakan adalah **Stanford SNAP Facebook Ego Network**. Proyek memindai file `facebook/*.circles` dan menemukan 10 ego network: `0`, `107`, `348`, `414`, `686`, `698`, `1684`, `1912`, `3437`, dan `3980`.

Setiap baris file `.circles` memuat nama circle yang diikuti ID akun anggotanya, misalnya:

```text
circle0 71 215 54 61
circle1 173 125 71
```

Pembentukan sekuens akun dilakukan sebagai berikut:

1. Membaca file `.circles` dari ego network yang dipilih.
2. Mencari baris circle yang memuat ID akun.
3. Mengambil ID circle dari nama seperti `circle0`.
4. Mengurutkan ID circle secara menaik dan menghapus duplikasi.
5. Menggunakan paling banyak sejumlah `inputSize` elemen, dengan batas 1–1.000.

Jika ukuran input lebih kecil daripada jumlah circle akun, loader memakai awalan sekuens yang telah diurutkan. Data tidak diulang.

## Metode dan Algoritma

### LCS Iteratif

Implementasi Dynamic Programming menggunakan dua baris array. Kompleksitas waktunya **O(m × n)** dan ruang tambahannya **O(n)**, dengan `m` dan `n` sebagai panjang sekuens akun A dan B.

### LCS Rekursif Naif

Implementasi rekursif membandingkan elemen terakhir kedua sekuens dan bercabang ketika elemen tidak sama. Algoritma ini tidak memakai memoization dan memiliki kompleksitas eksponensial pada kasus terburuk. Source code membatasi jumlah elemen gabungan hingga **26** dan jumlah langkah hingga **50.000.000**. Jika salah satu batas tercapai, hasil LCS normal tidak dilaporkan.

### Metrik Kemiripan

Dice Similarity dihitung dengan rumus:

```text
Dice(A,B) = 2 × LCS(A,B) / (|A| + |B|) × 100%
```

Jaccard Similarity dihitung dengan rumus:

```text
Jaccard(A,B) = |A ∩ B| / |A ∪ B| × 100%
```

Karena sekuens circle telah diurutkan dan dibuat unik, `LCS(A,B)` sama dengan banyaknya circle yang dimiliki bersama, yaitu `|A ∩ B|`. Jika kedua sekuens kosong, implementasi menetapkan kedua nilai kemiripan menjadi 0% untuk menghindari pembagian dengan nol. Ambang Dice hanya mengelompokkan nilai kemiripan.

### Benchmark

Benchmark menggunakan pasangan sekuens sintetis yang sama untuk kedua algoritma. Untuk ukuran `N`, sekuens A berisi `0..N−1`, sedangkan sekuens B berisi `N..2N−1`. Ukuran yang disarankan pada website adalah `10`, `100`, `250`, `500`, dan `1.000`.

Implementasi mengukur rata-rata **5 pengulangan iteratif** dan hingga **3 pengulangan rekursif yang selesai**. Pengujian rekursif yang dilewati ditampilkan sebagai status, bukan sebagai waktu 0 ms. Data sintetis benchmark terpisah dari data akun `.circles`.

## Batasan Penelitian

- Penelitian hanya mengukur kesamaan keanggotaan circle pada file `.circles`.
- Circle tidak memiliki urutan waktu; hasil tidak mengukur urutan perilaku temporal.
- Penelitian tidak bertujuan mendeteksi bot atau menyimpulkan perilaku akun.
- Ukuran input analisis dibatasi pada rentang 1–1.000 elemen.
- Algoritma rekursif naif dibatasi maksimal 26 elemen gabungan dan 50.000.000 langkah.
- Benchmark performa menggunakan data sintetis, bukan data akun asli.
- Ambang Dice dipakai untuk klasifikasi tingkat kemiripan, bukan untuk menetapkan label akun.

## Hasil yang Diharapkan

Website menampilkan ego network dan akun yang tersedia dari dataset, sekuens circle kedua akun, panjang setiap sekuens, panjang LCS, Dice Similarity, Jaccard Similarity, waktu komputasi C++, serta status eksekusi. Halaman benchmark menyajikan tabel dan grafik waktu hasil pengukuran backend C++.
