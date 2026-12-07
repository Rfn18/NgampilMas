export function formatTanggal(date: string | Date | null | undefined): string {
  if (!date) return '-'
  try {
    const d = typeof date === 'string' ? new Date(date) : date
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d)
  } catch {
    return '-'
  }
}

export function formatTanggalWaktu(date: string | Date | null | undefined): string {
  if (!date) return '-'
  try {
    const d = typeof date === 'string' ? new Date(date) : date
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d)
  } catch {
    return '-'
  }
}

export function formatRupiah(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '-'
  try {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount)
  } catch {
    return '-'
  }
}

export function formatAngka(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '-'
  try {
    return new Intl.NumberFormat('id-ID').format(amount)
  } catch {
    return '-'
  }
}

export const formatDate = formatTanggal
export const formatDateTime = formatTanggalWaktu
export const formatCurrency = formatRupiah
export const formatNumber = formatAngka
