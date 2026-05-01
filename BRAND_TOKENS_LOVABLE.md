# 🎨 Brand Tokens - El Fantasy de Yeipi
## Referencia Visual para Desarrollo Lovable

**Última actualización:** 2026-04-29  
**Propósito:** Mantener coherencia visual en TODOS los prompts Lovable

---

## 🎯 COLORES (Tailwind + HEX)

```css
/* Tailwind Config - Agregar a tailwind.config.js */
theme: {
  extend: {
    colors: {
      yeipi: {
        verde: '#00843D',      /* Verde Grama - Primario */
        dorado: '#CEB888',     /* Dorado - Acentos */
        blanco: '#FFFFFF',     /* Fondos claros */
        gris: '#2B2B2B',       /* Gris Carbón - Fondos oscuros */
        crema: '#F5F5DC',      /* Off-white - Texto sobre oscuro */
        negro: '#000000'       /* Negro puro */
      }
    }
  }
}
```

### Uso práctico en cada contexto:

| Elemento | Color | Tailwind | Hex | Regla |
|----------|-------|----------|-----|-------|
| **Botón Primario (CTA)** | Verde | `bg-yeipi-verde text-white` | #00843D | Crear Liga, Ingresar |
| **Botón Secundario** | Dorado outline | `border-2 border-yeipi-dorado text-yeipi-dorado` | #CEB888 | Unirse, Explorar |
| **Fondo Principal** | Blanco | `bg-yeipi-blanco` | #FFFFFF | Landing, Dashboard |
| **Fondo Alterno** | Gris Carbón | `bg-yeipi-gris` | #2B2B2B | Footer, Secciones nocturnas |
| **Texto sobre Blanco** | Negro/Gris | `text-yeipi-negro` o `text-yeipi-gris` | #000000 / #2B2B2B | Body text |
| **Texto sobre Oscuro** | Crema | `text-yeipi-crema` | #F5F5DC | Footer, dark headers |
| **Acentos (Trofeos, logros)** | Dorado | `text-yeipi-dorado` | #CEB888 | Badges, borders, highlights |
| **Divider/Borde sutil** | Verde suave | `border-yeipi-verde opacity-20` | #00843D 20% | Separadores |

---

## 🔤 TIPOGRAFÍA

```css
/* Agregar a tailwind.config.js o Google Fonts */
fontFamily: {
  'sans': ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
  'display': ['Helvetica', 'Arial', 'sans-serif'], /* Títulos - Bold/Black */
}
```

| Uso | Fuente | Peso | Tamaño (Desktop) | Tailwind |
|-----|--------|------|------------------|----------|
| **H1 (Headlines principales)** | Helvetica | Black (900) | 48px | `text-5xl font-black` |
| **H2 (Subtítulos)** | Helvetica | Bold (700) | 36px | `text-4xl font-bold` |
| **H3 (Secciones)** | Helvetica | Bold (700) | 28px | `text-3xl font-bold` |
| **Botones** | Helvetica | Bold (700) | 16px | `text-base font-bold` |
| **Body (Párrafos)** | Helvetica | Regular (400) | 16px | `text-base font-regular` |
| **Small (Helper text)** | Helvetica | Regular (400) | 14px | `text-sm font-regular` |

### Implementación en Tailwind:

```html
<!-- H1 -->
<h1 class="text-5xl font-black text-yeipi-verde">El Fantasy de Yeipi</h1>

<!-- Botón Primario -->
<button class="px-6 py-3 bg-yeipi-verde text-white font-bold rounded-lg hover:bg-yeipi-gris">
  Crear Liga
</button>

<!-- Botón Secundario -->
<button class="px-6 py-3 border-2 border-yeipi-dorado text-yeipi-dorado font-bold rounded-lg hover:bg-yeipi-dorado hover:text-yeipi-blanco">
  Unirse
</button>

<!-- Body text -->
<p class="text-base font-regular text-yeipi-gris">
  Una liga de fantasy football entre amigos...
</p>
```

---

## 🎨 ESTILOS DE COMPONENTES

### Botones

```html
<!-- CTA Principal (Verde) -->
<button class="px-8 py-4 bg-yeipi-verde text-white font-bold text-lg rounded-lg 
             hover:bg-opacity-90 transition-all duration-300">
  Crear Liga
</button>

<!-- CTA Secundario (Dorado outline) -->
<button class="px-8 py-4 border-2 border-yeipi-dorado text-yeipi-dorado font-bold text-lg rounded-lg 
             hover:bg-yeipi-dorado hover:text-yeipi-blanco transition-all duration-300">
  Unirse a Liga
</button>

<!-- Botón Terciario (Texto simple) -->
<button class="px-4 py-2 text-yeipi-dorado font-bold hover:text-yeipi-verde transition-colors">
  Ver más →
</button>
```

### Cards (Secciones de contenido)

```html
<div class="bg-yeipi-blanco border-l-4 border-yeipi-verde rounded-lg p-6 shadow-sm">
  <h3 class="text-2xl font-bold text-yeipi-gris mb-2">Crea tu Liga</h3>
  <p class="text-yeipi-gris">Descripción del feature...</p>
</div>
```

### Navbar

```html
<nav class="bg-yeipi-blanco border-b-2 border-yeipi-verde border-opacity-20">
  <div class="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
    <!-- Logo -->
    <img src="logo.png" alt="El Fantasy de Yeipi" class="h-10">
    
    <!-- Links -->
    <div class="flex gap-6 text-yeipi-gris font-bold">
      <a href="/" class="hover:text-yeipi-verde">Home</a>
      <a href="/login" class="text-yeipi-verde hover:text-yeipi-gris">Ingresar</a>
    </div>
  </div>
</nav>
```

### Footer

```html
<footer class="bg-yeipi-gris text-yeipi-crema py-12">
  <div class="max-w-7xl mx-auto px-6 text-center">
    <p class="text-sm mb-4">Verde que te quiero verde</p>
    <p class="text-xs opacity-75">© 2026 El Fantasy de Yeipi</p>
  </div>
</footer>
```

---

## ⚠️ REGLAS CRÍTICAS (NO INCUMPLIR)

### 1️⃣ LOGO EN FONDOS OSCUROS
❌ **NUNCA** usar logo verde sobre Gris Carbón  
✅ **SIEMPRE** usar variación Crema (#F5F5DC) sobre oscuro

### 2️⃣ CONTRASTE
- Texto Negro/Gris sobre Blanco ✅
- Texto Crema sobre Gris Carbón ✅
- Texto Blanco sobre Verde ✅

### 3️⃣ ESPACIADO
- Botones: padding `px-6 py-3` mínimo
- Secciones: `py-12` o `py-16` (respiración visual)
- Bordes: `gap-6` entre elementos

### 4️⃣ EFECTOS
- Hover suave: `opacity-90` o `transition-colors`
- ❌ NO usar múltiples animaciones simultáneas
- ❌ NO usar sombras muy fuertes

### 5️⃣ RESPONSIVE
- Desktop: ancho 1920px, 16:9
- Mobile: ancho 375-425px, 9:16
- Tablet: ancho 768px
- Redimensionar assets responsivamente (no distorsionar)

---

## 📋 CHECKLIST VISUAL (Después de cada prompt)

Copia esto y úsalo como checklist después de que Lovable genere código:

```
VISUAL QA CHECKLIST - EL FANTASY DE YEIPI

Colores:
  [ ] Verde #00843D solo en botones/acentos, NO en fondos oscuros
  [ ] Dorado #CEB888 visible en detalles, acentos, borders
  [ ] Fondos principales Blanco (#FFFFFF)
  [ ] Texto contraste suficiente (WCAG AA)

Tipografía:
  [ ] Títulos Helvetica Black o Bold
  [ ] Cuerpo texto Helvetica Regular
  [ ] Tamaños consistentes (H1 48px, H2 36px, body 16px)
  [ ] Espaciado entre líneas adecuado (line-height 1.5+)

Componentes:
  [ ] Botones primarios Verde + hover oscuro
  [ ] Botones secundarios Dorado outline
  [ ] Cards con borde verde sutil izquierdo
  [ ] Navbar con logo visible
  [ ] Footer sobre Gris Carbón con texto Crema

Responsive:
  [ ] Desktop 1920x1080 (16:9) funciona
  [ ] Mobile 375x667 (9:16) funciona
  [ ] Tablet 768x1024 funciona
  [ ] Imágenes escalan sin distorsión

Efectos:
  [ ] Hover suaves (NO animaciones frenéticas)
  [ ] Transiciones 300ms máximo
  [ ] Logo variación Crema en fondos oscuros
  [ ] Bordes sutil verde opacity-20
```

---

## 🚀 USO EN PROMPTS

**Cuando envíes un prompt a Lovable, SIEMPRE incluye:**

```
[INCLUIR AL FINAL DE CADA PROMPT]

DISEÑO Y MARCA:
- Colores: Verde #00843D (primario), Dorado #CEB888 (acentos), Blanco fondos
- Tipografía: Helvetica Black títulos, Helvetica Regular cuerpo
- Botones: Primarios Verde, Secundarios Dorado outline
- Responsive: 16:9 desktop, 9:16 móvil
- Estilo: Limpio, minimalista, alineado a manual de marca "El Fantasy de Yeipi"
- Usar Tailwind config con colores yeipi-* (ver setup base)
```

---

## 📌 REFERENCIA RÁPIDA

**Verde principal:** #00843D  
**Dorado acentos:** #CEB888  
**Blanco fondo:** #FFFFFF  
**Gris oscuro:** #2B2B2B  
**Crema (sobre oscuro):** #F5F5DC  

**Tipografía:** Helvetica (sans-serif system fallback)  
**Redondeo botones:** `rounded-lg` (8px)  
**Espaciado secciones:** `py-12` o `py-16`  
**Transiciones:** `duration-300` (300ms)  

---

**Guardado:** `/Users/juangonzalez/Agente Copywriter/BRAND_TOKENS_LOVABLE.md`  
**Úsalo como referencia durante TODO el desarrollo.**
