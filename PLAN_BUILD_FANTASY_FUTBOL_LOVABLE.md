# 📋 PLAN DE CONSTRUCCIÓN - FANTASY FÚTBOL DE YEIPI
## Guía Paso a Paso para Lovable.dev + Supabase

**Versión:** 1.0  
**Herramienta:** Lovable.dev (formerly Lovable AI)  
**Backend:** Supabase (PostgreSQL)  
**Timeline:** 3-4 jornadas de trabajo enfocado (24-32 horas)  
**Costo aproximado:** $50-100 (Lovable $25/mes + Supabase + dominio)

---

## 📑 TABLA DE CONTENIDOS

1. Cómo usar esta guía
2. Fundamentos de marca
3. Alcance de V1
4. Arquitectura técnica y costos
5. Preparación previa
6. Esquema de base de datos
7. Secuencia de ejecución
8. Los 10 prompts maestros
9. Configuración post-build
10. QA antes de mostrar a usuarios
11. Plan de lanzamiento 30 días
12. Apéndices (Copy, Troubleshooting, Hosting)

---

## 01 · Cómo usar esta guía

Esta guía convierte las especificaciones finales de Fantasy Fútbol de Yeipi en un camino ejecutable para que construyas la plataforma tú mismo con **Lovable.dev + Supabase en 3-4 jornadas de trabajo enfocado**.

### Flujo de trabajo sugerido

**Día 1 — Setup (3-4 horas)**
- Creas cuentas en Lovable.dev, Supabase, Vercel
- Montas esquema PostgreSQL en Supabase
- Conectas dominio a Vercel
- Generas proyecto base con Prompt 1

**Día 2 — Landing + Inicio Sesión (5-6 horas)**
- Prompts 2-4: Landing, navegación, autenticación
- Diseño visual (colores, tipografía, responsive)
- Al final: algo mostrable en desktop y mobile

**Día 3 — Team Builder + Dashboard (5-6 horas)**
- Prompts 5-7: Constructor de equipo, dashboard, leaderboard
- Lógica presupuesto, selección jugadores, capitán
- Seed data (736 jugadores mock)

**Día 4 — Pulido y QA (2-3 horas)**
- Prompt 8-9: Rules, configuración, correos
- Testing responsivo
- Correcciones menores

### Qué necesitas a la mano antes de empezar

**Cuentas y Accesos:**
- ✅ Cuenta Lovable.dev ($25/mes, trial gratuito 14 días)
- ✅ Cuenta Supabase (gratuito con límites generosos)
- ✅ Cuenta Vercel (gratuito para hosting)
- ✅ Dominio (p.ej., fantasyfutboldeyeipi.com)
  - Comprar en GoDaddy, Namecheap o registrador local
  - Recomendado: .com o .app ($8-15/año)

**Recursos a tener listos:**
- Logo de Fantasy Fútbol (SVG + PNG 512×512 transparente)
- Colores exactos (ya los tienes: Verde Neon #00e05a, Oro #f5c518, etc.)
- Tipografía: Bebas Neue (Google Fonts) + Inter (Google Fonts)
- Data de jugadores (736 jugadores con posición, equipo, precio, forma)

**Tiempo requerido:**
- Entre 24 y 32 horas distribuidas en 3-4 días
- No intentes hacer todo en un sprint: la fatiga vuelve los errores caros
- Mínimo 2-3 horas de trabajo enfocado por sesión

---

## 02 · Fundamentos de marca

### Identidad visual

**Paleta de colores:**
```
Verde Neon:     #00e05a (botones, hover, activos)
Oro:            #f5c518 (MVP, capitán, acentos)
Negro:          #060c0e (fondo principal)
Gris Oscuro:    #0d1a1d (cards, componentes)
Azul Info:      #00b4ff (información, avisos)
Rojo:           #ff6b6b (negativos, errores)
Texto blanco:   #ffffff (contenido)
Texto muted:    #99999f (labels, ayuda)
```

**Tipografía:**
```
Encabezados (H1-H3): Bebas Neue, 44-64px, letter-spacing 2px
Cuerpo:               Inter, 14-16px, line-height 1.6
Labels:              Inter, 10-12px, color muted
```

**Espaciado (escala 4px):**
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- xxl: 48px

**Breakpoints (Responsive):**
- Mobile XS: 320px
- Mobile S: 375px
- Tablet: 768px
- Desktop: 1200px
- Desktop 4K: 1920px

### Mensajería clave

**Headline:** "Elige 15 cracks del Mundial 2026"

**Tagline:** "Acumula puntos basado en el desempeño real de tus jugadores. Sé el campeón de tus amigos."

**Tono:** Energético, accesible, competitivo sin ser agresivo. Español latino neutro.

---

## 03 · Alcance de V1

### ✅ Incluido en V1

**Funcionalidad Core:**
- [x] Autenticación (email + contraseña)
- [x] Constructor de equipo (15 jugadores, $100M presupuesto)
- [x] Selección de capitán por jornada
- [x] Dashboard con stats (posición, puntos, presupuesto)
- [x] Leaderboard/ranking
- [x] Sistema de cambios (1 libre/jornada, -$4M adicionales)
- [x] Visualización de próximos partidos
- [x] Reglas del juego completas
- [x] Responsive en 5 breakpoints

**Data & Lógica:**
- [x] 736 jugadores (posición, equipo, precio, forma)
- [x] 104 partidos distribuidos en 32 jornadas
- [x] Sistema de puntuación (goles +5, asistencias +3, etc.)
- [x] Bonus MVP (+10 pts)
- [x] Multiplicador capitán (x2 puntos)
- [x] Modelo UEFA (1 cambio libre Grupos, cambios por lesión Eliminación)

**Social:**
- [x] Ligas privadas (crear/unirse con código)
- [x] Invitaciones a amigos
- [x] Historial de cambios

### ❌ Fuera de alcance V1 (Para V2+)

- [ ] Autenticación social (Google, Apple)
- [ ] Subasta dinámica de precios
- [ ] Predicciones/apuestas
- [ ] Chat en vivo con amigos
- [ ] App móvil nativa (iOS/Android)
- [ ] Notificaciones push
- [ ] Análisis/estadísticas avanzadas
- [ ] Transmisión en vivo de partidos
- [ ] Sistema de premios/monetización

---

## 04 · Arquitectura técnica y costos

### Stack tecnológico

```
Frontend:
  • Lovable.dev (React + Tailwind)
  • Vercel (hosting + CDN)
  • Responsivo (mobile-first)

Backend:
  • Supabase (PostgreSQL + Auth + Realtime)
  • Edge Functions (validaciones, cálculos)

Base de datos:
  • PostgreSQL (Supabase)
  • Tablas: users, teams, players, matches, leagues, etc.

CDN/Assets:
  • Google Fonts (Bebas Neue, Inter)
  • Vercel Assets (logos, imágenes estáticas)
```

### Costos estimados

| Servicio | Costo/mes | Notas |
|----------|-----------|-------|
| Lovable.dev | $25 | Pro plan (o gratis trial 14 días) |
| Supabase | $0-25 | Gratuito hasta 50k inserciones/mes |
| Vercel | $0-20 | Gratuito para startups, pro si necesitas |
| Dominio | $8-15/año | GoDaddy, Namecheap, etc. |
| Email (Resend) | $0-20 | Gratis hasta 1k emails/día |
| **TOTAL V1** | **$33-70/mes** | Sin dominio (este es one-time) |

### Infraestructura mínima viable

```
Supabase (PostgreSQL):
- 5 GB almacenamiento (gratuito)
- 50,000 inserciones/mes (gratuito)
- 100 conexiones simultáneas
- Suficiente para 1-10k usuarios activos

Vercel:
- Deployment automático desde GitHub
- 100 GB bandwidth/mes (gratuito)
- Serverless functions sin costo
- Escalable a pro si crece
```

---

## 05 · Preparación previa

### Paso 5.1: Crear cuentas

1. **Lovable.dev** (antes Lovable AI)
   - Ve a lovable.dev
   - Regístrate con email o GitHub
   - Crea nuevo proyecto → selecciona "React + Tailwind"

2. **Supabase**
   - Ve a supabase.com
   - Regístrate con GitHub
   - Crea nuevo proyecto (región más cercana)
   - Anota: Project URL y Anon Key

3. **Vercel**
   - Ve a vercel.com
   - Conecta tu GitHub
   - Autoriza Vercel para deployments automáticos

4. **Dominio**
   - GoDaddy, Namecheap o Registro.SG (si estás en Latinoamérica)
   - Ej: fantasyfutboldeyeipi.com
   - Apunta DNS a Vercel (recibirás instrucciones al conectar)

### Paso 5.2: Preparar assets

**Logo:**
- SVG de Fantasy Fútbol (con fondo transparente)
- PNG 512×512 (fondo transparente)
- Guardar en `/public` de Lovable

**Imágenes de equipos:**
- 48 banderas de selecciones (emoji o SVG)
- Imágenes de estadios (opcional para V1, puede ser placeholder)

**Data de jugadores:**
- CSV o JSON con 736 jugadores
- Campos: id, nombre, equipo, posicion, precio_miles ($M), forma (0-99)
- Ejemplo:
```json
{
  "id": 1,
  "nombre": "Messi, L.",
  "equipo": "Argentina",
  "posicion": "DEL",
  "precio_millones": 12.0,
  "forma": 89
}
```

### Paso 5.3: Configurar variables de entorno

En Lovable, crear `.env.local`:
```
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=eyJhbGc...
REACT_APP_SITE_URL=https://fantasyfutboldeyeipi.com
```

---

## 06 · Esquema de base de datos

### Tablas principales

**users**
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE,
  nombre TEXT,
  presupuesto_inicial INT DEFAULT 100000000,
  presupuesto_usado INT DEFAULT 0,
  presupuesto_disponible INT GENERATED ALWAYS AS (presupuesto_inicial - presupuesto_usado) STORED,
  puntos_totales INT DEFAULT 0,
  posicion_ranking INT,
  jornada_creacion INT DEFAULT 1,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

**equipos_usuario**
```sql
CREATE TABLE equipos_usuario (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  jornada INT,
  jugadores JSONB, -- Array de 15 IDs de jugadores
  capitán_id UUID REFERENCES jugadores(id),
  cambios_hechos INT DEFAULT 0,
  penalizacion INT DEFAULT 0,
  puntos_jornada INT DEFAULT 0,
  created_at TIMESTAMP
);
```

**jugadores**
```sql
CREATE TABLE jugadores (
  id UUID PRIMARY KEY,
  nombre TEXT,
  equipo TEXT,
  posicion TEXT, -- POR, DEF, MED, DEL
  precio_millones DECIMAL(5,2),
  forma INT, -- 0-99
  estado TEXT DEFAULT 'activo', -- activo, lesionado, suspendido
  created_at TIMESTAMP
);
```

**partidos**
```sql
CREATE TABLE partidos (
  id UUID PRIMARY KEY,
  jornada INT,
  fase TEXT, -- grupos, eliminacion
  equipo1 TEXT,
  equipo2 TEXT,
  resultado TEXT, -- "3-1"
  mvp_id UUID REFERENCES jugadores(id),
  fecha DATE,
  hora TIME,
  created_at TIMESTAMP
);
```

**desempenos_jugador**
```sql
CREATE TABLE desempenos_jugador (
  id UUID PRIMARY KEY,
  jugador_id UUID REFERENCES jugadores(id),
  partido_id UUID REFERENCES partidos(id),
  goles INT DEFAULT 0,
  asistencias INT DEFAULT 0,
  clean_sheet BOOLEAN DEFAULT FALSE,
  paradas INT DEFAULT 0,
  goles_en_contra INT DEFAULT 0,
  tarjeta_amarilla INT DEFAULT 0,
  tarjeta_roja INT DEFAULT 0,
  es_mvp BOOLEAN DEFAULT FALSE,
  puntos_totales INT GENERATED ALWAYS AS (
    (goles * 5) + (asistencias * 3) + 
    (CASE WHEN clean_sheet THEN 4 ELSE 0 END) + (paradas * 1) +
    (goles_en_contra * -1) + (tarjeta_amarilla * -1) + (tarjeta_roja * -5) +
    (CASE WHEN es_mvp THEN 10 ELSE 0 END)
  ) STORED
);
```

**ligas_privadas**
```sql
CREATE TABLE ligas_privadas (
  id UUID PRIMARY KEY,
  nombre TEXT,
  codigo_invitacion TEXT UNIQUE,
  creador_id UUID REFERENCES users(id),
  miembros JSONB, -- Array de user IDs
  max_miembros INT DEFAULT 10,
  created_at TIMESTAMP
);
```

---

## 07 · Secuencia de ejecución

### Orden recomendado de prompts

1. **Prompt 1:** Setup base + navegación (1-2 h)
2. **Prompt 2:** Landing page + hero (1 h)
3. **Prompt 3:** Autenticación (sign up, login) (1.5 h)
4. **Prompt 4:** Team Builder - selección jugadores (2 h)
5. **Prompt 5:** Dashboard + stats (1.5 h)
6. **Prompt 6:** Leaderboard + ligas (1.5 h)
7. **Prompt 7:** Sistema capitán + cambios (1.5 h)
8. **Prompt 8:** Rules completas + copy (1 h)
9. **Prompt 9:** Responsive + mobile (1.5 h)
10. **Prompt 10:** Seed data + integraciones (1 h)

---

## 08 · Los 10 prompts maestros

### Prompt 1: Setup Base + Navegación (Lovable)

```
Voy a crear Fantasy Fútbol de Yeipi en Lovable.dev. Aquí están las especificaciones finales:

## IDENTIDAD
- Nombre: Fantasy Fútbol de Yeipi
- Tagline: "Acumula puntos basado en desempeño de jugadores"
- Paleta: Verde Neon #00e05a, Oro #f5c518, Negro #060c0e
- Tipografía: Bebas Neue (headers) + Inter (body)

## ESTRUCTURA INICIAL
Crea una app React con:
1. Header/Navigation con logo y menu (Home, Dashboard, Team Builder, Leaderboard, Rules)
2. Footer con links
3. Componente Layout base (responsive mobile-first)
4. Estilos CSS con variables de color personalizados

## ESPECIFICACIONES TÉCNICAS
- Stack: React + Tailwind + Supabase
- Responsive: 320px (mobile), 375px, 768px (tablet), 1200px, 1920px
- Paleta exacta: usa variables CSS para colores
- Fuentes: Google Fonts (Bebas Neue + Inter)
- Modo dark (fondo negro #060c0e)

## ESTRUCTURA DE CARPETAS
src/
├── components/
│   ├── Header.jsx
│   ├── Navigation.jsx
│   ├── Footer.jsx
│   └── Layout.jsx
├── pages/
│   ├── Home.jsx
│   ├── Dashboard.jsx
│   ├── TeamBuilder.jsx
│   ├── Leaderboard.jsx
│   └── Rules.jsx
├── styles/
│   └── globals.css
└── App.jsx

Genera código production-ready, comentado, que use Tailwind + componentes reutilizables.
```

### Prompt 2: Landing Page + Hero

```
Completa el componente Home.jsx para Fantasy Fútbol. Necesito:

## HERO SECTION
- H1: "Elige 15 Cracks del Mundial 2026"
- Párrafo: "Acumula puntos basado en el desempeño real de tus jugadores. Sé el campeón de tus amigos."
- CTA: Botón "EMPEZAR A JUGAR" (gradiente verde neon)
- Fondo: Hero gradient (negro a gris oscuro)

## FEATURE CARDS (6 cards)
1. ⚽ Elige 15 Jugadores | 11 en cancha + 4 cambios, presupuesto $100M
2. 📊 Puntos en Vivo | Goles, asistencias, clean sheets, MVP — actualización en tiempo real
3. 🔄 Cambios Estratégicos | 1 cambio libre por jornada en grupos, -$4M adicionales
4. 🏆 Ligas Privadas | Crea ligas con amigos o únete a públicas
5. ⭐ Bonus MVP | Jugador MVP del partido +10 pts adicionales
6. 👑 Sé el Campeón | 32 jornadas de competencia. Medallas de oro, plata y bronce

## ESTILOS
- Cards: grid 2 columnas (desktop), 1 (mobile)
- Hover: lift + glow verde neon
- Iconos: emoji (no SVG)
- Colores: fondo gris oscuro, borde sutil, hover verde neon

Usa Tailwind grid, responsive clases, transiciones suaves.
```

### Prompt 3: Autenticación (Sign Up + Login)

```
Crea sistema de autenticación con Supabase para Fantasy Fútbol:

## FUNCIONALIDAD
- Sign Up: email, nombre, contraseña
- Login: email + contraseña
- Logout: botón en header
- Estado usuario: localStorage + Supabase Auth

## FLUJO
1. Usuario no autenticado → ver solo Landing
2. Post-signup → Dashboard vacío con presupuesto $100M
3. Logged in → acceso a todas las secciones

## COMPONENTES
- SignUp.jsx: form con validación
- Login.jsx: form simple
- ProtectedRoute.jsx: redirige si no autenticado
- AuthContext.jsx: global state para usuario

## SUPABASE SETUP
- Enable Auth (email/password)
- Tabla "users": crea con trigger en auth.users
- Campos: id, email, nombre, presupuesto_inicial ($100M), puntos_totales (0)

Integra Supabase Auth, maneja errores (email duplicado, contraseña débil), 
valida inputs, usa JWT del navegador. Production-ready.
```

### Prompt 4: Team Builder - Selección Jugadores

```
Crea el componente TeamBuilder.jsx con:

## FUNCIONALIDAD CORE
- Muestra 736 jugadores (filtrados por posición/equipo/precio)
- Usuario elige 15 jugadores (11 en cancha, 4 cambios)
- Presupuesto en vivo: $100M total, muestra usado/disponible
- Validación: no puede pasar presupuesto ni duplicar jugadores

## ESTRUCTURA UI
- Header: Presupuesto panel ($usado / $total), selector Selección/Posición
- Grid jugadores: cards con nombre, equipo, precio, forma
- Cards seleccionables: toggle clase CSS 'selected'
- Sección 11 en cancha vs 4 cambios: visual clara (colores distintas)
- Botón CONFIRMAR EQUIPO: solo activo si 15 jugadores + presupuesto OK

## DATOS INICIALES
Seed 736 jugadores con estructura:
{
  id, nombre, equipo, posicion, precio_millones, forma
}

## CÁLCULOS EN VIVO
- presupuesto_disponible = 100M - suma(precios seleccionados)
- validar: no DEL sin DEF, distribuir posiciones
- contador: X/15 jugadores

Usa Supabase para cargar jugadores, Tailwind para grids,
realtime calcs en React state. Drag-drop opcional (V2).
```

### Prompt 5: Dashboard + Stats

```
Crea Dashboard.jsx mostrando:

## STAT CARDS (Grid 2×2)
1. Tu Posición: #1, 389 puntos
2. Presupuesto: $87.2M usado / $100M, barra progreso
3. Cambios Esta Jornada: 0/1, "Cambio libre disponible"
4. Próxima Jornada: 4, "Fase Grupos (8 total)"

## PRÓXIMOS PARTIDOS
- Grid 3 columnas: Argentina vs Suecia, México vs Japón, etc.
- Info: banderas, hora, jugadores en tu equipo en ese partido

## INFO BOXES
- 📊 Sistema de Cambios: explica 1 libre, -$4M, fase eliminación
- 👑 Sistema Capitán: elige capitán jornada, doble puntos
- ⭐ Sistema MVP: jugador partido +10 pts

## CÁLCULOS
- puntos_totales: suma de desempeños jornadas anteriores
- posicion_ranking: orden en liga actual
- presupuesto: trae de tabla users

Conecta Supabase para datos usuario, muestra actualizaciones
en tiempo real si hay nuevos desempeños.
```

### Prompt 6: Leaderboard + Ligas Privadas

```
Crea Leaderboard.jsx:

## RANKING GLOBAL
- Tabla 10 filas: #1 Tu Equipo (389 pts), #2-10 otros usuarios
- Columnas: Rank, Nombre, Liga, Puntos, Cambio posición (↑↓→)
- Top 3: emojis 👑 🥈 🥉
- Scroll: ver más usuarios

## LIGAS PRIVADAS
- Botones: "Crear Liga" + "Unirse a Liga"
- Panel "Mis Ligas": lista ligas donde estás
- Card por liga: nombre, miembros, código invitación (para copiar)

## FUNCIONALIDAD
- Crear liga: pop-up, genera código único (6 caracteres)
- Unirse: input código, validar y agregar usuario
- Ver ranking dentro de liga: filtra tabla a miembros liga

## DATOS
- Tabla ligas_privadas: id, nombre, codigo, creador, miembros[]
- Tabla users: liga_actual (FK)

Usa modales para crear/unir, genera códigos alphanumeric,
realtime updates con Supabase subscriptions.
```

### Prompt 7: Sistema Capitán + Cambios + MVP

```
Crea componentes para:

## SELECCIONAR CAPITÁN
- Modal/sidebar: "Elige capitán para Jornada X"
- Muestra 11 jugadores en cancha
- Click para seleccionar 1 capitán
- Indica: "Capitán acumula x2 puntos"

## HACER CAMBIOS
- Botón "Hacer Cambios" en dashboard
- Valida: 1 cambio gratis/jornada, -$4M si adicional
- En Eliminación: solo por lesión (checkbox lesionado)
- Retira jugador, agrega nuevo, actualiza presupuesto

## BONUS PUNTOS
- Calcular puntos con MVP: si es_mvp=true, +10 pts
- Calcular puntos con Capitán: si capitán=true, *2 puntos
- Ejemplo: Messi MVP + Capitán = (5 goles × 2) + 10 = 20 pts

## VALIDACIONES
- No permitir cambio si no hay presupuesto
- No permitir >1 cambio libre
- En eliminación: validar lesión_confirmada
- Mostrar penalizaciones aplicadas

Usa Supabase functions para cálculos, React state para UI,
transacciones para evitar race conditions.
```

### Prompt 8: Rules Completas + Copy

```
Crea Rules.jsx con todas las reglas:

## SECCIÓN 1: SISTEMA DE PUNTUACIÓN
Tabla 2 columnas:
POSITIVOS:
- Gol: +5 pts
- Asistencia: +3 pts
- Clean Sheet: +4 pts
- Parada (portero): +1 pt
- MVP: +10 pts
- Capitán: x2 puntos

NEGATIVOS:
- Gol en Contra: -1 pt
- Tarjeta Amarilla: -1 pt
- Tarjeta Roja: -5 pts

## SECCIÓN 2: FASES DEL TORNEO
- Fase Grupos (1-8): info estructura
- Fase Eliminación (R32-Final): info

## SECCIÓN 3: SISTEMA DE CAMBIOS (MODELO UEFA)
### Grupos:
- 1 cambio LIBRE por jornada
- Cambios adicionales: -$4M
- Free Hit: 1x por fase

### Eliminación:
- Cambios solo por LESIONES
- Cambios emergencia: GRATIS
- Sin Free Hit/Wildcard

## SECCIÓN 4: INFORMACIÓN GENERAL
- Presupuesto: $100M inicial
- Equipo: 15 jugadores (11 cancha + 4 cambios)
- Capitán: 1 por jornada, doble puntos
- Jornadas: 32 total (8 grupos + 24 eliminación)
- Lesiones/suspensiones: confirmadas antes del partido

Usa colores: verde para positivos, rojo para negativos,
dorado para capitán/MVP. Formato claro, ejemplos.
```

### Prompt 9: Responsive + Mobile Optimization

```
Optimiza para mobile:

## BREAKPOINTS (Tailwind)
- xs: 320px (iPhone 6/7/8)
- sm: 375px (iPhone X/11/12)
- md: 768px (iPad)
- lg: 1200px (desktop)
- xl: 1920px (4K)

## CAMBIOS POR BREAKPOINT
Mobile (320-375):
- Nav: hamburger menu (no horizontal links)
- Grids: 1 columna (cards, stats, leaderboard)
- Fonts: reducir espaciado, 14px body
- Botones: full-width, padding aumentado

Tablet (768):
- Nav: horizontal si cabe
- Grids: 2 columnas
- Modals: full-screen o centered

Desktop (1200+):
- Layout: max-width 1200px, centrado
- Grids: 3+ columnas

## TESTING
- Chrome DevTools: probar cada breakpoint
- Touch targets: mínimo 44px (botones)
- Overflow: no horizontal scroll
- Fonts: legibles en 320px

Usa Tailwind responsive clases (sm:, md:, lg:),
no custom media queries.
```

### Prompt 10: Seed Data + Integraciones Finales

```
Genera seed data y configura integraciones:

## SEED DATA
### Jugadores (736)
INSERT INTO jugadores VALUES:
- 48 selecciones
- ~15 jugadores por selección
- Posiciones: POR (2), DEF (4), MED (4), DEL (2) por selección
- Precios: $2-15M (estrellas más caras)
- Forma: random 60-99

Archivo: seed_jugadores.sql (ejecutar en Supabase SQL)

### Partidos (104)
- Jornadas 1-8: 24 partidos (6 por jornada, cada grupo)
- Jornadas 9-16: 8 partidos (R32), 4 (R16), 2 (Semis), 1 (Final) = 80
- Total: 104 partidos

Archivo: seed_partidos.sql

## INTEGRACIONES
1. Supabase: conecta auth, users, equipos, jugadores, partidos
2. Email (Resend): invitaciones a ligas
3. Analytics (Plausible): tracking eventos
4. Vercel: deploy automático

## POST-DEPLOY
- DNS: apuntar dominio a Vercel
- Variables env: SUPABASE_URL, ANON_KEY
- SSL: automático en Vercel
- Backups: habilitar en Supabase

Proporciona scripts SQL listos para ejecutar,
archivos .env configurados, documentación post-deploy.
```

---

## 09 · Configuración post-build

### Paso 9.1: Vercel + Dominio

1. **Conectar GitHub** (ya hecho en prep)
2. **Deployment automático:**
   - Vercel detecta cambios en GitHub
   - Auto-deploy a staging en cada PR
   - Auto-deploy a producción en merge a main

3. **Conectar dominio:**
   - En Vercel: Settings → Domains
   - Agrega: fantasyfutboldeyeipi.com
   - Copia registros DNS (Vercel proporciona)
   - En GoDaddy/registrador: pega registros A y CNAME
   - Espera 24-48h para propagación

### Paso 9.2: Supabase + Backups

1. **Enable Backups** (pro plan, o manual):
   - Project Settings → Database → Backups
   - Daily backups recomendado

2. **Enable Realtime** (para actualizaciones en vivo):
   - SQL Editor → Realtime → ON para tablas clave
   - Tables: desempenos_jugador, equipos_usuario

3. **Row Level Security (RLS)**:
   ```sql
   ALTER TABLE users ENABLE ROW LEVEL SECURITY;
   CREATE POLICY "Users can view own data" 
   ON users FOR SELECT 
   USING (auth.uid() = id);
   ```

### Paso 9.3: Email (Resend)

1. Cuenta Resend (resend.com)
2. Verificar dominio
3. Crear template: "Invitación a Liga"
4. Guardar API key en .env

---

## 10 · QA antes de mostrar a usuarios

### Checklist de Testing

**Autenticación:**
- [ ] Sign up con email nuevo → crear usuario
- [ ] Login correcto → acceso
- [ ] Contraseña incorrecta → error
- [ ] Logout → limpiar session

**Team Builder:**
- [ ] Cargar 736 jugadores sin lag
- [ ] Seleccionar 15 → presupuesto actualiza en vivo
- [ ] Presupuesto: 100M - suma(precios) correcto
- [ ] No permitir >15 jugadores
- [ ] Guardar equipo → persiste en BD

**Dashboard:**
- [ ] Mostrar stats correctas
- [ ] Próximos partidos carga
- [ ] Info boxes legibles

**Cambios & Capitán:**
- [ ] 1 cambio libre/jornada OK
- [ ] -$4M penalización aplica
- [ ] Capitán: x2 puntos calcula bien
- [ ] En eliminación: solo lesión

**Leaderboard:**
- [ ] Ranking ordena por puntos DESC
- [ ] Ligas privadas crean código único
- [ ] Unirse a liga con código funciona

**Responsive:**
- [ ] 320px: no horizontal scroll, taps legales
- [ ] 768px: layout correcto
- [ ] 1200px: centrado, max-width respetado

**Performance:**
- [ ] Carga inicial <3s
- [ ] Smooth scroll/transiciones (60fps)
- [ ] Sin console errors
- [ ] Images optimizadas

**Copy:**
- [ ] 0 typos (Yeipi Copywriter revisa)
- [ ] Tono consistente
- [ ] Términos explicados

---

## 11 · Plan de lanzamiento 30 días

### Semana 1: Soft Launch (Usuarios Beta)
- Día 1: Deploy a fantasyfutboldeyeipi.com
- Día 2-3: QA interna + correcciones bugs críticos
- Día 4: Invita 10-20 usuarios de confianza (testers)
- Día 5-7: Feedback beta → prioriza bugs, UX issues

### Semana 2: Hard Launch Público
- Día 8: Press/social media anuncio
- Día 9-14: Monitorea performance, bugs
- Registra primeros 100-500 usuarios
- Feedback: documentar en GitHub Issues

### Semanas 3-4: Optimización & V1.1
- Día 15+: Fix bugs reportados
- Analytics: qué features usan más
- Plan V2 basado en feedback
- Email: newsletter con roadmap

### Roadmap V2 (Mes 2+)
- Predicciones (si usuarios piden)
- Autenticación social (Google)
- App móvil (Flutter o React Native)
- Notificaciones push
- Chat ligas privadas

---

## APÉNDICE A · Copy Listo para Pegar

### Email Invitación a Liga
```
Subject: ¡Únete a mi liga en Fantasy Fútbol de Yeipi!

Hola {{nombre}},

{{invitador}} te ha invitado a unirse a su liga en Fantasy Fútbol de Yeipi.

Liga: {{liga_nombre}}
Código: {{codigo}}

👉 Ve a fantasyfutboldeyeipi.com, crea tu cuenta, y usa el código arriba 
para unirte a la liga. ¡Vamos a competir en el Mundial 2026!

¿Preguntas? Visita nuestras reglas: https://fantasyfutboldeyeipi.com/rules

¡Que gane el mejor gestor!
El equipo de Fantasy Fútbol
```

### Landing - Sección Copy
```
HERO:
"Elige 15 cracks del Mundial 2026. Acumula puntos basado en el desempeño 
real de tus jugadores. Sé el campeón de tus amigos."

FEATURE 1:
"Elige 15 Jugadores"
"Selecciona 15 futbolistas (11 en cancha + 4 cambios) de las 48 selecciones 
nacionales con presupuesto de $100M."

FEATURE 2:
"Puntos en Vivo"
"Goles, asistencias, paradas, tarjetas — cada acción suma. Actualización 
en tiempo real durante los partidos."

FEATURE 3:
"Cambios Estratégicos"
"1 cambio libre por jornada en grupos. Cambios adicionales con penalización. 
En eliminación, solo cambios por lesiones."

FEATURE 4:
"Ligas Privadas"
"Crea ligas con amigos o únete a ligas públicas. Comparte tu código 
de invitación y compite."

FEATURE 5:
"Bonus MVP"
"El jugador designado MVP del partido gana +10 pts adicionales. 
Identificado automáticamente tras cada jornada."

FEATURE 6:
"Sé el Campeón"
"32 jornadas de competencia. Medallas de oro, plata y bronce para 
los mejores estrategas."
```

---

## APÉNDICE B · Troubleshooting Lovable

### Problema: "Supabase no conecta"
**Solución:**
- Verifica REACT_APP_SUPABASE_URL en .env
- Verifica REACT_APP_SUPABASE_ANON_KEY
- Check Supabase Project Settings → API
- Reinicia Lovable editor (Ctrl+Shift+R)

### Problema: "CSS no aplica colores"
**Solución:**
- Tailwind vs CSS variables: mezcla ambas
- Define en globals.css: `--verde-neon: #00e05a`
- Usa en Tailwind: `bg-[var(--verde-neon)]` o `text-[#00e05a]`

### Problema: "Jugadores cargan lento (736 registros)"
**Solución:**
- Pagination: load 50 por página, lazy-load resto
- Index en Supabase: CREATE INDEX idx_posicion ON jugadores(posicion)
- Filtros antes del SELECT

### Problema: "RLS bloquea consultas"
**Solución:**
- Desactiva RLS en development
- En production: crea policies explícitas
- Test con Supabase SQL editor primero

---

## APÉNDICE C · Opciones de Hosting Después de V1

### Opción 1: Status Quo (Recomendada para V1)
- **Frontend:** Vercel (gratis/pro)
- **Backend:** Supabase (gratis con límites)
- **Dominio:** GoDaddy ($10-15/año)
- **Total:** $25-40/mes + dominio
- **Ventaja:** Escalable, sin mantenimiento, CDN global

### Opción 2: VPS Completo (Si crece mucho)
- **VPS:** DigitalOcean, Linode ($5-20/mes)
- **Frontend:** Vercel sigue siendo mejor
- **Backend:** Supabase → PostgreSQL propio
- **Email:** Sendgrid o Mailgun
- **Total:** $50-100/mes
- **Ventaja:** Control total, costo predecible

### Opción 3: Serverless + CDN (Escalable)
- **Frontend:** Vercel (ya estás)
- **Backend:** AWS Lambda + DynamoDB
- **CDN:** CloudFlare ($0-200/mes)
- **Total:** $0-200/mes (paga solo por uso)
- **Ventaja:** Escala con demanda, cero mantenimiento

### Recomendación para MVP/V1:
**Usa Opción 1** (Vercel + Supabase). Costos mínimos, escalable, 
zero-ops. Migra a Opción 2/3 si llegas a 50k+ usuarios activos/mes.

---

## RESUMEN FINAL

| Fase | Horas | Deliverables |
|------|-------|--------------|
| Setup + Prep | 4 | Cuentas, assets, DB schema |
| Prompts 1-5 | 8 | Frontend core + auth |
| Prompts 6-8 | 6 | Features + reglas |
| Prompt 9-10 | 4 | Mobile + seed data |
| QA + Deploy | 3 | Testing + Vercel |
| **TOTAL** | **25h** | **App live** |

**Post-launch (Semana 1):** 5-10h monitoreando, bugs, feedback

**Timeline:** 3-4 jornadas de 6-8h = App live en producción

**Costo:** $50-100/mes (sin dominio)

---

**Generado:** 26 de Abril, 2026  
**Para:** Fantasy Fútbol de Yeipi v1.0  
**Herramienta:** Lovable.dev + Supabase + Vercel

*Esta guía es un mapeo completo de especificaciones a ejecución. Sigue los prompts en orden, ajusta copay según feedback real, y lanza cuando pases QA.*
