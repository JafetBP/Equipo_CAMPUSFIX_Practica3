# CAMPUSFIX — Prototipo Funcional de Frontend (Versión Final · v1.0.0-academica)

Prototipo interactivo de alta fidelidad para la gestión de incidencias universitarias en la Universidad Metropolitana del Centro (UMC), desarrollado como proyecto semestral de **Ingeniería de Software I** (Facultad de Ciencias de la Computación · BUAP).

## Equipo y Responsabilidades (Práctica 5)
- **Zahid Hernández Pajarito** — Product Owner / Aseguramiento de Calidad (SQA) y Validación
- **Francisco Lumbreras Pérez** — Scrum Master / Gestión de Configuración, CI y Métricas
- **Jafet Adolfo Barrientos Portada** — Líder Técnico / Pruebas Automatizadas, TDD y Refactorización
- **Docente / Cliente Académico:** Dr. Luis Yael Méndez Sánchez (`luis.mendezsanchez@correo.buap.mx`)

## Evolución de Versiones
- **`v0.1.0` (Práctica 3):** Línea base bajo proceso tradicional (RUP) con inicio de sesión por rol, panel de incidencias, filtros, alta de reportes, detalle e historial.
- **`v0.2.0-p4` (Práctica 4):** Incremento ágil con **HU-01** (`RF-017`: solicitud de reapertura por el alumno) y **HU-02** (`RNF-004`: aislamiento de notas internas por rol).
- **`v1.0.0-academica` (Práctica 5 — Liberación Académica):**
  - **Corrección (`DEF-001`):** Sincronización automática del estado seleccionado en `CambiarEstado` tras una reapertura (`useEffect` sobre `incidencia.estado`).
  - **Refactorización (`DEUDA-01` y `DEUDA-02`):** Extracción de `normalizarTexto` y `filtrarIncidencias` hacia `lib/campusfix/reglas-seguimiento.mjs` y centralización de `MAX_CARACTERES_NOTA`.
  - **Pruebas automatizadas (`E08`):** Ampliación de `tests/reglas-seguimiento.test.mjs` a 7 suites automatizadas (`node:test`) cubriendo aceptación, valores frontera, tabla de decisión, caja blanca y regresión.
  - **Integración Continua (`E08`):** Pipeline reproducible en `.github/workflows/ci.yml` (`pnpm test`, `pnpm typecheck` y `pnpm build`).

## Pantallas Implementadas
1. **UI-01 Inicio de sesión (`/`):** Acceso simulado por rol (`Alumno` / `Técnico`) sin credenciales reales.
2. **UI-02 Panel de incidencias (`/panel`):** Tarjetas resumen por estado, búsqueda insensible a acentos, filtros combinados y estado vacío.
3. **UI-03 Nuevo reporte (`/reportes/nuevo`):** Registro de incidencias con validación accesible en cliente y asignación automática de folio (`INC-XXXX`).
4. **UI-04 Detalle de incidencia (`/reportes/[id]`):** Consulta de folio, cambio de estado con notas públicas/internas (`Técnico`), solicitud de reapertura (`Alumno`) e historial filtrado por rol.

## Manual de Ejecución Local

### Requisitos Previos
- **Node.js:** `v20.x` o `v22.x` LTS (soporta ejecución directa de módulos `.ts` en `node:test`)
- **Gestor de paquetes:** `pnpm` (`v10` o `v12`)

### Pasos de Instalación y Ejecución
1. Clonar el repositorio:
   ```bash
   git clone https://github.com/JafetBP/Equipo_CAMPUSFIX_Practica3.git
   cd Equipo_CAMPUSFIX_Practica3
   ```
2. Instalar dependencias:
   ```bash
   pnpm install
   ```
3. Ejecutar servidor de desarrollo:
   ```bash
   pnpm dev
   ```
   Abrir `http://localhost:3000` en el navegador.
4. Ejecutar suite de pruebas automatizadas:
   ```bash
   pnpm test
   ```
5. Verificar tipado y compilación de producción:
   ```bash
   pnpm typecheck
   pnpm build
   ```

## Datos de Prueba Incluidos (`datos-iniciales.ts`)
El sistema precarga 7 incidencias ficticias (`INC-1018` a `INC-1024`) distribuidas en los estados `Pendiente`, `En proceso` y `Resuelto` (incluyendo `INC-1023` con una nota interna técnica para validar `RNF-004` e `INC-1021` lista para probar reapertura `RF-017`).

## Limitaciones Declaradas
- Prototipo exclusivamente de frontend sin backend ni base de datos persistente; los cambios viven en memoria durante la sesión del navegador.
- Autenticación simulada por selección de rol sin gestión real de contraseñas ni sesiones en servidor.

## Enlaces del Proyecto
- **Repositorio GitHub:** `https://github.com/JafetBP/Equipo_CAMPUSFIX_Practica3`
- **Despliegue de referencia (Vercel):** `https://equipo-campusfix-practica3.vercel.app/`
- **Etiqueta de liberación:** `v1.0.0-academica`
