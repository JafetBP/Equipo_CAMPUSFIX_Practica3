"use client"

import { useEffect, useState } from "react"
import { AlertCircle, Check, CheckCircle2, EyeOff, Lock, RotateCcw, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import {
  MAX_CARACTERES_MOTIVO,
  MAX_CARACTERES_NOTA,
  MIN_CARACTERES_MOTIVO,
} from "@/lib/campusfix/reglas-seguimiento.mjs"
import { ESTADOS, type Estado, type Incidencia } from "@/lib/campusfix/types"
import { useCampusFix } from "./campusfix-provider"

const DESCRIPCION: Record<Estado, string> = {
  Pendiente: "En espera de ser atendida",
  "En proceso": "Personal técnico trabajando en ella",
  Resuelto: "La falla fue corregida",
}

export function CambiarEstado({ incidencia }: { incidencia: Incidencia }) {
  const { usuario, cambiarEstado, reabrirIncidencia } = useCampusFix()
  const esTecnico = usuario?.rol === "Técnico"
  const esAlumno = usuario?.rol === "Alumno"

  // Estado del formulario de técnico
  const [seleccion, setSeleccion] = useState<Estado>(incidencia.estado)
  const [nota, setNota] = useState("")
  const [esNotaInterna, setEsNotaInterna] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)

  // Estado del formulario de reapertura para alumno (RF-017 / CA-008)
  const [motivoReapertura, setMotivoReapertura] = useState("")
  const [errorReapertura, setErrorReapertura] = useState<string | null>(null)

  useEffect(() => {
    setSeleccion(incidencia.estado)
  }, [incidencia.id, incidencia.estado])

  const cambioEstado = seleccion !== incidencia.estado
  const tieneNota = nota.trim() !== ""
  const hayCambios = cambioEstado || tieneNota
  const puedeReabrir = esAlumno && incidencia.estado === "Resuelto"

  function guardar(e: React.FormEvent) {
    e.preventDefault()
    if (!esTecnico || !hayCambios) return
    const internaAplicada = tieneNota && esNotaInterna
    cambiarEstado(incidencia.id, seleccion, nota, internaAplicada)
    setAviso(
      cambioEstado
        ? `Estado actualizado a "${seleccion}"${tieneNota ? (internaAplicada ? " con nota interna" : " con nota de seguimiento") : ""}.`
        : internaAplicada
          ? "Nota interna agregada al historial (visible solo para técnicos)."
          : "Nota de seguimiento agregada al historial.",
    )
    setNota("")
    setEsNotaInterna(false)
  }

  function solicitarReapertura(e: React.FormEvent) {
    e.preventDefault()
    setAviso(null)
    const resultado = reabrirIncidencia(incidencia.id, motivoReapertura)
    if (!resultado.ok) {
      setErrorReapertura(resultado.error)
      return
    }
    setErrorReapertura(null)
    setMotivoReapertura("")
    setSeleccion("Pendiente")
    setAviso("Incidencia reabierta correctamente. El estado volvió a Pendiente.")
  }

  return (
    <section aria-labelledby="titulo-estado" className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="titulo-estado" className="font-semibold">
            {esTecnico ? "Actualizar estado" : "Estado del reporte"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {esTecnico
              ? "Selecciona el nuevo estado y agrega una nota pública o interna."
              : puedeReabrir
                ? "Si el problema persiste, puedes solicitar la reapertura con un motivo."
                : "Consulta el avance de esta incidencia."}
          </p>
        </div>
        {!esTecnico && !puedeReabrir && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
            <Lock className="size-3" aria-hidden="true" />
            Solo lectura
          </span>
        )}
      </div>

      <form onSubmit={guardar} className="mt-4 flex flex-col gap-4">
        <div role="radiogroup" aria-labelledby="titulo-estado" className="flex flex-col gap-2">
          {ESTADOS.map((estado) => {
            const activo = (esTecnico ? seleccion : incidencia.estado) === estado
            return (
              <button
                key={estado}
                type="button"
                role="radio"
                aria-checked={activo}
                disabled={!esTecnico}
                onClick={() => {
                  setSeleccion(estado)
                  setAviso(null)
                }}
                className={cn(
                  "flex items-center gap-3 rounded-lg border p-3 text-left transition-colors disabled:cursor-not-allowed",
                  activo ? "border-cian bg-cian-suave ring-1 ring-cian" : "enabled:hover:border-cian/60",
                  !esTecnico && !activo && "opacity-50",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border",
                    activo ? "border-primary bg-primary text-primary-foreground" : "border-input",
                  )}
                  aria-hidden="true"
                >
                  {activo && <Check className="size-3" />}
                </span>
                <span className="flex flex-col">
                  <span className="text-sm font-medium">
                    {estado}
                    {estado === incidencia.estado && esTecnico && (
                      <span className="ml-1.5 text-xs font-normal text-muted-foreground">(actual)</span>
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground">{DESCRIPCION[estado]}</span>
                </span>
              </button>
            )
          })}
        </div>

        {esTecnico ? (
          <>
            <div className="flex flex-col gap-2">
              <Label htmlFor="nota">
                Nota de seguimiento <span className="font-normal text-muted-foreground">(opcional)</span>
              </Label>
              <Textarea
                id="nota"
                value={nota}
                onChange={(e) => {
                  setNota(e.target.value)
                  setAviso(null)
                  if (!e.target.value.trim()) setEsNotaInterna(false)
                }}
                placeholder="Ej. Se revisó el cableado y se solicitó la refacción."
                rows={3}
                maxLength={MAX_CARACTERES_NOTA}
              />
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="nota-interna"
                  className={cn(
                    "inline-flex items-center gap-2 text-xs select-none",
                    tieneNota ? "cursor-pointer text-foreground" : "cursor-not-allowed text-muted-foreground opacity-60",
                  )}
                >
                  <input
                    id="nota-interna"
                    type="checkbox"
                    checked={esNotaInterna}
                    disabled={!tieneNota}
                    onChange={(e) => setEsNotaInterna(e.target.checked)}
                    className="size-3.5 rounded border-input accent-primary"
                  />
                  <EyeOff className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  Nota interna (solo técnicos)
                </label>
                <p className="text-xs text-muted-foreground">
                  {nota.length}/{MAX_CARACTERES_NOTA}
                </p>
              </div>
            </div>
            <Button type="submit" disabled={!hayCambios} className="h-10">
              <Save data-icon="inline-start" />
              Guardar actualización
            </Button>
          </>
        ) : !puedeReabrir ? (
          <>
            <Button type="button" disabled className="h-10" aria-describedby="aviso-rol">
              <Lock data-icon="inline-start" />
              Cambiar estado
            </Button>
            <p id="aviso-rol" className="rounded-lg bg-muted p-3 text-xs leading-relaxed text-muted-foreground">
              Solo el personal técnico puede actualizar el estado de una incidencia. Como alumno puedes consultar su
              avance en el historial de atención o solicitar reapertura cuando esté resuelta.
            </p>
          </>
        ) : null}
      </form>

      {puedeReabrir && (
        <form onSubmit={solicitarReapertura} className="mt-4 flex flex-col gap-3 border-t pt-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="motivo-reapertura">
              Motivo de reapertura <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="motivo-reapertura"
              value={motivoReapertura}
              onChange={(e) => {
                setMotivoReapertura(e.target.value)
                setErrorReapertura(null)
                setAviso(null)
              }}
              placeholder="Describe brevemente por qué la falla persiste (mín. 10 caracteres)..."
              rows={3}
              maxLength={MAX_CARACTERES_MOTIVO}
              aria-invalid={Boolean(errorReapertura)}
              aria-describedby={errorReapertura ? "error-reapertura" : "ayuda-reapertura"}
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span id="ayuda-reapertura">Mínimo {MIN_CARACTERES_MOTIVO} caracteres</span>
              <span>
                {motivoReapertura.length}/{MAX_CARACTERES_MOTIVO}
              </span>
            </div>
            {errorReapertura && (
              <p id="error-reapertura" role="alert" className="flex items-center gap-1.5 text-xs font-medium text-destructive">
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {errorReapertura}
              </p>
            )}
          </div>
          <Button type="submit" variant="outline" className="h-10">
            <RotateCcw data-icon="inline-start" />
            Solicitar reapertura
          </Button>
        </form>
      )}

      <p className="mt-3 flex min-h-5 items-center gap-1.5 text-sm font-medium text-emerald-700" aria-live="polite">
        {aviso && <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />}
        {aviso}
      </p>
    </section>
  )
}
