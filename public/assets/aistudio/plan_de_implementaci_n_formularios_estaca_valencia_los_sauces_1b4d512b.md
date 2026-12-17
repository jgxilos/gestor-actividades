# ESTACA VALENCIA, VENEZUELA - LOS SAUCES | BARRIO MORÓN
## Plan de Implementación: Aplicación Web de Gestión de Formularios

Aplicación web profesional, responsive y 100% frontend (**React + Vite + TypeScript**) para rellenar, calcular, validar, guardar e imprimir los formularios **“Plan de Actividad”** y **“Formulario de Solicitud/Aprobación de Pago”**.

---

## 1. Análisis de Ambos PDFs Adjuntos

* **“Plan de actividad.pdf” (2 páginas):**
  * **Página 1 — Plan de presupuesto (Antes de la actividad):** Incluye encabezado con *Estaca*, *Organización*, *Barrio* y *Fecha de actividad*; campo *“PROPÓSITO SAGRADO de la actividad (para satisfacer las necesidades espirituales y temporales de los participantes):”*; bloque *META(S):* con 9 casillas de verificación (*Fortalecer el testimonio y fomentar el progreso personal*, *Fortalecer/apoyar a la familia en aprender/vivir el Evangelio*, *Perfeccionar a los Santos*, *Proporcionar servicio significativo a otras personas*, *Ofrecer oportunidades de aplicar los principios del Evangelio y sentir apoyo al vivirlos*, *Adquirir/desarrollar aptitudes físicas, sociales, de liderazgo/comunicación, y de los artes culturales*, *Fomentar la unidad de los miembros y no miembros*, *Proclamad el Evangelio*, *Proporcionar oportunidades para extender una mano de amistad a los que no sean miembros, miembros nuevos y menos activos*, y *Redimir a los muertos* —nota: en la extracción de texto aparecen 9 casillas y 10 líneas de texto; al maquetar la plantilla impresa se respetará fielmente la disposición visual del PDF original—); campos de *Total estimado de asistentes (investigadores, conversos, menos activos)*, *Responsables de la actividad* y *Responsables limpieza capilla*; tabla *GASTOS ANTICIPADOS* (*Cantidad*, *Descripción*, *Importe* y *TOTAL de gastos ANTICIPADOS*); y sección *FIRMAS* (*Comprador*, *Líder de la organización auxiliar*, *Obispo / Presidente*).
  * **Página 2 — Rendición de cuentas (concluida la actividad):** Repite encabezado (*Estaca*, *Barrio*, *Organización*, *Fecha de actividad*), incluye la nota reglamentaria sobre presentación de comprobantes en un máximo de 7 días y la advertencia de no aprobar presupuestos pendientes; campos de *Total que asistieron*, *Pagado a*, *Cheque Nº* y *Monto*; tabla *GASTOS ACTUALES* (*Comprobante*, *Concepto*, *Fecha de pago*, *Proveedor*, *Monto* y *TOTAL de gastos ACTUALES*); y sección *FIRMAS* (*Comprador*, *Líder de la organización auxiliar*, *Obispo / Presidente*).
* **“Formulario de Solicitud de Pago.pdf” (1 página):** Estructura del *Formulario de Solicitud/Aprobación de Pago* con campos de *Nombre de la organización*, *Propósito del gasto*, *Firma del Obispo*, *Cobrador* (con fecha asociada), tabla de detalle (*Proveedor*, *Nombre del producto o servicio*, *Cantidad*, *Precio Estimado*, *Precio Real*, fila de *Totales*), resumen de *Monto de adelanto*, *Total de gastos*, *Saldo debido*, bloque de *Adjuntar los recibos y facturas de respaldo* (*Nombre y Apellido del Líder*, *Monto de adelanto*, *Fecha*, *Nombre del cobrador*), y *Reconciliación del Adelanto Después de la Compra* (*Firma del secretario del Barrio*, *Firma del cobrador*, *Revisión del auditor de Estaca*, *Fecha*).
* **Observación sobre lectura del PDF:** Al tratarse de un PDF con estructura visual compleja/escaneada, la extracción de texto muestra repeticiones o cortes en algunos encabezados/etiquetas del documento original. Para no inventar campos ni alterar la fidelidad visual, se usa como fuente de verdad el PDF original y los requisitos explícitos del proyecto.
* **Uso del material de referencia:** Los apuntes de WDD 330 se toman únicamente como patrón técnico de arquitectura limpia en frontend, validación sin `NaN`, persistencia local y estilos de impresión, mientras que el sistema de diseño de *Estaca Valencia Los Sauces* guía la paleta (`#1E3A5F` primario, `#C9A227` acento, `#F8FAFC` fondo, `#EFF4F9` para campos calculados/sincronizados), tipografía (`Inter` y `Spline Sans Mono`) y formato venezolano (`Bs.` con miles con punto y decimales con coma, fechas `DD/MM/AAAA`).

---

## 2. Mapeo Campo por Campo

| Formulario / Sección | Campo | Tipo | Valor por defecto | Validación | Vínculo / Sincronización | Cálculo automático |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Plan de Actividad (Pág. 1 y 2) | `estaca` | Texto | “Valencia, Venezuela - Los Sauces” | Requerido, no vacío | Compartido Pág. 1 y 2 | No |
| Plan de Actividad (Pág. 1 y 2) | `barrio` | Texto | “Moròn” | Requerido, no vacío | Compartido Pág. 1 y 2 | No |
| Plan de Actividad (Pág. 1 y 2) | `organizacion` | Select / Texto | “” (sincronizado) | Requerido | Bidireccional con `nombreOrganizacion` | No |
| Plan de Actividad (Pág. 1 y 2) | `fechaActividad` | Fecha (`date`) | “” | Requerido, fecha válida | Compartido Pág. 1 y 2 | No |
| Plan de Actividad (Pág. 1) | `propositoSagrado` | Área de texto | “” | Requerido, no vacío | Bidireccional con `propositoGasto` | No |
| Plan de Actividad (Pág. 1) | `metas` | Checkboxes | Todos `false` | Al menos 1 meta (configurable) | No | No |
| Plan de Actividad (Pág. 1) | `totalEstimadoAsistentes` | Entero | `0` | Entero `>= 0`, sin `NaN` | No | No |
| Plan de Actividad (Pág. 1) | `responsablesActividad` / `Limpieza` | Texto | “” | Texto válido | No | No |
| Gastos Anticipados | `cantidad`, `descripcion`, `importe` | Numérico / Texto | Filas vacías | `>= 0` | No | `importe = cantidad × precio unitario` |
| Gastos Anticipados | `totalGastosAnticipados` | Moneda VES (RO) | `Bs. 0,00` | `>= 0`, 2 decimales | No | Suma de importes |
| Firmas Pág. 1 | `firmasPresupuesto` | Texto / Firma | “” | Texto válido | No | No |
| Rendición Pág. 2 | `totalAsistieron` | Entero | `0` | Entero `>= 0`, sin `NaN` | No | No |
| Rendición Pág. 2 | `pagadoA`, `chequeNro`, `montoCheque` | Texto / VES | “”, “”, `Bs. 0,00` | `monto >= 0` | No | Formateo VES (2 dec.) |
| Gastos Actuales | `comprobante`, `concepto`, `fechaPago`, `proveedor`, `monto` | Texto / `date` / VES | Filas vacías | Fecha válida, `monto >= 0` | No | Suma a `totalGastosActuales` |
| Gastos Actuales | `totalGastosActuales` | Moneda VES (RO) | `Bs. 0,00` | `>= 0`, 2 decimales | No | Suma de montos |
| Firmas Pág. 2 | `firmasRendicion` | Texto / Firma | “” | Texto válido | No | No |
| Solicitud de Pago | `nombreOrganizacion` | Select (6 opciones) | “” | Requerido; 6 opciones exactas | Bidireccional con `organizacion` | No |
| Solicitud de Pago | `propositoGasto` | Área de texto | “” | Requerido, no vacío | Bidireccional con `propositoSagrado` | No |
| Solicitud de Pago | `firmaObispo`, `fechaFirmaObispo` | Texto / `date` | “”, “” | Fecha válida | Copia fecha a Cobrador | — |
| Solicitud de Pago | `cobrador`, `fechaCobrador` | Texto / `date` | “”, “” | Fecha válida | Editable manualmente luego | — |
| Tabla de Ítems | `proveedor`, `productoServicio`, `cantidad`, `precioEstimado`, `precioReal` | Texto / Numérico | Filas según PDF | `>= 0` | No | Subtotales y totales VES |
| Totales y Adelanto | `totalEstimado`, `totalReal`, `montoAdelanto`, `totalGastos`, `saldoDebido` | Moneda VES | `Bs. 0,00` | Sin `NaN`, coherencia | No | Cálculo automático sin recargos |
| Respaldo y Reconciliación | `nombreApellidoLider`, `montoAdelanto`, `fecha`, firmas y fechas | Texto / `date` / VES | “” / `Bs. 0,00` | Fechas válidas, `montos >= 0` | Prellena `montoAdelanto` | Formateo VES (2 dec.) |

---

## 3. Modelo de Datos

Se definirá en `src/types/forms.ts` un estado centralizado por registro/borrador (`RegistroFormulario`):

* **`metadata`:** `id`, `titulo`, `estado` (`'borrador' | 'completo' | 'validado' | 'impreso'`), `creadoEn`, `actualizadoEn`, `ultimaImpresionEn`.
* **`datosCompartidos`:** `estaca` (default “Valencia, Venezuela - Los Sauces”), `barrio` (default “Moròn”), `organizacion` (sincronizada), `proposito` (sincronizado entre *Propósito sagrado* y *Propósito del gasto*).
* **`planActividad`:** `fechaActividad`, `metas`, `totalEstimadoAsistentes`, `responsablesActividad`, `responsablesLimpiezaCapilla`, `gastosAnticipados`, `firmasPresupuesto`, `totalAsistieron`, `pagadoA`, `chequeNro`, `montoCheque`, `gastosActuales`, `firmasRendicion`.
* **`solicitudPago`:** `firmaObispo`, `fechaFirmaObispo`, `cobrador`, `fechaCobrador`, `fechaCobradorEditadaManualmente`, `items`, `montoAdelanto`, `totalGastosManualOpcional`, `saldoDebido`, `respaldo`, `reconciliacion`.
* **`calculos` (derivados, 2 decimales):** `subtotalAnticipados`, `subtotalActuales`, `totalPrecioEstimado`, `totalPrecioReal`, `totalGastosCalculado`, `saldoDebidoCalculado`, `alertasCoherencia`.

---

## 4. Arquitectura de Componentes y Flujo de Navegación

* **Dashboard (`/dashboard`):** Resumen de borradores y estados, formulario rápido de datos compartidos para evitar repetición, y accesos directos a *Nuevo registro*, *Editar*, *Vista previa* e *Imprimir/Exportar PDF*.
* **Plan de Actividad (`/plan-actividad`):** Formulario seccionado (*Datos Generales y Propósito*, *Metas y Asistencia*, *Gastos Anticipados y Firmas*, *Rendición de Cuentas y Gastos Actuales*).
* **Solicitud de Pago (`/solicitud-pago`):** Formulario seccionado (*Encabezado y Autorización*, *Detalle de Productos/Servicios*, *Resumen de Montos y Adelanto*, *Respaldo y Reconciliación*).
* **Vista Previa e Impresión (`/preview`):** Renderiza las hojas listas para impresión con opción de *Ambos formularios*, *Solo Plan de Actividad* o *Solo Solicitud de Pago*, disparando validación previa.

---

## 5. Estrategia de Sincronización entre Formularios

* **Store centralizado + `useFormSync`:** Cualquier cambio en `organizacion`/`nombreOrganizacion` o en `propositoSagrado`/`propositoGasto` actualiza la fuente única en el estado activo sin bucles infinitos.
* **Opciones exactas del desplegable de Organización:**
  * `Sociedad de Socorro Cuorum de Elderes`
  * `Primaria`
  * `Hombre Jóvenes`
  * `Mujeres Jóvenes`
  * `Jovenes Adultos Solteros "JAS"`
  * `Obispado`
* **Fecha del Obispo → Fecha del Cobrador:** Al cambiar `fechaFirmaObispo`, `fechaCobrador` toma automáticamente ese mismo valor siempre que el usuario no la haya editado manualmente; permanece editable en todo momento.

---

## 6. Estrategia de Cálculo Automático en VES

* **Normalización segura (`calculations.ts`):** Toda entrada numérica se sanea convirtiendo vacíos o `NaN` a `0`.
* **Redondeo y formato venezolano (`currency.ts`):** Redondeo a 2 decimales (`Math.round((val + Number.EPSILON) * 100) / 100`) y formato `Bs. 1.250,00` (separador de miles punto, decimal coma).
* **Reglas de cálculo:** `cantidad × precioUnitario = importe`; sumatorias automáticas de tablas; sin inventar impuestos, descuentos ni recargos. Utilidad `numberToWordsEs` preparada si el PDF requiere monto en letras.

---

## 7. Estrategia de Impresión / Exportación PDF Fiel a los Originales

* **Doble capa visual:** UI moderna en pantalla y plantillas dedicadas en `src/pdf/templates/` que clonan fielmente la estructura, tablas, casillas, márgenes y distribución de los PDFs adjuntos.
* **Impresión nativa (`@media print`) y exportación PDF:** Oculta menús y botones al imprimir, aplica saltos de página limpios entre formularios (`break-after: page`) y evita cortes en filas y firmas (`break-inside: avoid`). Complemento con `html2canvas` + `jsPDF`.
* **Validación previa:** Ejecuta reglas Zod y coherencia numérica antes de imprimir/exportar.

---

## 8. Estructura de Archivos Final para VS Code

```text
src/
  components/
    layout/ (AppShell.tsx, Navbar.tsx, Sidebar.tsx)
    dashboard/ (DraftsTable.tsx, QuickSyncCard.tsx, StatusBadge.tsx)
    forms/ (FormSectionCard.tsx, CurrencyInput.tsx, DateField.tsx, ValidationAlert.tsx)
    pdf/ (PrintToolbar.tsx, PlanActividadPrintTemplate.tsx, SolicitudPagoPrintTemplate.tsx)
    ui/ (Button.tsx, Card.tsx, Select.tsx, Modal.tsx)
  pages/ (DashboardPage.tsx, PlanActividadPage.tsx, SolicitudPagoPage.tsx, PreviewPage.tsx)
  forms/ (PlanActividadForm.tsx, SolicitudPagoForm.tsx, schemas/)
  pdf/ (generatePdf.ts, printStyles.css, templates/)
  hooks/ (useFormSync.ts, usePersistence.ts, useAutoCalculations.ts)
  utils/ (currency.ts, calculations.ts, dates.ts, numberToWordsEs.ts)
  types/ (forms.ts)
  data/ (organizations.ts, defaults.ts)
  styles/ (globals.css, print.css)
  App.tsx
  main.tsx
package.json
vite.config.ts
tsconfig.json
tailwind.config.js
README.md
```

---

## 9. Plan de Implementación por Fases

1. **Fase 1 — Base del proyecto, tipos, constantes y utilidades:** Configurar React + Vite + TypeScript + Tailwind CSS, definir `src/types/forms.ts`, las 6 organizaciones exactas, defaults (“Valencia, Venezuela - Los Sauces” y “Moròn”) y utilidades VES/fechas/cálculos.
2. **Fase 2 — Persistencia local y sincronización:** Implementar `usePersistence` (`localStorage`/`IndexedDB`) y `useFormSync` para sincronización bidireccional y copia de fecha del Obispo al Cobrador.
3. **Fase 3 — Formularios y validaciones (React Hook Form + Zod):** Construir `PlanActividadForm` y `SolicitudPagoForm` con controles `date` y validaciones de coherencia.
4. **Fase 4 — Dashboard principal y navegación:** Crear `DashboardPage` con propagación en un solo paso, gestión de borradores y accesos rápidos.
5. **Fase 5 — Vista previa e impresión/exportación PDF fiel:** Maquetar `PlanActividadSheet` y `SolicitudPagoSheet`, configurar `print.css` y `generatePdf.ts`, y probar responsive.

---

## 10. Criterios de Aceptación Verificables

* Capturar *Estaca*, *Barrio*, *Organización* y *Propósito* una sola vez en el Dashboard propaga los datos a ambos formularios sin duplicar captura.
* *Estaca* inicia en “Valencia, Venezuela - Los Sauces” y *Barrio* en “Moròn”, editables cuando se requiera.
* Seleccionar cualquiera de las 6 organizaciones exactas en *Solicitud de Pago* actualiza *Plan de Actividad* y viceversa; igual con *Propósito del gasto* y *PROPÓSITO SAGRADO*.
* Todos los montos se muestran en formato VES con 2 decimales y se calculan automáticamente sin `NaN` ni cargos/impuestos inventados.
* Los campos de fecha usan selector de calendario (`<input type="date">`), y cambiar la fecha de firma del obispo copia automáticamente la fecha del cobrador conservando su edición manual.
* Al cerrar y reabrir la app, los borradores y su estado (`borrador`, `completo`, `validado`, `impreso`) se conservan y recuperan.
* La vista previa y la salida impresa/PDF reproducen fielmente ambos formularios sin cortes indebidos.
* La interfaz es responsive en escritorio y móvil.

---

## 11. Riesgos, Supuestos y Preguntas Pendientes

### Riesgos y Supuestos
* **Legibilidad de zonas gráficas en los PDFs:** Al ser PDFs con tablas y bloques visuales, algunos renglones o encabezados cortados en la extracción de texto pueden requerir verificación visual directa al maquetar la plantilla impresa.
* **Rendimiento de captura en PDF (`html2canvas`):** Ajustar la escala (`scale`) y el tamaño de página evita bordes borrosos, combinándose con `@media print` nativo.
* **Supuesto de persistencia:** `localStorage` (compatible con `IndexedDB` si crece el volumen) en el navegador del usuario, sin backend.

### Preguntas Pendientes
* **Pregunta 1 — Filas de tablas:** ¿Prefieres replicar exactamente la cantidad de filas en blanco de los PDFs o permitir añadir/quitar filas en pantalla manteniendo la estructura impresa?
* **Pregunta 2 — Cálculo de Saldo debido:** ¿Debe calcularse como `Total de gastos - Monto de adelanto` (sin inventar recargos)?
* **Pregunta 3 — Exportación PDF:** ¿Prefieres que el botón principal dispare `window.print()` con `@media print` optimizado, o además descarga directa de archivo `.pdf` con `jsPDF`?