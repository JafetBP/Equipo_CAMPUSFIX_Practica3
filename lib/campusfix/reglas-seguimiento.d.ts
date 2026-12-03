import type { CambioEstado, Estado, Incidencia, Rol } from "./types"

export declare const MIN_CARACTERES_MOTIVO: number
export declare const MAX_CARACTERES_MOTIVO: number

export declare function validarReapertura(
  incidencia: Incidencia,
  rol: Rol | undefined,
  motivo: string,
): { ok: true; motivoLimpio: string } | { ok: false; error: string }

export declare function aplicarReapertura(
  incidencia: Incidencia,
  autor: string,
  motivo: string,
  fechaISO?: string,
): Incidencia

export declare function aplicarCambioEstado(
  incidencia: Incidencia,
  nuevoEstado: Estado,
  autor: string,
  nota?: string,
  interna?: boolean,
  fechaISO?: string,
): Incidencia

export declare function filtrarHistorialPorRol(
  historial: CambioEstado[],
  rol: Rol | undefined,
): CambioEstado[]
export const MIN_CARACTERES_TITULO: number
export const MAX_CARACTERES_TITULO: number

export function validarTituloIncidencia(
  titulo: string,
): { ok: true } | { ok: false; error: string }