# BRIEF PARA YEIPI PROGRAMADOR
## Revisión Completa Fantasy Fútbol de Yeipi

**PRIORIDAD:** CRÍTICA  
**FECHA:** 25 de Abril, 2026  
**RESPONSABLE:** Yeipi Programador  

---

## 🔴 PROBLEMAS IDENTIFICADOS

### 1. ERRORES FUNCIONALES CRÍTICOS

#### Problema 1: Presupuesto Confuso
- **Estado Actual:** Landing dice "presupuesto limitado" (confuso)
- **Requerimiento:** €100M (o $100M en dólares)
- **Acción:** Cambiar símbolo € a $ (dólar americano)
- **Impacto:** Alto - Afecta credibilidad del proyecto

#### Problema 2: Sistema de Cambios Incorrecto
- **Estado Actual:** "Transferencias ilimitadas" en cada jornada
- **Requerimiento Real:** Basado en Fantasy UEFA
  - **Fase Grupos:** 3 jornadas, cambios permitidos por jornada
  - **Fase Eliminación:** Cambios directos únicamente
- **Acción:** Implementar modelo UEFA
- **Impacto:** Crítico - Cambia toda la mecánica del juego

#### Problema 3: Estructura de Jornadas
- **Estado Actual:** No especifica límites de cambios por fase
- **Requerimiento:**
  - Fase Grupos (Jornadas 1-8): Max cambios por jornada
  - Fase Eliminación (R32-Final): Cambios directos solo entre fases
- **Acción:** Definir límites exactos según UEFA
- **Impacto:** Crítico - Afecta gameplay y estrategia

---

## 📋 TAREAS DE REVISIÓN UI/UX

### Revisión Técnica
- [ ] Revisar responsive en 5 breakpoints (mobile XS, S, tablet, desktop, 4K)
- [ ] Validar contraste de colores (WCAG AA minimum)
- [ ] Revisar performance (tiempo de carga, animaciones suaves)
- [ ] Validar accesibilidad (navegación por teclado, screen readers)
- [ ] Revisar nomenclatura variables CSS (consistencia)

### Revisión de Diseño
- [ ] Jerarquía visual en todas las pantallas
- [ ] Consistencia de espaciado (escala 4px)
- [ ] Consistencia de bordes y radius
- [ ] Consistencia de sombras y profundidad
- [ ] Validar uso de color según manual de marca

### Revisión de Contenido
- [ ] Validar todos los textos (ortografía, coherencia)
- [ ] Revisar terminología (consistencia)
- [ ] Validar números y datos (48, 736, 104, 32, €100M)
- [ ] Revisar llamadas a acción (botones claros)
- [ ] Validar flujos de navegación

### Revisión de Funcionalidad
- [ ] Testing clickeo en todos los botones
- [ ] Testing navegación entre pantallas
- [ ] Testing responsive (resize window, mobile simulado)
- [ ] Testing interactividad (hover, selecciones)
- [ ] Testing formularios (inputs, validaciones)

---

## 🔧 CAMBIOS REQUERIDOS

### CAMBIO 1: Símbolo de Moneda
**Ubicación:** Todas las referencias a presupuesto  
**Cambio:** € (Euro) → $ (Dólar)  
**Ejemplos:**
- "€100M presupuesto" → "$100M presupuesto"
- "€12.0M" → "$12.0M"
- "€3M disponibles" → "$3M disponibles"
- Landing: "presupuesto limitado" → ELIMINAR (NO es limitado, es fijo de $100M)

### CAMBIO 2: Sistema de Transferencias (Implementar UEFA)
**Modelo UEFA Fantasy:**

#### Fase de Grupos (Jornadas 1-8)
```
- Presupuesto: $100M (fijo)
- Cambios por jornada: 1 cambio libre
- Cambios adicionales: $4M de penalización por cambio
- Free Hit: Opción de cambiar equipo completo 1x por fase (resetea luego)
- Bancarios: 4 jugadores en banca (máx 2 del mismo equipo)
```

#### Fase Eliminación (R32-Final)
```
- Presupuesto: Mantiene acumulado
- Cambios: Solo cuando hay lesiones/suspensiones
- Wildcards/Free Hit: Ya gastados
- Descartes: Pueden descartar jugadores lesionados
```

#### Dashboard Presupuesto
```
Mostrar:
- Presupuesto Total: $100M
- Presupuesto Usado: $87.2M
- Presupuesto Disponible: $12.8M
- Cambios Usados Esta Jornada: 0/1 libre
- Penalización de Cambios: $0 (o -$4M si usó cambio adicional)
```

### CAMBIO 3: UI de Transferencias Rediseñada
**Nueva Pantalla Transfers:**
- Mostrar jugador actual + jugador para cambiar
- Mostrar dinero que libera + dinero que cuesta
- Mostrar si es cambio libre o con penalización
- Mostrar cambios restantes esta jornada
- Botón "CONFIRMAR CAMBIO" con confirmación

---

## 📐 MODELO TÉCNICO A IMPLEMENTAR

### Data Structure
```javascript
// Sistema de presupuesto y cambios
{
  equipoUsuario: {
    presupuesto_total: 100000000, // $100M en centavos
    presupuesto_usado: 87200000,
    presupuesto_disponible: 12800000,
    fase_actual: "grupos", // "grupos" o "eliminacion"
    jornada_actual: 4,
    cambios: {
      cambios_libres_esta_jornada: 1,
      cambios_usados_esta_jornada: 0,
      penalizacion_total: 0,
      free_hit_disponible: true,
      wildcard_disponible: true
    },
    jugadores_banco: 4,
    max_por_equipo: 3
  }
}
```

### Lógica de Cambios
```
if (fase === "grupos") {
  if (cambios_usados_esta_jornada === 0) {
    // Cambio libre
    costo_transferencia = 0;
  } else {
    // Cambios adicionales con penalización
    costo_transferencia = 4000000; // $4M
  }
} else if (fase === "eliminacion") {
  // Solo cambios por emergencias (lesiones/suspensiones)
  if (jugador_lesionado || jugador_suspendido) {
    costo_transferencia = 0;
  } else {
    // No permitir cambio
    mostrar_error("No se permiten cambios en esta fase");
  }
}
```

---

## 🎯 EVALUACIÓN HERRAMIENTA

### Pregunta Crítica: ¿Claude Design o Claude Code?

**Criterios a Evaluar:**
1. ¿Puede Claude Design manejar lógica de presupuesto/cambios compleja?
2. ¿Es más eficiente codificar en React/HTML que en Canva?
3. ¿Qué herramienta produce mejor resultado final?
4. ¿Qué herramienta es más mantenible a futuro?

**Recomendación a Proporcionar:**
- Si la lógica es compleja → Claude Code (React)
- Si es solo UI/presentación → Claude Design
- **Nuestro caso:** Lógica de presupuesto + sistema de cambios → PROBABLEMENTE CLAUDE CODE (React)

---

## ✅ CHECKLIST DE REVISIÓN

### Funcionalidad
- [ ] Presupuesto mostrado correctamente ($100M)
- [ ] Símbolo € cambiado a $
- [ ] Transferencias no son ilimitadas
- [ ] Sistema de cambios implementado según jornada
- [ ] Penalizaciones de cambios calculadas
- [ ] Free Hit disponible (Fase Grupos)
- [ ] Límites de cambios por equipo (máx 3)
- [ ] Cambios no permitidos en eliminación (sin lesión)

### UI/UX
- [ ] Todos los textos correctos y coherentes
- [ ] Colores exactos al Manual de Marca
- [ ] Tipografía Bebas Neue + Inter
- [ ] Responsive en 5 breakpoints
- [ ] Animaciones suaves
- [ ] Jerarquía visual clara
- [ ] Accesibilidad WCAG AA

### Documentación
- [ ] Actualizar Manual de Marca si es necesario
- [ ] Actualizar Documento Master con nuevo modelo
- [ ] Documentar sistema de presupuesto y cambios
- [ ] Crear guía de cambios/transferencias

---

## 📝 ENTREGABLES DE YEIPI PROGRAMADOR

1. **Proyecto Revisado:** Fantasy_Futbol_Yeipi_v2.html (corregido)
2. **Reporte de Revisión:** Hallazgos UI/UX + recomendaciones
3. **Reporte de Cambios:** Qué se modificó y por qué
4. **Evaluación Herramienta:** ¿Claude Design o Claude Code?
5. **Roadmap Técnico:** Próximas mejoras y V2

---

**FECHA ENTREGA:** Hoy (25 de Abril, 2026)  
**URGENCIA:** ALTA  
**CALIDAD REQUERIDA:** 10/10  

Yeipi Programador, procede con la revisión completa. 🚀
