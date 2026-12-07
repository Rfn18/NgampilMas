import type { RouteRecordRaw } from 'vue-router'

export const routes: RouteRecordRaw[] = [
  // ---------- Auth ----------
  {
    path: '/',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: 'login',
        name: 'auth.login',
        component: () => import('@/views/auth/LoginView.vue'),
        meta: {
          guestOnly: true,
          title: 'Masuk',
          description: 'Masukkan akun Anda untuk melanjutkan',
        },
      },
      {
        path: 'register',
        name: 'auth.register',
        component: () => import('@/views/auth/RegisterView.vue'),
        meta: {
          guestOnly: true,
          title: 'Buat akun',
          description: 'Isi data berikut untuk mulai menggunakan aplikasi',
        },
      },
      {
        path: 'forgot-password',
        name: 'auth.forgot',
        component: () => import('@/views/auth/ForgotPasswordView.vue'),
        meta: {
          guestOnly: true,
          title: 'Lupa password',
          description: 'Masukkan email untuk menerima tautan reset',
        },
      },
      {
        path: 'reset-password/:token',
        name: 'auth.reset',
        component: () => import('@/views/auth/ResetPasswordView.vue'),
        meta: {
          guestOnly: true,
          title: 'Reset password',
          description: 'Buat password baru untuk akun Anda',
        },
      },
      {
        path: 'verify-email/:id/:hash',
        name: 'auth.verify',
        component: () => import('@/views/auth/VerifyEmailView.vue'),
        meta: {
          title: 'Verifikasi email',
          description: 'Memverifikasi alamat email Anda',
        },
      },
    ],
  },

  // ---------- Aplikasi (wajib login) ----------
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: { name: 'dashboard' },
      },

      // Semua role
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: { title: 'Dashboard' },
      },
      {
        path: 'profil',
        name: 'profil',
        component: () => import('@/views/profil/ProfilView.vue'),
        meta: { title: 'Profil' },
      },

      // Peminjam
      {
        path: 'alat',
        name: 'alat.katalog',
        component: () => import('@/views/alat/AlatKatalogView.vue'),
        meta: { title: 'Katalog Alat', roles: ['peminjam'] },
      },

      // Peminjaman
      {
        path: 'peminjaman',
        name: 'peminjaman.list',
        component: () => import('@/views/peminjaman/PeminjamanListView.vue'),
        meta: { title: 'Peminjaman' },
      },
      {
        path: 'peminjaman/baru',
        name: 'peminjaman.create',
        component: () => import('@/views/peminjaman/PeminjamanFormView.vue'),
        meta: { title: 'Ajukan Peminjaman', roles: ['peminjam', 'admin'] },
      },
      {
        path: 'peminjaman/:id',
        name: 'peminjaman.detail',
        component: () => import('@/views/peminjaman/PeminjamanDetailView.vue'),
        meta: { title: 'Detail Peminjaman' },
      },
      {
        path: 'peminjaman/:id/ubah',
        name: 'peminjaman.edit',
        component: () => import('@/views/peminjaman/PeminjamanFormView.vue'),
        meta: { title: 'Ubah Peminjaman', roles: ['admin'] },
      },

      // Petugas & admin
      {
        path: 'pengajuan',
        name: 'petugas.pengajuan',
        component: () => import('@/views/petugas/PengajuanView.vue'),
        meta: { title: 'Pengajuan', roles: ['petugas', 'admin'] },
      },
      {
        path: 'pemantauan',
        name: 'petugas.pemantauan',
        component: () => import('@/views/petugas/PemantauanView.vue'),
        meta: { title: 'Pemantauan', roles: ['petugas', 'admin'] },
      },
      {
        path: 'pengembalian',
        name: 'pengembalian.list',
        component: () => import('@/views/pengembalian/PengembalianListView.vue'),
        meta: { title: 'Pengembalian', roles: ['petugas', 'admin'] },
      },
      {
        path: 'pengembalian/baru',
        name: 'pengembalian.create',
        component: () => import('@/views/pengembalian/PengembalianFormView.vue'),
        meta: { title: 'Proses Pengembalian', roles: ['petugas', 'admin'] },
      },
      {
        path: 'laporan',
        name: 'laporan',
        component: () => import('@/views/laporan/LaporanView.vue'),
        meta: { title: 'Laporan', roles: ['petugas', 'admin'] },
      },

      // Admin
      {
        path: 'admin/kategori',
        name: 'admin.kategori',
        component: () => import('@/views/admin/KategoriView.vue'),
        meta: { title: 'Kategori', roles: ['admin'] },
      },
      {
        path: 'admin/alat',
        name: 'admin.alat',
        component: () => import('@/views/admin/AlatListView.vue'),
        meta: { title: 'Alat', roles: ['admin'] },
      },
      {
        path: 'admin/alat/baru',
        name: 'admin.alat.create',
        component: () => import('@/views/admin/AlatFormView.vue'),
        meta: { title: 'Tambah Alat', roles: ['admin'] },
      },
      {
        path: 'admin/alat/:id/ubah',
        name: 'admin.alat.edit',
        component: () => import('@/views/admin/AlatFormView.vue'),
        meta: { title: 'Ubah Alat', roles: ['admin'] },
      },
      {
        path: 'admin/users',
        name: 'admin.users',
        component: () => import('@/views/admin/UserView.vue'),
        meta: { title: 'Pengguna', roles: ['admin'] },
      },
      {
        path: 'admin/log-aktivitas',
        name: 'admin.log',
        component: () => import('@/views/admin/LogAktivitasView.vue'),
        meta: { title: 'Log Aktivitas', roles: ['admin'] },
      },
    ],
  },

  // ---------- Error ----------
  {
    path: '/403',
    name: 'forbidden',
    component: () => import('@/views/errors/ForbiddenView.vue'),
    meta: { title: 'Akses Ditolak' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'notfound',
    component: () => import('@/views/errors/NotFoundView.vue'),
    meta: { title: 'Halaman Tidak Ditemukan' },
  },
]
