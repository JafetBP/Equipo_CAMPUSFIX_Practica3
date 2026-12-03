/**
 * Reglas de dominio para el seguimiento de incidencias en CAMPUSFIX.
 * - HU-01 (RF-017, RN-004, CA-008): Solicitud de reapertura por el rol Alumno.
 * - HU-02 (RNF-004, RN-007, CA-012): Aislamiento de notas internas por rol.
 */

export const MIN_CARACTERES_MOTIVO = 10
export const MAX_CARACTERES_MOTIVO = 200

/**
 * Valida si una incidencia puede ser reabierta por el usuario actual.
 * @param {import("./types").Incidencia} incidencia
 * @param {import("./types").Rol | undefined} rol
 * @param {string} motivo
 * @returns {{ ok: true, motivoLimpio: string } | { ok: false, error: string }}
 */
export function validarReapertura(incidencia, rol, motivo) {
  if (rol !== "Alumno") {
    return {
      ok: false,
      error: "Solo el rol Alumno puede solicitar la reapertura de una incidencia.",
    }
  }

  if (incidencia.estado !== "Resuelto") {
    return {
      ok: false,
      error: "Solo se pueden reabrir incidencias que se encuentren en estado Resuelto.",
    }
  }

  const motivoLimpio = (motivo ?? "").trim()
  if (motivoLimpio.length === 0) {
    return {
      ok: false,
      error: "Debes indicar el motivo por el cual solicitas la reapertura.",
    }
  }

  if (motivoLimpio.length < MIN_CARACTERES_MOTIVO) {
    return {
      ok: false,
      error: `El motivo de reapertura debe tener al menos ${MIN_CARACTERES_MOTIVO} caracteres.`,
    }
  }

  if (motivoLimpio.length > MAX_CARACTERES_MOTIVO) {
    return {
      ok: false,
      error: `El motivo de reapertura no puede exceder ${MAX_CARACTERES_MOTIVO} caracteres.`,
    }
  }

  return { ok: true, motivoLimpio }
}

/**
 * Aplica la reapertura de una incidencia resuelta, devolviéndola a estado "Pendiente".
 * @param {import("./types").Incidencia} incidencia
 * @param {string} autor
 * @param {string} motivo
 * @param {string} [fechaISO]
 * @returns {import("./types").Incidencia}
 */
export function aplicarReapertura(incidencia, autor, motivo, fechaISO = new Date().toISOString()) {
  const motivoLimpio = motivo.trim()
  return {
    ...incidencia,
    estado: "Pendiente",
    historial: [
      ...incidencia.historial,
      {
        estado: "Pendiente",
        fecha: fechaISO,
        autor,
        nota: motivoLimpio,
        interna: false,
        esReapertura: true,
      },
    ],
  }
}

/**
 * Aplica una actualización de estado y/o nota de seguimiento realizada por un técnico.
 * @param {import("./types").Incidencia} incidencia
 * @param {import("./types").Estado} nuevoEstado
 * @param {string} autor
 * @param {string} [nota]
 * @param {boolean} [interna]
 * @param {string} [fechaISO]
 * @returns {import("./types").Incidencia}
 */
export function aplicarCambioEstado(
  incidencia,
  nuevoEstado,
  autor,
  nota,
  interna = false,
  fechaISO = new Date().toISOString(),
) {
  const notaLimpia = nota?.trim() || undefined
  if (incidencia.estado === nuevoEstado && !notaLimpia) {
    return incidencia
  }

  return {
    ...incidencia,
    estado: nuevoEstado,
    historial: [
      ...incidencia.historial,
      {
        estado: nuevoEstado,
        fecha: fechaISO,
        autor,
        nota: notaLimpia,
        ...(notaLimpia && interna ? { interna: true } : {}),
      },
    ],
  }
}

/**
 * Filtra el historial de atención según el rol del usuario activo (RNF-004 / RN-007).
 * - El rol Técnico visualiza todas las entradas y notas internas.
 * - El rol Alumno no visualiza notas marcadas como internas; si una entrada interna
 *   no implicó un cambio real de estado respecto al paso previo, se omite por completo.
 * @param {import("./types").CambioEstado[]} historial
 * @param {import("./types").Rol | undefined} rol
 * @returns {import("./types").CambioEstado[]}
 */
export function filtrarHistorialPorRol(historial, rol) {
  if (rol === "Técnico") {
    return historial
  }

  const visible = []
  let estadoPrevio = null

  for (const entrada of historial) {
    const cambioRealDeEstado = estadoPrevio === null || entrada.estado !== estadoPrevio

    if (entrada.interna) {
      if (cambioRealDeEstado) {
        const { nota: _notaOculta, interna: _internaOculta, ...entradaPublica } = entrada
        visible.push(entradaPublica)
      }
    } else {
      visible.push(entrada)
    }

    estadoPrevio = entrada.estado
  }

  return visible
}
export const MIN_CARACTERES_TITULO = 5
export const MAX_CARACTERES_TITULO = 100

/**
 * Valida que el título de una incidencia cumpla con la longitud mínima requerida (SC-01).
 * @param {string} titulo
 * @returns {{ ok: true } | { ok: false, error: string }}
 */
export function validarTituloIncidencia(titulo) {
  const limpio = (titulo ?? "").trim()
  if (limpio.length === 0) {
    return { ok: false, error: "Escribe un título que resuma la incidencia." }
  }
  if (limpio.length < MIN_CARACTERES_TITULO) {
    return {
      ok: false,
      error: `El título debe tener al menos ${MIN_CARACTERES_TITULO} caracteres.`,
    }
  }
  return { ok: true }
}