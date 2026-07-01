# SLTI Library App

Sistem Manajemen Perpustakaan (Library Management System) yang dibangun untuk memenuhi tugas praktikum Pemrograman Berorientasi Platform. Aplikasi ini memungkinkan admin untuk mengelola koleksi buku, mengunggah sampul buku, dan mengelola profil pengguna dengan sistem autentikasi yang aman.

## 🚀 Tech Stack
Aplikasi ini dibangun menggunakan teknologi berikut:

**Backend:**
* Node.js & Express.js
* MongoDB (Mongoose)
* JWT (JSON Web Token) untuk Autentikasi
* Multer untuk unggah berkas gambar

**Frontend:**
* React.js
* Vite
* Axios untuk komunikasi API

## 📋 Fitur Utama
* **Autentikasi:** Login admin dengan sistem enkripsi password (bcrypt) dan proteksi rute berbasis token JWT.
* **Manajemen Buku (CRUD):** Tambah, lihat, dan kelola koleksi buku perpustakaan.
* **Upload Gambar:** Dukungan unggah sampul buku secara lokal melalui API.
* **Profil Admin:** Informasi profil pengguna yang dinamis berdasarkan sesi login.

## 🛠️ Cara Menjalankan Aplikasi

Pastikan kamu sudah menginstal [Node.js](https://nodejs.org/) dan [MongoDB](https://www.mongodb.com/) di komputer kamu.

### 1. Instalasi
Clone repositori ini:
```bash
git clone [https://github.com/johanes-dotcom/slti-library-app.git](https://github.com/johanes-dotcom/slti-library-app.git)
cd slti-library-app
