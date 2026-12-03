import test from "node:test"
import assert from "node:assert/strict"
import { INCIDENCIAS_INICIALES } from "../lib/campusfix/datos-iniciales.ts"
import {
  MAX_CARACTERES_MOTIVO,
  MIN_CARACTERES_MOTIVO,
  aplicarCambioEstado,
  aplicarReapertura,
  filtrarHistorialPorRol,
  filtrarIncidencias,
  normalizarTexto,
  validarReapertura,
} from "../lib/campusfix/reglas-seguimiento.mjs"

const incidenciaResueltaBase = {
  id: "INC-1021",
  titulo: "Luminarias fundidas en pasillo principal",
  descripcion: "Cuatro luminarias fundidas.",
  edificio: "Biblioteca Central",
  ubicacion: "Pasillo principal, segundo nivel",
  categoria: "Eléctrico",
  prioridad: "Media",
  estado: "Resuelto",
  reportadoPor: "Jorge Hernández",
  fechaCreacion: "2026-11-14T17:10:00",
  historial: [
    { estado: "Pendiente", fecha: "2026-11-14T17:10:00", autor: "Jorge Hernández" },
    { estado: "En proceso", fecha: "2026-11-15T09:00:00", autor: "Ing. Roberto Méndez" },
    {
      estado: "Resuelto",
      fecha: "2026-11-15T13:30:00",
      autor: "Ing. Roberto Méndez",
      nota: "Se reemplazaron las cuatro luminarias por lámparas LED.",
    },
  ],
}

const incidenciaEnProcesoBase = {
  ...incidenciaResueltaBase,
  id: "INC-1023",
  estado: "En proceso",
  historial: [
    { estado: "Pendiente", fecha: "2026-11-17T14:40:00", autor: "Carlos Ramírez" },
    {
      estado: "En proceso",
      fecha: "2026-11-18T08:05:00",
      autor: "Ing. Roberto Méndez",
      nota: "Se cerró la llave de paso.",
    },
  ],
}

test("CP-01 [Aceptación | HU-01 / RF-017]: Alumno reabre incidencia Resuelta con motivo válido", () => {
  const motivo = "Dos luminarias volvieron a parpadear durante la tarde."
  const validacion = validarReapertura(incidenciaResueltaBase, "Alumno", motivo)
  assert.equal(validacion.ok, true)

  const actualizada = aplicarReapertura(
    incidenciaResueltaBase,
    "Jorge Hernández",
    motivo,
    "2026-11-27T12:00:00.000Z",
  )
  assert.equal(actualizada.estado, "Pendiente")
  assert.equal(actualizada.historial.length, incidenciaResueltaBase.historial.length + 1)

  const ultima = actualizada.historial.at(-1)
  assert.equal(ultima.estado, "Pendiente")
  assert.equal(ultima.esReapertura, true)
  assert.equal(ultima.nota, motivo)
})

test("CP-02 [Frontera | HU-01 / RF-017]: Evalúa límites exactos de longitud (9, 10, 200 y 201 caracteres)", () => {
  const nueve = "a".repeat(MIN_CARACTERES_MOTIVO - 1)
  const diez = "a".repeat(MIN_CARACTERES_MOTIVO)
  const doscientos = "b".repeat(MAX_CARACTERES_MOTIVO)
  const doscientosUno = "b".repeat(MAX_CARACTERES_MOTIVO + 1)

  assert.equal(validarReapertura(incidenciaResueltaBase, "Alumno", nueve).ok, false)
  assert.equal(validarReapertura(incidenciaResueltaBase, "Alumno", diez).ok, true)
  assert.equal(validarReapertura(incidenciaResueltaBase, "Alumno", doscientos).ok, true)
  assert.equal(validarReapertura(incidenciaResueltaBase, "Alumno", doscientosUno).ok, false)
})

test("CP-03 [Tabla de decisión | HU-01 / RF-017]: Rechaza motivo vacío, estado no resuelto y rol Técnico", () => {
  assert.equal(validarReapertura(incidenciaResueltaBase, "Alumno", "   ").ok, false)
  assert.equal(
    validarReapertura(incidenciaEnProcesoBase, "Alumno", "El problema sigue presente en planta baja.").ok,
    false,
  )
  assert.equal(
    validarReapertura(incidenciaResueltaBase, "Técnico", "El problema sigue presente en pasillo principal.").ok,
    false,
  )
})

test("CP-04 [Aceptación | HU-02 / RNF-004]: Oculta notas internas al Alumno y las muestra al Técnico", () => {
  const conNotaInterna = aplicarCambioEstado(
    incidenciaEnProcesoBase,
    "En proceso",
    "Ing. Roberto Méndez",
    "Cotizar reemplazo completo de tubería con presupuesto de diciembre.",
    true,
    "2026-11-27T13:00:00.000Z",
  )

  const vistaTecnico = filtrarHistorialPorRol(conNotaInterna.historial, "Técnico")
  const vistaAlumno = filtrarHistorialPorRol(conNotaInterna.historial, "Alumno")

  assert.equal(vistaTecnico.length, 3)
  assert.equal(vistaTecnico[2].interna, true)
  assert.match(vistaTecnico[2].nota, /Cotizar reemplazo/)

  assert.equal(vistaAlumno.length, 2)
  assert.equal(
    vistaAlumno.some((e) => e.interna),
    false,
  )
})

test("CP-05 [Frontera | HU-02 / RNF-004]: Cambio de estado con nota interna conserva estado pero oculta la nota al Alumno", () => {
  const resueltaConInterna = aplicarCambioEstado(
    incidenciaEnProcesoBase,
    "Resuelto",
    "Ing. Roberto Méndez",
    "Nota interna: se usó refacción de reserva del almacén B.",
    true,
    "2026-11-27T14:00:00.000Z",
  )

  const vistaAlumno = filtrarHistorialPorRol(resueltaConInterna.historial, "Alumno")
  assert.equal(vistaAlumno.length, 3)
  assert.equal(vistaAlumno[2].estado, "Resuelto")
  assert.equal(vistaAlumno[2].nota, undefined)
})

test("CP-06 [Caja blanca / Regresión | RF-011]: Ignora actualización idéntica sin nota y conserva notas públicas", () => {
  const sinCambios = aplicarCambioEstado(incidenciaEnProcesoBase, "En proceso", "Ing. Roberto Méndez", "   ", false)
  assert.equal(sinCambios, incidenciaEnProcesoBase)

  const actualizada = aplicarCambioEstado(
    incidenciaEnProcesoBase,
    "Resuelto",
    "Ing. Roberto Méndez",
    "Se instaló el nuevo empaque y se verificó presión de agua.",
    false,
    "2026-11-27T15:00:00.000Z",
  )

  const vistaTecnico = filtrarHistorialPorRol(actualizada.historial, "Técnico")
  const vistaAlumno = filtrarHistorialPorRol(actualizada.historial, "Alumno")

  assert.equal(actualizada.estado, "Resuelto")
  assert.equal(vistaTecnico.length, 3)
  assert.equal(vistaAlumno.length, 3)
  assert.equal(vistaAlumno[2].nota, "Se instaló el nuevo empaque y se verificó presión de agua.")
})

test("CP-07 [Unitaria | Refactorización RF-005]: Filtra incidencias por estado y búsqueda sin acentos", () => {
  assert.equal(normalizarTexto("Eléctrico · Plomería"), "electrico · plomeria")

  const pendientes = filtrarIncidencias(INCIDENCIAS_INICIALES, "Pendiente", "")
  assert.equal(pendientes.length, 3)
  assert.ok(pendientes.every((i) => i.estado === "Pendiente"))

  const porAcento = filtrarIncidencias(INCIDENCIAS_INICIALES, "Todos", "electrico")
  assert.equal(porAcento.length, 2)

  const sinResultados = filtrarIncidencias(INCIDENCIAS_INICIALES, "Resuelto", "INC-1024")
  assert.equal(sinResultados.length, 0)
})
