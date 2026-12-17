---
name: "Estaca Valencia Los Sauces"
description: "Sistema de diseño institucional moderno, sobrio y cálido para la gestión administrativa eclesiástica de formularios y solicitudes de pago."
---

## Overview

El sistema de diseño de **Gestión de Formularios – Estaca Valencia Los Sauces** está concebido para transmitir orden, confianza y claridad institucional con un toque cálido. Está dirigido a líderes de organizaciones auxiliares, secretarios y obispos con distintos niveles de experiencia técnica, por lo que prioriza la legibilidad, la jerarquía visual inequívoca y la distinción inmediata entre campos editables, sincronizados y de solo lectura.

El estilo visual sigue una línea **Institucional Moderna / SaaS Administrativo**: fondo neutro muy claro (`#F8FAFC`), tarjetas blancas con bordes suaves y sombras sutiles, esquinas redondeadas moderadas (8–12px) y ausencia total de gradientes agresivos o adornos innecesarios. El modo claro es el principal, optimizado para lectura prolongada de formularios y previsualización fiel de documentos impresos.

## Colors

La paleta combina un **Azul Índigo Profundo** (`#1E3A5F`) como color primario institucional para navegación, encabezados y acciones principales, con un **Dorado Cálido** (`#C9A227`) usado con moderación en acentos, insignias de sincronización y énfasis. Los campos autocompletados o de solo lectura utilizan una superficie gris azulada suave (`#EFF4F9`) con borde punteado para diferenciarse visualmente de los campos editables.

- **Primario (`primary`):** Azul índigo profundo (`#1E3A5F`) para botones principales, navegación activa y títulos destacados.
- **Acento (`accent`):** Dorado cálido (`#C9A227`) reservado para detalles institucionales, indicadores de sincronización y énfasis sutil.
- **Superficies (`background`, `surface`, `surface-readonly`):** Gris muy claro (`#F8FAFC`) para el lienzo de la app, blanco puro (`#FFFFFF`) para tarjetas y formularios, y gris azulado suave (`#EFF4F9`) para campos calculados o de solo lectura.
- **Semánticos (`success`, `warning`, `error`, `info`):** Siempre acompañados de ícono y etiqueta de texto, nunca como único indicador.

```yaml
colors:
  primary: "#1E3A5F"
  on-primary: "#FFFFFF"
  primary-container: "#EBF1FF"
  on-primary-container: "#001C3B"
  primary-hover: "#133155"
  accent: "#C9A227"
  on-accent: "#171000"
  accent-container: "#FFEFCE"
  on-accent-container: "#3D2E00"
  background: "#F8FAFC"
  on-background: "#0F172A"
  surface: "#FFFFFF"
  on-surface: "#0F172A"
  surface-variant: "#F1F5F9"
  on-surface-variant: "#475569"
  surface-readonly: "#EFF4F9"
  on-surface-readonly: "#334155"
  outline: "#CBD5E1"
  outline-variant: "#E2E8F0"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  error: "#B91C1C"
  on-error: "#FFFFFF"
  error-container: "#FEE2E2"
  on-error-container: "#7F1D1D"
  info: "#1D4ED8"
  on-info: "#FFFFFF"
  info-container: "#DBEAFE"
  on-info-container: "#1E3A8A"
```

## Typography

Se utiliza **Inter** para toda la jerarquía de encabezados, etiquetas de formulario y cuerpo de texto, garantizando excelente legibilidad en español y claridad en pantallas de escritorio y móviles. Para importes en Bolívares (`Bs.`), fechas numéricas y códigos se utiliza **Spline Sans Mono** con cifras tabulares (`tabular-nums`) para facilitar la alineación vertical en tablas de presupuesto.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.2px
  headline-md-mobile:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

La estructura principal en escritorio (1440px) utiliza una barra superior fija de `64px`, una barra lateral izquierda fija/colapsable de `260px` y un área de contenido principal con ancho máximo confortable (`1200px`) sobre fondo `#F8FAFC`. En tablet (`768px`) la barra lateral se colapsa y el contenido fluye a una columna; en móvil (`390px`) la navegación pasa a una barra inferior fija o menú hamburguesa con botones de acción accesibles en la parte inferior.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Se emplea una jerarquía limpia basada en **bordes suaves (`1px solid #E2E8F0`) y sombras ambientales muy ligeras** sobre tarjetas blancas (`#FFFFFF`). La barra superior y las hojas de vista previa de impresión utilizan una sombra sutil para despegarse del lienzo gris claro. Los campos de solo lectura y calculados se hunden visualmente usando el tono `surface-readonly` (`#EFF4F9`) con borde punteado (`border-dashed`).

## Shapes

Esquinas redondeadas moderadas entre `8px` y `12px` que transmiten seriedad administrativa sin rigidez excesiva. Botones e inputs usan `8px` (`DEFAULT`); tarjetas y modales usan `12px` (`lg`); badges y píldoras de estado usan `9999px` (`full`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Las transiciones son sobrias, rápidas y funcionales: cambios de estado en botones y campos ocurren en `120ms`, mientras que la apertura de menús desplegables, modales o notificaciones toast ocurre en `200ms` con desaceleración suave. Se respeta `prefers-reduced-motion` y no se animan propiedades de layout.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tono:** Claro, respetuoso, institucional y directo, sin tecnicismos innecesarios. Todo el contenido está en español.
- **Mayúsculas:** Tipo oración (*Sentence case*) en títulos, etiquetas y botones, respetando nombres propios institucionales ("Estaca Valencia Los Sauces", "Sociedad de Socorro", "Cuórum de Élderes", "Jóvenes Adultos Solteros «JAS»").
- **Acciones:** Verbos claros orientados al resultado ("Guardar borrador", "Vista previa", "Imprimir / Guardar como PDF", "Agregar fila").
- **Moneda y fechas:** Formato venezolano con prefijo `Bs.` y separadores de miles por punto y decimales por coma (`Bs. 1.250,00`). Fechas en formato `DD/MM/AAAA`.
- **Estados:** Los errores siempre indican qué falta o debe corregirse junto con un ícono visible.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Select** → `@components/select.html` — `select-native`, `select-custom`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Toast** → `@components/toast.html` — `toast-success`
