# API Documentation (Ringkas)

Base URL: `http://localhost:3000` (ubah via `PORT` di `.env`)

Autentikasi gunakan header (untuk endpoint bertanda Auth = Yes):
```
Authorization: Bearer <JWT_TOKEN>
```

Format error umum:
```json
{ "message": "<deskripsi>", "error": "<detail_optional>" }
```

---

## Auth
| Method | Path | Auth | Body | Description |
|--------|------|------|------|-------------|
| POST | /auth/register | No | { name, email, password, phone, role } | Registrasi user (role: OWNER | SOCIETY) |
| POST | /auth/login | No | { email, password } | Login, dapatkan JWT |
| GET  | /auth/me | Yes | - | Ambil data user dari token |

Contoh login:
```json
{ "email": "user@example.com", "password": "pass123" }
```

---

## User
| Method | Path | Auth | Body | Description |
|--------|------|------|------|-------------|
| GET | /user | No | - | List semua user |
| GET | /user/:id | No | - | Detail user |
| PUT | /user/update | Yes | { name?, email?, password?, phone? } | Update profil sendiri |
| DELETE | /user/:id | Yes | - | Hapus user |

Catatan: Gunakan endpoint di bagian Auth untuk register/login.

---

## Kos
| Method | Path | Auth | Role | Body / Query | Description |
|--------|------|------|------|-------------|-------------|
| GET | /kos | No | - | - | List kos (termasuk gambar, fasilitas, review) |
| GET | /kos/filter | No | - | gender=MALE|FEMALE|ALL | Filter kos |
| GET | /kos/:id | No | - | - | Detail kos |
| POST | /kos | Yes | OWNER | form-data: name, address, price_per_month, gender, images[] | Buat kos |
| PUT | /kos/:id | Yes | OWNER | { name?, address?, price_per_month?, gender? } | Update kos |
| DELETE | /kos/:id | Yes | OWNER | - | Hapus kos |

Multipart contoh singkat (POST /kos):
```
name=Kos A
address=Jl. Merdeka
price_per_month=1500000
gender=MALE
images=<file>
```

---

## Kos Images
| Method | Path | Auth | Role | Body | Description |
|--------|------|------|------|------|-------------|
| POST | /kos-image/:id | Yes | OWNER | form-data: image | Upload gambar untuk kos |
| GET | /kos-image/:id | No | - | - | List gambar kos |

---

## Kos Facilities
| Method | Path | Auth | Role | Body | Description |
|--------|------|------|------|------|-------------|
| POST | /kos-facility | Yes | OWNER | { kosId, facility } | Tambah fasilitas |
| GET | /kos-facility/:id | No | - | - | List fasilitas kos (id = kosId) |
| PUT | /kos-facility/:id | Yes | OWNER | { facility } | Update fasilitas |
| DELETE | /kos-facility/:id | Yes | OWNER | - | Hapus fasilitas |

---

## Review
| Method | Path | Auth | Role | Body | Description |
|--------|------|------|------|------|-------------|
| POST | /review | Yes | SOCIETY | { kosId, comment } | Tambah review |
| GET | /review/kos/:id | No | - | - | List review kos |
| PUT | /review/:id/reply | Yes | OWNER | { reply } | Balas review |

---

## Booking (base: /booking)
| Method | Path | Auth | Role | Body / Query | Description |
|--------|------|------|------|-------------|-------------|
| POST | /booking | Yes | SOCIETY | { kosId, start_date, end_date } | Buat booking |
| GET | /booking/my | Yes | SOCIETY | - | Daftar booking user |
| GET | /booking/kos | Yes | OWNER | - | Booking untuk kos milik owner |
| PATCH | /booking/:id/status | Yes | OWNER | { status: ACCEPT|REJECT } | Ubah status booking |
| DELETE | /booking/:id | Yes | SOCIETY | - | Hapus booking sendiri |
| GET | /booking/history | Yes | OWNER | date=YYYY-MM-DD | Histori by tanggal |
| GET | /booking/history | Yes | OWNER | month=MM&year=YYYY | Histori by bulan/tahun |

---

Tips integrasi:
- Simpan token JWT dan kirim di header Authorization untuk endpoint Auth=Yes.
- Gunakan FormData untuk upload gambar (POST /kos, POST /kos-image/:id).
- Role OWNER diperlukan untuk membuat/mengelola kos, fasilitas, gambar, dan mengelola booking.
- Role SOCIETY diperlukan untuk membuat booking dan review.
