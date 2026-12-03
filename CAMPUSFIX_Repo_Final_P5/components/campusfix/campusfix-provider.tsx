"use client"

import { createContext, useCallback, useContext, useMemo, useState } from "react"
import { INCIDENCIAS_INICIALES } from "@/lib/campusfix/datos-iniciales"
import {
  aplicarCambioEstado,
  aplicarReapertura,
  validarReapertura,
} from "@/lib/campusfix/reglas-seguimiento.mjs"
import type { Estado, Incidencia, Usuario } from "@/lib/campusfix/types"

export type NuevaIncidencia = Pick<
  Incidencia,
  "titulo" | "descripcion" | "edificio" | "ubicacion" | "categoria" | "prioridad"
>

export type ResultadoReapertura = { ok: true } | { ok: false; error: string }

interface CampusFixContextValue {
  usuario: Usuario | null
  iniciarSesion: (usuario: Usuario) => void
  cerrarSesion: () => void
  incidencias: Incidencia[]
  agregarIncidencia: (datos: NuevaIncidencia) => Incidencia
  cambiarEstado: (id: string, estado: Estado, nota?: string, interna?: boolean) => void
  reabrirIncidencia: (id: string, motivo: string) => ResultadoReapertura
}

const CampusFixContext = createContext<CampusFixContextValue | null>(null)

function siguienteId(incidencias: Incidencia[]) {
  const max = incidencias.reduce((acc, inc) => Math.max(acc, Number(inc.id.replace("INC-", ""))), 1000)
  return `INC-${max + 1}`
}

export function CampusFixProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [incidencias, setIncidencias] = useState<Incidencia[]>(INCIDENCIAS_INICIALES)

  const iniciarSesion = useCallback((u: Usuario) => setUsuario(u), [])
  const cerrarSesion = useCallback(() => setUsuario(null), [])

  const agregarIncidencia = useCallback(
    (datos: NuevaIncidencia) => {
      const ahora = new Date().toISOString()
      const autor = usuario?.nombre ?? "Usuario"
      const nueva: Incidencia = {
        ...datos,
        id: siguienteId(incidencias),
        estado: "Pendiente",
        reportadoPor: autor,
        fechaCreacion: ahora,
        historial: [{ estado: "Pendiente", fecha: ahora, autor }],
      }
      setIncidencias((prev) => [nueva, ...prev])
      return nueva
    },
    [incidencias, usuario],
  )

  const cambiarEstado = useCallback(
    (id: string, estado: Estado, nota?: string, interna = false) => {
      if (usuario?.rol !== "Técnico") return
      const autor = usuario.nombre
      setIncidencias((prev) =>
        prev.map((inc) =>
          inc.id === id ? aplicarCambioEstado(inc, estado, autor, nota, interna) : inc,
        ),
      )
    },
    [usuario],
  )

  const reabrirIncidencia = useCallback(
    (id: string, motivo: string): ResultadoReapertura => {
      const objetivo = incidencias.find((inc) => inc.id === id)
      if (!objetivo) {
        return { ok: false, error: "No se encontró la incidencia seleccionada." }
      }

      const validacion = validarReapertura(objetivo, usuario?.rol, motivo)
      if (!validacion.ok) {
        return { ok: false, error: validacion.error }
      }

      const autor = usuario?.nombre ?? "Alumno"
      setIncidencias((prev) =>
        prev.map((inc) =>
          inc.id === id ? aplicarReapertura(inc, autor, validacion.motivoLimpio) : inc,
        ),
      )
      return { ok: true }
    },
    [incidencias, usuario],
  )

  const value = useMemo(
    () => ({
      usuario,
      iniciarSesion,
      cerrarSesion,
      incidencias,
      agregarIncidencia,
      cambiarEstado,
      reabrirIncidencia,
    }),
    [usuario, iniciarSesion, cerrarSesion, incidencias, agregarIncidencia, cambiarEstado, reabrirIncidencia],
  )

  return <CampusFixContext.Provider value={value}>{children}</CampusFixContext.Provider>
}

export function useCampusFix() {
  const ctx = useContext(CampusFixContext)
  if (!ctx) throw new Error("useCampusFix debe usarse dentro de CampusFixProvider")
  return ctx
}
