# Validación Transversal E2E - Mundial 2026

**Objetivo:** Validar que todas las features funcionan correctamente en conjunto sin errores, con buena performance y responsiveness.

---

## 📋 CHECKLIST DE VALIDACIÓN

### 1️⃣ CALENDARIO (/calendario)

#### Visual & Datos
- [ ] Header amarillo visible con ícono Calendar
- [ ] Título "Calendario de Partidos" y subtitle "Mundial 2026 - Fixture Completa"
- [ ] Partidos agrupados correctamente por fecha (orden ascendente)
- [ ] Fechas formateadas correctamente (ej: "Jueves, 11 de junio de 2026")
- [ ] Badge "JORNADA DEL DÍA" aparece solo para hoy
- [ ] Línea divisoria amarilla entre fechas
- [ ] 104 partidos totales cargados (64 grupos + 32 eliminatorias + 8 playoff)

#### Tarjetas de Partidos
- [ ] Grid responsive correcto:
  - Mobile (375px): 1 columna
  - Tablet (768px): 2 columnas
  - Desktop (1280px): 3 columnas
- [ ] Fondo blanco, bordes sutiles visibles
- [ ] Scores mostrados correctamente:
  - Partidos sin jugar: "_-_"
  - Partidos jugados: "1-2" (score real)
- [ ] Score en recuadro negro visible y legible
- [ ] Información adicional (Hora, Estadio, Partido #) visible
- [ ] Status badges correctos (si aplica)
- [ ] Hover effects funcionan (shadow sutil)

#### Data & Performance
- [ ] RPC get_all_matches() retorna 104 resultados
- [ ] Carga inicial < 2 segundos
- [ ] No hay errores en consola
- [ ] Timezone detectado y mostrado en footer

---

### 2️⃣ ESTADÍSTICAS (/estadisticas)

#### Visual & Datos
- [ ] Header visible con título "Estadísticas del Mundial 2026"
- [ ] Botón atrás (← ) funcional
- [ ] 4 tarjetas de resumen:
  - Goles Totales (amarillo)
  - Promedio por Partido (azul)
  - Minutos por Gol (púrpura)
  - Partidos Jugados (esmeralda)

#### Gráfico de Goles por Fecha
- [ ] Gráfico de barras vertical visible
- [ ] Barras amarillas con gradiente
- [ ] Altura proporcional a goles
- [ ] Labels de fecha y cantidad visible
- [ ] Responsive (se ajusta en mobile)

#### Top 10 Máximos Goleadores
- [ ] Tabla visible con 10 filas
- [ ] Columnas: Pos, Jugador, Equipo, Goles, Partidos
- [ ] Medallas emoji (🥇🥈🥉) para top 3
- [ ] Números (#4, #5, etc.) para resto
- [ ] Hover effects en filas

#### Estadísticas por Equipo
- [ ] Tabla con columnas: Equipo, PJ, G, E, P, GF, GC, DG, Pts
- [ ] Bandera emoji visible para cada equipo
- [ ] Colores por columna: Wins (verde), Draws (azul), Losses (rojo)
- [ ] Goal difference con signo (+/-)
- [ ] Ordenado por puntos descendentes

#### Estadísticas por Jugador
- [ ] 4 botones de posición: Porteros, Defensas, Mediocampistas, Delanteros
- [ ] Al seleccionar posición: tabla aparece
- [ ] Tabla con columnas: Jugador, Equipo, Goles, Asistencias, Minutos
- [ ] Sin seleccionar: mensaje "Selecciona una posición..."
- [ ] Toggle funciona (click nuevamente deselecciona)

#### Performance
- [ ] Todas las queries cargan en paralelo
- [ ] Carga total < 3 segundos
- [ ] No hay errores en consola
- [ ] Smooth scrolling en tablas

---

### 3️⃣ TEAM DETAIL (/mi-equipo/$teamId)

#### Header
- [ ] Avatar del equipo visible
- [ ] Nombre del equipo correcto (no "Mi equipo")
- [ ] Puntos totales en esquina superior derecha
- [ ] Botón atrás funcional

#### 3D Field (Formación 4-3-3)
- [ ] Campo verde con líneas blancas visible
- [ ] 11 jugadores en posiciones de formación:
  - 1 GK (portero, al frente)
  - 4 DEF (defensas, segunda línea)
  - 3 MID (mediocampistas, tercera línea)
  - 3 FWD (delanteros, cuarta línea)
- [ ] Números y nombres de jugadores visibles
- [ ] Uniforme color azul (default)
- [ ] Responsive (se ajusta en mobile)

#### Jornada Points Scroll
- [ ] Scroll horizontal funciona (flechas left/right)
- [ ] Muestra J1, J2, J3, etc.
- [ ] Puntos de esa jornada visible (+X)
- [ ] Acumulado correcto
- [ ] Mobile: scroll táctil funciona

#### Calendar Module
- [ ] 3 secciones: Ayer, Hoy, Mañana
- [ ] **Ayer (rojo):** 
  - Score final visible (1-2)
  - Sello "FINALIZADO"
  - Ganaste/Perdiste/Empate indicado
- [ ] **Hoy (ámbar):**
  - Hora del partido
  - Sello "HOY"
  - Estado "vs" (sin score)
- [ ] **Mañana (azul):**
  - Hora del partido
  - Sello "MAÑANA"

#### Performance
- [ ] 4 queries en paralelo cargan correctamente
- [ ] Carga total < 2.5 segundos
- [ ] No hay errores en consola

---

### 4️⃣ LIGAS PRIVADAS (/leagues)

#### Listado de Ligas
- [ ] Página carga correctamente
- [ ] Muestra todas las ligas del usuario
- [ ] Para cada liga: nombre, badge "Liga privada", miembros, puntos totales
- [ ] Botón para crear nueva liga
- [ ] Botón para unirse a liga con código

#### Detalle de Liga (/leagues/$leagueId)
- [ ] Nombre liga visible
- [ ] Badge "Liga privada" visible
- [ ] 4 tarjetas de stats:
  - Miembros
  - Promedio puntos
  - Máximo puntaje
  - Diferencia
- [ ] Podio visual (🥇🥈🥉) con top 3
- [ ] Avatar + team_name + total_points visible
- [ ] Ranking table completo con posiciones
- [ ] H2H (Head to Head) jornada a jornada funciona
- [ ] RLS funciona: solo miembros ven detalle (si privada)

---

### 5️⃣ NAVEGACIÓN ENTRE SECCIONES

#### Menu/Navbar
- [ ] Links visibles para:
  - Inicio / Home
  - Calendario
  - Estadísticas
  - Mi Equipo
  - Mis Ligas
  - Logout
- [ ] Links funcionales (navegan correctamente)
- [ ] Link activo resaltado (si aplica)
- [ ] Responsive en mobile (hamburger menu, etc.)

#### Navegación Breadcrumb
- [ ] Botones "atrás" funcionan en todas las secciones
- [ ] Rutas correctas (no hay loops de navegación)

#### Cross-section Links
- [ ] Desde Calendario → se puede ir a Estadísticas
- [ ] Desde Estadísticas → se puede ir a Team Detail
- [ ] Desde Team Detail → se puede ir a Ligas
- [ ] Desde Ligas → se puede ir a Calendario

---

### 6️⃣ RESPONSIVENESS

#### Mobile (375px)
- [ ] Calendario: 1 columna, layout compacto
- [ ] Estadísticas: tablas scrollables horizontalmente
- [ ] Team Detail: field redimensionado correctamente
- [ ] Ligas: layout apilado
- [ ] Texto legible (no se corta)
- [ ] Botones clickeables (min 44x44 px)

#### Tablet (768px)
- [ ] Calendario: 2 columnas
- [ ] Estadísticas: visible sin scroll horizontal
- [ ] Team Detail: proporcionado correctamente
- [ ] Ligas: 2 columnas si aplica

#### Desktop (1280px)
- [ ] Calendario: 3 columnas
- [ ] Estadísticas: todas las tablas visibles
- [ ] Team Detail: 100% funcional
- [ ] Ligas: layout óptimo

#### Viewport Testing
- [ ] Prueba en Chrome DevTools (Responsive Design Mode)
- [ ] Prueba en dispositivo real si es posible
- [ ] Orientación portrait y landscape (mobile)

---

### 7️⃣ PERFORMANCE

#### Carga Inicial
- [ ] Página principal carga < 2 segundos
- [ ] Calendario carga < 2 segundos (104 partidos)
- [ ] Estadísticas carga < 3 segundos (5 queries)
- [ ] Team Detail carga < 2.5 segundos (4 queries)

#### Network Requests
- [ ] Usar DevTools → Network tab
- [ ] Validar que no hay requests duplicados
- [ ] Validar que no hay requests innecesarios
- [ ] Supabase queries optimizadas (usar índices)

#### Bundle Size
- [ ] Validar en DevTools → Application → Lighthouse
- [ ] Score Performance > 80
- [ ] No hay console warnings/errors

---

### 8️⃣ CONSOLE & ERRORS

#### Console Clean
- [ ] F12 → Console tab
- [ ] Navega por todas las secciones
- [ ] No hay errores rojos (Errors)
- [ ] No hay warnings amarillos (Warnings) relevantes
- [ ] No hay "undefined" logs

#### Errores Comunes a Verificar
- [ ] ❌ "Cannot read property 'X' of undefined"
- [ ] ❌ "RPC not found"
- [ ] ❌ "CORS errors"
- [ ] ❌ "Supabase authentication failed"
- [ ] ❌ "Infinite loops en queries"

---

### 9️⃣ DATOS & INTEGRIDAD

#### Datos Consistentes
- [ ] Calendario: 104 partidos exactos
- [ ] Estadísticas: cálculos correctos (totales, promedios)
- [ ] Team Detail: datos del equipo correctos
- [ ] Ligas: membresía y puntos correctos

#### RLS (Row Level Security)
- [ ] Ligas privadas: solo miembros ven detalle
- [ ] Ligas públicas: cualquiera ve detalle
- [ ] Team data: accessible sin restricciones
- [ ] Estadísticas: accesibles públicamente

#### Datos Dinámicos
- [ ] Si se agregan nuevos partidos, aparecen en calendario
- [ ] Si cambian scores, se actualizan en estadísticas
- [ ] Si se agregan jugadores, aparecen en team detail
- [ ] Si se crean ligas, aparecen en listado

---

### 🔟 STYLING & UX

#### Brand Consistency
- [ ] Colores Yeipi: Amarillo (#FFD700), Negro (#000000), Blanco
- [ ] Tipografía consistente (font-family, weights)
- [ ] Spacing consistente (padding, margin)
- [ ] Iconos lucide-react consistentes

#### Visual Feedback
- [ ] Hover effects en botones
- [ ] Click feedback (color change, shadow)
- [ ] Loading states (spinner ⚙️) visibles
- [ ] Error states visible si aplica

#### Dark Mode
- [ ] NO debe haber tema oscuro en estas secciones
- [ ] Fondo blanco/claro
- [ ] Texto oscuro/negro
- [ ] Contraste accesible (WCAG AA)

---

## 📝 REPORTE FINAL

**Fecha:** _______________
**Tester:** _______________

### Resumen
- [ ] Todos los items validados correctamente
- [ ] X errores encontrados (especificar abajo)
- [ ] Listo para producción

### Errores Encontrados (si hay)
```
1. 
2. 
3. 
```

### Notas Adicionales
```


```

---

## 🚀 Próximos Pasos (Si Aplica)

- [ ] Fijar errores encontrados
- [ ] Re-validar secciones corregidas
- [ ] Deploy a producción
- [ ] Comunicar cambios a stakeholders
