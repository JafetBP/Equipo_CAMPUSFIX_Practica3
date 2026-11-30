# CAMPUSFIX — Prototipo Funcional de Frontend (Práctica 4 · v0.2.0)

Prototipo interactivo de alta fidelidad para la gestión de incidencias universitarias en la Universidad Metropolitana del Centro (UMC). Da continuidad al desarrollo iniciado bajo RUP en Práctica 3, incorporando un incremento funcional ejecutado bajo un enfoque ágil (Scrum + XP + Kanban + Lean) durante el Sprint del 25 al 29 de noviembre de 2026.

## Equipo y Roles del Sprint
- **Zahid Hernández Pajarito** — Product Owner / Developer
- **Francisco Lumbreras Pérez** — Scrum Master / Developer
- **Jafet Adolfo Barrientos Portada** — Developer
- **Cliente / Docente:** Dr. Luis Yael Méndez Sánchez (Ingeniería de Software I — FCC, BUAP)

## Alcance del Incremento (v0.2.0 — Práctica 4)
Sobre la línea base de Práctica 3 (`v0.1.0`) se implementaron dos mejoras funcionales relacionadas y verificables:
1. **HU-01 (`RF-017`, `RN-004`, `CA-008`) — Solicitud de reapertura de incidencias:** El rol *Alumno* puede solicitar la reapertura de un reporte en estado `Resuelto` ingresando un motivo obligatorio (10 a 200 caracteres), devolviendo el folio a `Pendiente` y dejando registro etiquetado en el historial.
2. **HU-02 (`RNF-004`, `RN-007`, `CA-012`) — Notas internas aisladas por rol:** El rol *Técnico* puede marcar notas de seguimiento como *internas*; dichas notas se muestran con insignia diferenciada para el personal técnico y se ocultan automáticamente cuando consulta el rol *Alumno*.

## Pantallas Implementadas
1. **UI-01 Inicio de sesión (`/`):** Selección de rol simulado (`Alumno` / `Técnico`).
2. **UI-02 Panel de incidencias (`/panel`):** Resumen por estado, búsqueda, filtro por estado y estado vacío.
3. **UI-03 Nuevo reporte (`/reportes/nuevo`):** Registro de incidencias con validación en cliente.
4. **UI-04 Detalle de incidencia (`/reportes/[id]`):** Consulta de folio, actualización de estado con notas públicas/internas (`Técnico`), solicitud de reapertura (`Alumno`) e historial filtrado por rol.

## Stack Tecnológico
- Next.js 16 (App Router) + React 19 + TypeScript 5.7
- Tailwind CSS 4 + shadcn/ui + lucide-react
- Estado en memoria (`CampusFixProvider`) con datos ficticios (`datos-iniciales.ts`)
- Pruebas automatizadas con `node:test` (`tests/reglas-seguimiento.test.mjs`)

## Ejecución Local y Pruebas
1. Instalar dependencias:
   ```bash
   pnpm install
   ```
2. Ejecutar en modo desarrollo:
   ```bash
   pnpm dev
   ```
3. Compilar para verificación de producción:
   ```bash
   pnpm build
   ```
4. Ejecutar suite de pruebas automatizadas (aceptación, frontera y regresión):
   ```bash
   pnpm test
   ```
   *(Nota: las pruebas se ejecutan localmente; este repositorio no cuenta con pipeline de CI automatizado en la nube).*

## Limitaciones Declaradas
- Prototipo exclusivamente de frontend sin backend ni base de datos persistente (los cambios viven en memoria durante la sesión).
- Autenticación simulada por selección de rol sin credenciales reales ni datos personales sensibles.

## Enlaces y Control de Versión
- **Repositorio:** `https://github.com/JafetBP/Equipo_CAMPUSFIX_Practica3`
- **Prototipo desplegado (Vercel):** `https://equipo-campusfix-practica3.vercel.app/`
- **Tablero Kanban:** *(agregar enlace público del tablero)*
- **Etiqueta de entrega P4:** `v0.2.0-p4` *(crear etiqueta tras fusionar la rama del Sprint en `main`)*
