# UKK Backend - Sistem Manajemen Kos

Backend API untuk sistem manajemen kos yang memungkinkan owner mengelola properti kos mereka dan user (society) untuk melihat, mereview, dan menyewa kos.

## 🚀 Teknologi

- **Runtime:** Node.js + TypeScript
- **Framework:** Express.js
- **Database:** MySQL / MariaDB
- **ORM:** Prisma
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs
- **File Upload:** Multer
- **CORS:** Enabled

## 📋 Fitur Utama

### 👤 Authentication & User Management
- Register & Login (OWNER & SOCIETY)
- JWT Token Authentication
- Update Profile (nama, email, password, phone)
- Role-based Access Control

### 🏠 Manajemen Kos (OWNER)
- CRUD Kos (nama, alamat, harga, gender)
- Upload multiple gambar kos
- Kelola fasilitas kos
- Filter kos berdasarkan gender (MALE/FEMALE/ALL)
- Absolute image URLs untuk frontend

### 📝 Review & Rating
- User beri review untuk kos
- Owner balas review
- Lihat semua review untuk kos tertentu

### 📅 Booking & Sewa Kos
- User ajukan sewa kos (PENDING)
- Owner terima/tolak pengajuan (ACCEPT/REJECT)
- History booking dengan pagination & filter
- Generate invoice otomatis untuk booking yang diterima

### 🧾 Invoice System
- Generate invoice dengan nomor otomatis (INV-000001)
- Hitung durasi sewa (hari & bulan)
- Subtotal + Admin Fee (5%)
- Due date otomatis (7 hari)
- Format rupiah

## 🗂️ Struktur Database

### Models
- **User**: id, name, email, password, phone, role (OWNER/SOCIETY)
- **Kos**: id, userId, name, address, price_per_month, gender
- **KosImage**: id, kosId, file
- **KosFacility**: id, kosId, facility
- **Review**: id, kosId, userId, comment, reply
- **Book**: id, kosId, userId, start_date, end_date, status (PENDING/ACCEPT/REJECT)

## 🛠️ Setup & Installation

### Prerequisites
- Node.js (v16 atau lebih baru)
- MySQL atau MariaDB
- XAMPP (opsional, untuk MySQL lokal)

### 1. Clone Repository
```bash
git clone <repository-url>
cd ukk-be
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Buat file `.env` di root project:

```env
DATABASE_URL="mysql://root@localhost:3306/ukk_be"
JWT_SECRET="icallUstaphanie111"
PORT=3000
```

**Catatan:** 
- Ganti `root` dengan username MySQL Anda
- Tambahkan password jika ada: `mysql://root:password@localhost:3306/ukk_be`
- Ganti `ukk_be` dengan nama database yang Anda inginkan

### 4. Setup Database

#### Opsi A: Menggunakan XAMPP (MariaDB)

1. Start MySQL dari XAMPP Control Panel
2. Jika error "Column count of mysql.proc is wrong", jalankan:
```bash
sudo /Applications/XAMPP/xamppfiles/bin/mysql_upgrade -u root -p --force
/Applications/XAMPP/xamppfiles/xampp restartmysql
```

3. Buat database:
```bash
/Applications/XAMPP/xamppfiles/bin/mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS ukk_be CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

#### Opsi B: Menggunakan MySQL Native

1. Start MySQL service
2. Buat database:
```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS ukk_be CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 5. Generate Prisma Client & Migrate
```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 6. Run Development Server
```bash
npm run dev
```

Server akan berjalan di `http://localhost:3000`

### 7. Verify Server
Buka browser atau Postman:
```
GET http://localhost:3000/_health
```

Response:
```json
{
  "ok": true,
  "port": 3000,
  "publicRoutes": [...],
  "protectedRoutes": [...]
}
```

## 📡 API Endpoints

### 🔐 Authentication (base: `/auth`)
| Method | Endpoint | Auth | Body | Description |
|--------|----------|------|------|-------------|
| POST | `/auth/register` | No | { name, email, password, phone, role } | Register (OWNER/SOCIETY) |
| POST | `/auth/login` | No | { email, password } | Login & get JWT token |
| GET | `/auth/me` | Yes | - | Get profile dari token |

### 👤 User Profile (base: `/user`)
| Method | Endpoint | Auth | Body | Description |
|--------|----------|------|------|-------------|
| GET | `/user` | No | - | List semua user |
| GET | `/user/:id` | No | - | Detail user by ID |
| GET | `/user/me` | Yes | - | Lihat profil sendiri |
| PUT | `/user/update` | Yes | { name?, email?, password?, phone? } | Update profil |

### 🏠 Kos (base: `/kos`)
| Method | Endpoint | Auth | Role | Body | Description |
|--------|----------|------|------|------|-------------|
| GET | `/kos` | No | - | - | List semua kos (public) |
| GET | `/kos/filter` | No | - | ?gender=MALE\|FEMALE\|ALL | Filter kos by gender |
| GET | `/kos/:id` | No | - | - | Detail kos |
| POST | `/kos` | Yes | OWNER | form-data: name, address, price_per_month, gender, images[] | Buat kos baru |
| PUT | `/kos/:id` | Yes | OWNER | { name?, address?, price_per_month?, gender? } | Update kos |
| DELETE | `/kos/:id` | Yes | OWNER | - | Hapus kos |

### 🖼️ Kos Images (base: `/kos-image`)
| Method | Endpoint | Auth | Role | Body | Description |
|--------|----------|------|------|------|-------------|
| POST | `/kos-image/:id` | Yes | OWNER | form-data: image | Upload gambar kos |
| GET | `/kos-image/:id` | No | - | - | List gambar kos |

### 🛠️ Kos Facilities (base: `/kos-facility`)
| Method | Endpoint | Auth | Role | Body | Description |
|--------|----------|------|------|------|-------------|
| POST | `/kos-facility` | Yes | OWNER | { kosId, facility } | Tambah fasilitas |
| GET | `/kos-facility/:id` | No | - | - | List fasilitas (id=kosId) |
| PUT | `/kos-facility/:id` | Yes | OWNER | { facility } | Update fasilitas (id=facilityId) |
| DELETE | `/kos-facility/:id` | Yes | OWNER | - | Hapus fasilitas (id=facilityId) |

### ⭐ Review (base: `/review`)
| Method | Endpoint | Auth | Role | Body | Description |
|--------|----------|------|------|------|-------------|
| POST | `/review` | Yes | SOCIETY | { kosId, comment } | Beri review |
| GET | `/review/kos/:id` | No | - | - | List review kos |
| PUT | `/review/:id/reply` | Yes | OWNER | { reply } | Balas review |

### 📅 Booking (base: `/booking`)
| Method | Endpoint | Auth | Role | Query/Body | Description |
|--------|----------|------|------|-----------|-------------|
| POST | `/booking` | Yes | SOCIETY | { kosId, start_date, end_date } | Ajukan sewa kos |
| GET | `/booking/my` | Yes | SOCIETY | - | Lihat pengajuan sendiri |
| GET | `/booking/history/user` | Yes | SOCIETY | ?status=ACCEPT&page=1&limit=10 | History booking user |
| GET | `/booking/:id/invoice` | Yes | SOCIETY | - | Generate invoice |
| GET | `/booking/kos` | Yes | OWNER | - | Lihat semua pengajuan |
| PATCH | `/booking/:id/status` | Yes | OWNER | { status: "ACCEPT"\|"REJECT" } | Terima/tolak sewa |
| GET | `/booking/history/admin` | Yes | OWNER | ?status=PENDING&search=nama | History semua booking |
| DELETE | `/booking/:id` | Yes | SOCIETY | - | Hapus pengajuan |

## 📝 Contoh Request/Response

### Register User
**Request:**
```bash
POST http://localhost:3000/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "081234567890",
  "role": "SOCIETY"
}
```

**Response:**
```json
{
  "message": "Registrasi berhasil.",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "SOCIETY"
  }
}
```

### Login
**Request:**
```bash
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login berhasil",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "role": "SOCIETY",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "SOCIETY"
  }
}
```

### Get All Kos (Public)
**Request:**
```bash
GET http://localhost:3000/kos
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Kos Putri Melati",
    "address": "Jl. Merdeka No. 10",
    "price_per_month": "Rp1.500.000",
    "gender": "FEMALE",
    "images": [
      {
        "id": 1,
        "file": "/images/1234567890-kos1.jpg",
        "url": "http://localhost:3000/images/1234567890-kos1.jpg"
      }
    ],
    "facilities": [
      { "id": 1, "facility": "WiFi Gratis" },
      { "id": 2, "facility": "AC" }
    ],
    "reviews": [
      {
        "id": 1,
        "comment": "Kos nyaman dan bersih",
        "reply": "Terima kasih!"
      }
    ]
  }
]
```

### Create Booking
**Request:**
```bash
POST http://localhost:3000/booking
Authorization: Bearer <token_society>
Content-Type: application/json

{
  "kosId": 1,
  "start_date": "2025-01-15",
  "end_date": "2025-02-15"
}
```

**Response:**
```json
{
  "message": "Pengajuan sewa kos berhasil dibuat, menunggu persetujuan pemilik",
  "booking": {
    "id": 1,
    "status": "PENDING",
    "start_date": "2025-01-15T00:00:00.000Z",
    "end_date": "2025-02-15T00:00:00.000Z",
    "kos": {
      "id": 1,
      "name": "Kos Putri Melati",
      "address": "Jl. Merdeka No. 10",
      "price_per_month": 1500000
    }
  }
}
```

### Generate Invoice
**Request:**
```bash
GET http://localhost:3000/booking/1/invoice
Authorization: Bearer <token_society>
```

**Response:**
```json
{
  "message": "Invoice berhasil dibuat",
  "invoice": {
    "invoiceNumber": "INV-000001",
    "invoiceDate": "2025-11-13T...",
    "dueDate": "2025-11-20T...",
    "status": "UNPAID",
    "booking": {
      "id": 1,
      "start_date": "2025-01-15T...",
      "end_date": "2025-02-15T...",
      "duration": {
        "days": 31,
        "months": 2
      }
    },
    "pricing": {
      "price_per_month": "Rp1.500.000",
      "duration_months": 2,
      "subtotal": "Rp3.000.000",
      "admin_fee": "Rp150.000",
      "total": "Rp3.150.000",
      "total_numeric": 3150000
    }
  }
}
```

## 🔒 Authentication

Semua endpoint yang memerlukan autentikasi harus menyertakan JWT token di header:

```
Authorization: Bearer <your_jwt_token>
```

Dapatkan token dari endpoint `/auth/login`.

## 📂 Folder Structure

```
ukk-be/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
├── public/
│   └── images/               # Uploaded images
├── src/
│   ├── controllers/          # Business logic
│   │   ├── authController.ts
│   │   ├── bookController.ts
│   │   ├── kosController.ts
│   │   ├── kosFacilityController.ts
│   │   ├── kosImageController.ts
│   │   ├── reviewController.ts
│   │   └── userController.ts
│   ├── middlewares/          # Auth & role middleware
│   │   ├── authMiddleware.ts
│   │   └── roleMiddleware.ts
│   ├── routers/              # Route definitions
│   │   ├── authRouter.ts
│   │   ├── bookRouter.ts
│   │   ├── kosRouter.ts
│   │   ├── kosFacilityRouter.ts
│   │   ├── kosImageRouter.ts
│   │   ├── reviewRouter.ts
│   │   └── userRouter.ts
│   ├── global.ts             # Global config
│   └── index.ts              # Entry point
├── .env                      # Environment variables
├── package.json
├── tsconfig.json
├── API_DOCS.md              # Detailed API documentation
└── README.md                # This file
```

## 🧪 Testing

### Manual Testing dengan Postman

1. **Health Check:**
   ```
   GET http://localhost:3000/_health
   ```

2. **Register & Login:**
   - Register sebagai OWNER
   - Register sebagai SOCIETY
   - Login untuk mendapatkan token

3. **Test Public Endpoints (tanpa token):**
   ```
   GET /kos
   GET /kos/1
   GET /kos/filter?gender=FEMALE
   GET /review/kos/1
   GET /kos-facility/1
   ```

4. **Test Protected Endpoints (dengan token):**
   - Owner: Create kos, upload images, add facilities
   - Society: Create review, create booking
   - Owner: Accept/reject booking
   - Society: Generate invoice

## 🐛 Troubleshooting

### Error: "Column count of mysql.proc is wrong"
**Solusi untuk XAMPP (MariaDB):**
```bash
sudo /Applications/XAMPP/xamppfiles/bin/mysql_upgrade -u root -p --force
/Applications/XAMPP/xamppfiles/xampp restartmysql
```

### Error: "Unauthorized: Token missing"
- Pastikan request memiliki header `Authorization: Bearer <token>`
- Pastikan token didapat dari `/auth/login`
- Cek bahwa endpoint memang public (GET /kos, GET /kos/:id, dll tidak perlu token)

### Error: "PORT already in use"
**Solusi:**
1. Ubah PORT di `.env`: `PORT=3001`
2. Atau stop service yang menggunakan port 3000

### Images tidak muncul
- Pastikan folder `public/images` ada dan writable
- Cek response API sudah mengembalikan field `url` dengan absolute path
- Contoh: `"url": "http://localhost:3000/images/abc.jpg"`

## 📚 Dokumentasi Lengkap

Lihat [API_DOCS.md](./API_DOCS.md) untuk dokumentasi API yang lebih detail termasuk:
- Semua endpoint lengkap
- Contoh request/response
- Error handling
- Tips integrasi frontend

## 👥 Roles & Permissions

### OWNER
- ✅ Buat, edit, hapus kos
- ✅ Upload gambar kos
- ✅ Kelola fasilitas kos
- ✅ Balas review
- ✅ Lihat & kelola booking untuk kos miliknya
- ✅ Terima/tolak pengajuan sewa
- ✅ Lihat history semua booking (untuk kos miliknya)

### SOCIETY
- ✅ Lihat semua kos (public)
- ✅ Filter kos berdasarkan gender
- ✅ Beri review untuk kos
- ✅ Ajukan sewa kos
- ✅ Lihat status pengajuan sewa sendiri
- ✅ Generate invoice untuk booking yang diterima
- ✅ Lihat history booking sendiri

## 🚧 Development

### Run in Development Mode
```bash
npm run dev
```
Server akan auto-restart saat ada perubahan file (nodemon).

### Prisma Commands
```bash
# Generate Prisma Client setelah ubah schema
npx prisma generate

# Create migration
npx prisma migrate dev --name <migration_name>

# View database in Prisma Studio
npx prisma studio

# Reset database (HATI-HATI: hapus semua data)
npx prisma migrate reset
```

## 📄 License

MIT License

## 👨‍💻 Author

UKK Backend - Sistem Manajemen Kos

---

**Happy Coding! 🚀**
