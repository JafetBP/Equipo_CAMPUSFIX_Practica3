# CAMPUSFIX — Prototipo Funcional de Frontend (Práctica 3)

Prototipo funcional de frontend interactivo para la gestión de incidencias de infraestructura universitaria en la Universidad Metropolitana del Centro (UMC), desarrollado bajo el modelo **RUP adaptado** (Fase de Construcción — Iteración C1) y alineado con **SRS v1.1** y **DAS/SDD v1.1**.

- **Demostración en línea (Vercel):** https://equipo-campusfix-practica3.vercel.app/
- **Repositorio oficial:** https://github.com/JafetBP/Equipo_CAMPUSFIX_Practica3

## Equipo
- Zahid Hernández Pajarito
- Jafet Adolfo Barrientos Portada
- Francisco Lumbreras Pérez
- **Docente:** Dr. Luis Yael Méndez Sánchez (Ingeniería de Software I — Facultad de Ciencias de la Computación, BUAP)

## Pantallas Implementadas (4 vistas con rutas reales)

En consistencia con el informe de la Práctica 3 (§7.1, Tabla 9), el prototipo implementa **4 vistas principales** y **2 roles operativos simulados** (**Alumno** y **Técnico**):

1. **UI-01 Inicio de sesión (`/`):** Acceso simulado sin contraseña real con selector de rol (**Alumno** o **Técnico**) y campo opcional de nombre de usuario.
2. **UI-02 Panel de incidencias (`/panel`):** Integra la consulta de folios (UI-04) con 3 tarjetas KPI dinámicas (Total de incidencias, Pendientes y Resueltas con porcentajes), buscador en vivo (título, edificio, ubicación, categoría o folio) y filtros por estado (`Todos`, `Pendiente`, `En proceso`, `Resuelto`).
3. **UI-03 Nuevo reporte de incidencia (`/reportes/nuevo`):** Formulario con validación en cliente de 5 campos obligatorios (Título ≥ 5 caracteres, Edificio, Aula/Ubicación específica, Categoría y Prioridad) y descripción opcional (hasta 600 caracteres).
4. **UI-05 Detalle de incidencia e Historial (`/reportes/[id]`):** Integra el banner de confirmación al registrar un folio (UI-06), ficha completa del reporte, control de permisos por rol («Solo lectura» para Alumno; panel «Actualizar estado» para Técnico con opción de **Nota interna solo técnicos** aislada del Alumno conforme a `RNF-004`), solicitud de **reapertura con motivo obligatorio** para reportes resueltos (`RF-017`) e historial cronológico de atención.

## Funcionalidades Verificables
- **F-01:** Control de acceso simulado por rol (`Alumno` vs. `Técnico`).
- **F-02:** Validación en vivo de los 5 campos obligatorios del formulario de reporte (incluyendo título ≥ 5 caracteres).
- **F-03:** Alta de incidencia con asignación de folio consecutivo (`INC-1025`, etc.) y recálculo automático de KPIs.
- **F-04:** Búsqueda textual en tiempo real y filtrado combinado por estado.
- **F-05:** Cambio de estado operativo (`Pendiente`, `En proceso`, `Resuelto`) con registro en historial cronológico.
- **F-06:** Notas técnicas internas (`RNF-004` / `RN-007`) visibles únicamente para el rol `Técnico` y ocultas para el `Alumno`.
- **F-07:** Reapertura de incidencias resueltas por el `Alumno` con motivo obligatorio (`RF-017`).

## Stack Tecnológico
- **Framework:** Next.js 16.4.6 (App Router) + React 19 + TypeScript 5.7
- **Estilos y UI:** Tailwind CSS 4 + shadcn/ui + Lucide Icons
- **Estado y datos:** Contexto en cliente (`CampusfixProvider`) con datos ficticios precargados (`lib/campusfix/datos-iniciales.ts`, folios `INC-1018` a `INC-1024`) y reglas puras de seguimiento (`lib/campusfix/reglas-seguimiento.mjs`)
- **Pruebas automatizadas:** `node --test` (`tests/reglas-seguimiento.test.mjs`, 6 casos de prueba)

## Requisitos Previos y Ejecución Local

**Requisitos:** Node.js 20+ y `pnpm` (gestor configurado en `package.json`: `pnpm@12.3.4`).

1. Clonar el repositorio e ingresar a la carpeta del proyecto:
   ```bash
   git clone https://github.com/JafetBP/Equipo_CAMPUSFIX_Practica3.git
   cd Equipo_CAMPUSFIX_Practica3
   ```

2. Instalar dependencias:
   ```bash
   pnpm install
   ```

3. Ejecutar el servidor de desarrollo local:
   ```bash
   pnpm dev
   ```
   Abrir en el navegador: `http://localhost:3000`

4. Ejecutar las pruebas unitarias automatizadas (6 casos de prueba sobre reapertura, notas internas y validación):
   ```bash
   pnpm test
   ```

5. Compilar y ejecutar en modo producción local (opcional):
   ```bash
   pnpm build
   pnpm start
   ```

## Alcance y Limitaciones del Prototipo
- Prototipo de demostración en frontend sin backend productivo, sin base de datos PostgreSQL ni autenticación institucional real (LDAP/OAuth 2.0).
- No incluye módulos de compras, nómina ni inventario patrimonial (exclusión estricta `RN-006`).
- Los datos se mantienen en memoria del navegador (se reinician al recargar por completo la sesión).

## Uso de Inteligencia Artificial y Revisión Humana
- **Construcción inicial (Iteración 1, 19 nov 2026):** Se utilizó un asistente generativo de IA (v0 / React + Tailwind CSS) con un resumen técnico del SRS y DAS/SDD para generar la estructura navegable de las 4 vistas y el filtrado en cliente.
- **Refinamiento visual y funcional (Iteración 2, 20 nov 2026):** El equipo corrigió la paleta hacia los tonos institucionales azul marino y cian, ajustó las tarjetas KPI a 3 indicadores con porcentajes, actualizó el catálogo de edificios (CCO1, CCO2, Biblioteca Central, DAE), añadió validaciones detalladas y separó los permisos de `Alumno` y `Técnico`.
- **Incremento final y pruebas automatizadas:** Se incorporaron el aislamiento de notas internas por rol (`RNF-004`), la reapertura de incidencias resueltas con motivo obligatorio (`RF-017`) y 6 pruebas unitarias en `tests/reglas-seguimiento.test.mjs`, verificadas manualmente por los tres integrantes del equipo sin exponer contraseñas ni datos reales.
