import { http } from '@/lib/http'
import type { LogAktivitas, LogAktivitasFilters, Paginated } from '@/types'

export async function getLogAktivitas(
  params?: LogAktivitasFilters & { page?: number; per_page?: number }
): Promise<Paginated<LogAktivitas>> {
  const response = await http.get<Paginated<LogAktivitas>>('/log-aktivitas', { params })
  return response.data
}
