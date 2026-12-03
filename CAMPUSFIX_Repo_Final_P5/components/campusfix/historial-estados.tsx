"use client"

import { EyeOff, RotateCcw } from "lucide-react"
import { filtrarHistorialPorRol } from "@/lib/campusfix/reglas-seguimiento.mjs"
import type { CambioEstado } from "@/lib/campusfix/types"
import { cn } from "@/lib/utils"
import { EstadoBadge, formatearFecha } from "./badges"
import { useCampusFix } from "./campusfix-provider"

export function HistorialEstados({ historial }: { historial: CambioEstado[] }) {
  const { usuario } = useCampusFix()
  const visible = filtrarHistorialPorRol(historial, usuario?.rol)
  const ordenado = [...visible].reverse()

  return (
    <section aria-labelledby="titulo-historial" className="rounded-xl border bg-card p-5 shadow-sm">
      <h2 id="titulo-historial" className="font-semibold">
        Historial de atención
      </h2>
      <ol className="mt-4 flex flex-col">
        {ordenado.map((cambio, i) => (
          <li key={`${cambio.fecha}-${i}`} className="relative flex gap-3 pb-5 last:pb-0">
            {i < ordenado.length - 1 && (
              <span className="absolute top-4 left-[5px] h-full w-px bg-border" aria-hidden="true" />
            )}
            <span
              className="relative mt-1.5 size-[11px] shrink-0 rounded-full border-2 border-primary bg-card"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <EstadoBadge estado={cambio.estado} className="w-fit" />
                {cambio.esReapertura && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                    <RotateCcw className="size-3" aria-hidden="true" />
                    Reapertura
                  </span>
                )}
                {cambio.interna && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    <EyeOff className="size-3" aria-hidden="true" />
                    Nota interna
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {cambio.autor} · {formatearFecha(cambio.fecha, true)}
              </p>
              {cambio.nota && (
                <p
                  className={cn(
                    "mt-1 rounded-md border-l-2 px-3 py-2 text-sm leading-relaxed",
                    cambio.interna
                      ? "border-slate-500 bg-slate-100 text-slate-800"
                      : "border-cian bg-cian-suave",
                  )}
                >
                  {cambio.nota}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
