# Better Auth

Dokumen ini menjelaskan desain autentikasi menggunakan Better Auth, mencakup entity, core schema, konfigurasi, dan alur registrasi yang diproteksi.

---

## 1. Prinsip Dasar

- Better Auth menyediakan logika autentikasi secara built-in: core schema, session management, email/password, dan plugin administratif.
- Tugas pengembangan bukan menulis auth dari nol, melainkan mengonfigurasi Better Auth, meng-extend core schema (menambahkan field `role`), dan menggunakan endpoint yang sudah disediakan.
- Magic link tidak diaktifkan pada fase awal. Autentikasi menggunakan email dan password bawaan Better Auth.
- Endpoint registrasi tidak terbuka untuk publik. Hanya admin yang dapat membuat user baru, melalui Admin Plugin Better Auth.

---

## 2. Entities

### 2.1 User (extension dari tabel Better Auth)

Tabel `user` merupakan tabel inti yang disediakan Better Auth. Dokumen ini tidak mendefinisikan ulang tabel tersebut, melainkan menambahkan satu field custom, yaitu `role`.

| Field         | Tipe              | Constraint    | Keterangan                 |
| ------------- | ----------------- | ------------- | -------------------------- |
| id            | uuid              | PK            | Bawaan Better Auth         |
| email         | string            | unique        | Bawaan Better Auth         |
| name          | string            |               | Bawaan Better Auth         |
| emailVerified | boolean           | default false | Bawaan Better Auth; user buatan admin diset `true` oleh hook |
| image         | string            | nullable      | Bawaan Better Auth         |
| role          | enum(ADMIN, USER) | default USER  | Field tambahan (extension) |
| createdAt     | timestamp         |               | Bawaan Better Auth         |
| updatedAt     | timestamp         |               | Bawaan Better Auth         |

Catatan:

- Field `role` ditambahkan melalui mekanisme `additionalFields` pada konfigurasi Better Auth, sehingga ikut ter-infer pada `useSession`, `signUp.email`, dan endpoint lain yang berhubungan dengan user.
- Tabel `user` ini bukan pengganti skema Better Auth, melainkan hasil extension.

### 2.2 Core Schema Better Auth

Better Auth mewajibkan empat tabel inti berikut ada di database. Tabel-tabel ini dibuat dan dikelola oleh Better Auth, bukan didefinisikan ulang secara manual.

| Tabel          | Fungsi                                                                                       |
| -------------- | -------------------------------------------------------------------------------------------- |
| `user`         | Menyimpan identitas pengguna                                                                 |
| `session`      | Menyimpan sesi login aktif                                                                   |
| `account`      | Menyimpan metode autentikasi yang terhubung ke user (termasuk password untuk email/password) |
| `verification` | Menyimpan token verifikasi (reset password, verifikasi email, dan sejenisnya)                |

Catatan penting:

- Tabel `session`, `account`, dan `verification` adalah core schema Better Auth.
- Ketiga tabel tersebut tetap ada dan tetap dipakai walaupun magic link tidak diaktifkan, karena email/password authentication juga bergantung pada `session` dan `account`.

---

## 3. Konfigurasi Better Auth

### 3.1 Email dan Password

Fitur email dan password merupakan fitur bawaan Better Auth. Agar dapat digunakan, fitur ini harus diaktifkan secara eksplisit pada konfigurasi.

Konfigurasi minimum:

```ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
  },
});
```

Penjelasan:

- `enabled: true` mengaktifkan jalur login email dan password. Tanpa ini, sign-in dan sign-up berbasis email tidak akan berfungsi.
- `disableSignUp: true` menutup jalur pendaftaran publik. User lama tetap bisa login, tetapi tidak ada yang bisa mendaftar sendiri lewat endpoint publik.
- Pendaftaran user baru dilakukan oleh admin melalui Admin Plugin (lihat bagian 5).

### 3.2 Magic Link

Magic link tidak diaktifkan pada fase awal. Tidak ada endpoint `/auth/magic-link` dan tidak ada plugin magic link yang dipasang. Autentikasi hanya menggunakan email dan password.

### 3.3 Field Tambahan pada Tabel User

Field `role` ditambahkan ke tabel `user` menggunakan `additionalFields` pada konfigurasi Better Auth. Dengan cara ini, Better Auth tetap mempertahankan skema bawaannya, sementara aplikasi mendapatkan field tambahan yang dibutuhkan.

```ts
import { betterAuth } from "better-auth";

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "USER",
        input: false,
      },
    },
  },
});
```

Penjelasan:

- `type: "string"` dengan nilai `USER` atau `ADMIN`.
- `defaultValue: "USER"` memastikan user baru tanpa role eksplisit tetap aman.
- `input: false` mencegah user mengubah role-nya sendiri lewat endpoint sign-up atau update profile.
- Jika Admin Plugin aktif, field `role` sudah disediakan oleh plugin. Gunakan salah satu mekanisme saja: `additionalFields` **atau** Admin Plugin. Implementasi backend ini menggunakan Admin Plugin sebagai sumber field `role`.

---

## 4. Alur Autentikasi

### 4.1 Login (Email dan Password)

Login terbuka untuk semua user yang sudah terdaftar. Yang dibatasi adalah registrasi, bukan login.

Endpoint bawaan Better Auth:

| Endpoint              | Fungsi                          |
| --------------------- | ------------------------------- |
| `POST /sign-in/email` | Login dengan email dan password |
| `POST /sign-out`      | Logout                          |

Parameter minimal untuk login:

- email
- password

### 4.2 Registrasi (Terproteksi, Hanya Admin)

Registrasi tidak terbuka untuk publik. Alur yang berlaku:

1. Endpoint sign-up publik ditutup melalui `disableSignUp: true` pada konfigurasi email and password.
2. Pembuatan user baru hanya dapat dilakukan oleh user dengan role ADMIN.
3. Admin menggunakan endpoint `POST /admin/create-user` yang disediakan Admin Plugin Better Auth.

Parameter `POST /admin/create-user`:

| Field      | Tipe   | Wajib            |
| ---------- | ------ | ---------------- |
| `email`    | string | Ya               |
| `password` | string | Ya               |
| `name`     | string | Ya               |
| `role`     | string | Tidak (opsional) |

Endpoint administratif lain yang tersedia melalui Admin Plugin:

| Endpoint                       | Fungsi              | Diizinkan untuk role aplikasi |
| ------------------------------ | ------------------- | ----------------------------- |
| `POST /admin/list-users`       | Melihat daftar user | Ya                            |
| `POST /admin/set-role`         | Mengubah role user  | Ya                            |
| `POST /admin/ban-user`         | Membanned user      | Tidak                         |
| `POST /admin/unban-user`       | Membuka ban user    | Tidak                         |
| `POST /admin/remove-user`      | Menghapus user      | Tidak                         |
| `POST /admin/impersonate-user` | Impersonate user    | Tidak                         |

Dengan Admin Plugin aktif, endpoint administratif menolak user yang bukan admin.
Selain itu, role `ADMIN` aplikasi dibatasi hanya ke `user:create`, `user:list`,
`user:get`, dan `user:set-role`. Endpoint destruktif ditolak `403` agar tidak
menghapus submission/audit/katalog lewat cascade.

---

## 5. Admin Plugin

Admin Plugin merupakan plugin bawaan Better Auth yang menyediakan operasi administratif terhadap user, termasuk pembuatan user baru dan manajemen role.

Aktivasi plugin:

```ts
import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import {
  defaultStatements,
  userAc,
} from "better-auth/plugins/admin/access";

const ac = createAccessControl({ ...defaultStatements });

const ADMIN = ac.newRole({
  user: ["create", "list", "get", "set-role"],
});

const USER = ac.newRole({ ...userAc.statements });

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 8,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: { ...user, emailVerified: true },
        }),
      },
    },
  },
  plugins: [
    admin({
      ac,
      roles: { ADMIN, USER },
      defaultRole: "USER",
      adminRoles: ["ADMIN"],
    }),
  ],
});
```

Penjelasan:

- `defaultRole: "USER"` menetapkan role default untuk user baru.
- `adminRoles: ["ADMIN"]` menetapkan role yang dianggap admin, sehingga hanya user dengan role tersebut yang dapat memanggil endpoint administratif.
- Admin Plugin membutuhkan field `role` pada tabel `user`. Karena itu, field `role` wajib ada sebelum plugin diaktifkan.
- `databaseHooks.user.create.before` menetapkan `emailVerified=true` karena
  public signup mati dan akun hanya dibuat admin.
- Admin Plugin sudah menambahkan field `role` ke skema `user`. Jangan
  mendeklarasikan ulang field yang sama melalui `additionalFields` jika plugin
  aktif, karena dapat menimbulkan konflik konfigurasi.
- Better Auth secara default menggunakan role lowercase (`admin`/`user`). Agar
  konsisten dengan dokumen yang memakai `ADMIN`/`USER`, gunakan custom access
  control dan daftarkan role uppercase seperti contoh di atas.
- Role `ADMIN` sengaja tidak memakai seluruh `adminAc.statements`; hanya
  permission yang dibutuhkan untuk bootstrap user. Aksi destruktif ditolak.

---

## 6. Ringkasan Perubahan dari Draf Awal

| Poin                                 | Sebelum                                    | Sesudah                                                                                                  |
| ------------------------------------ | ------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Entity User                          | Ditulis sebagai tabel mandiri              | Extension dari tabel user bawaan Better Auth dengan field tambahan role                                  |
| Tabel session, account, verification | Disebut hanya untuk magic link dan session | Dicantumkan sebagai core schema Better Auth yang selalu ada                                              |
| Magic link                           | Ada endpoint /auth/magic-link              | Tidak diaktifkan pada fase awal                                                                          |
| Register                             | Terbuka untuk publik                       | Ditutup melalui disableSignUp: true, dan pembuatan user hanya oleh admin melalui POST /admin/create-user |
| Auth logic                           | Berpotensi ditulis dari nol                | Menggunakan fitur built-in Better Auth, cukup konfigurasi dan integrasi                                  |

---

## 7. Checklist Implementasi

1. Pastikan paket Better Auth dan Admin Plugin sudah terpasang.
2. Pastikan core schema (user, session, account, verification) sudah tersedia di database sesuai dokumentasi Better Auth.
3. Pastikan field `role` tersedia dari Admin Plugin; jangan deklarasikan ulang lewat `additionalFields`.
4. Aktifkan `emailAndPassword.enabled`.
5. Set `emailAndPassword.disableSignUp` menjadi true untuk menutup registrasi publik.
6. Aktifkan Admin Plugin dengan `adminRoles: ["ADMIN"]` dan custom access control.
7. Pastikan form atau halaman registrasi publik tidak diekspos di UI.
8. Sediakan halaman admin yang memanggil endpoint `POST /admin/create-user`.
9. Verifikasi user non-admin tidak dapat memanggil endpoint administratif dan
   role ADMIN tidak dapat memanggil endpoint destruktif.
10. Pastikan endpoint login email dan password berfungsi untuk user lama.
11. Pastikan user buatan admin memiliki `emailVerified=true`.

---

## 8. Catatan

- Better Auth menyediakan seluruh logika autentikasi secara built-in. Fokus pengembangan ada pada konfigurasi dan integrasi, bukan penulisan ulang logika auth.
- Field `role` adalah satu-satunya field custom yang ditambahkan pada fase ini.
- Magic link dapat ditambahkan pada fase berikutnya tanpa mengubah core schema, karena tabel `verification` sudah tersedia sejak awal.
