# 🚀 GUÍA PASO A PASO - IMPLEMENTACIÓN EN REACT
## Fantasy Fútbol de Yeipi v3.0 → React

**Recomendación:** CLAUDE CODE (React)  
**Timeline:** 2-3 semanas para MVP  
**Complejidad:** Media-Alta (state management + validaciones)

---

## ⚙️ ARQUITECTURA GENERAL

```
src/
├── App.jsx                          # Root component + state management
├── hooks/                           # Custom hooks reutilizables
│   ├── usePresupuesto.js           # Manejo presupuesto $100M
│   ├── useCambios.js               # Validación cambios
│   └── useFase.js                  # Estado actual (Grupos/Eliminación)
├── components/
│   ├── Navigation.jsx               # Header + nav tabs
│   ├── sections/
│   │   ├── Home.jsx                # Landing hero
│   │   ├── Dashboard.jsx           # Stats + próximos partidos
│   │   ├── TeamBuilder.jsx         # Selección jugadores
│   │   ├── Leaderboard.jsx         # Rankings
│   │   ├── News.jsx                # Noticias partidos
│   │   ├── Rules.jsx               # Reglas completas
│   │   └── Transfers.jsx           # Cambios equipo
│   └── common/
│       ├── Card.jsx                # Card reusable
│       ├── Button.jsx              # Button reusable
│       ├── PresupuestoPanel.jsx    # Display presupuesto
│       ├── CambiosCounter.jsx      # Contador cambios
│       └── PlayerCard.jsx          # Card jugador
├── utils/
│   ├── calcularPuntos.js           # Lógica puntuación
│   ├── validarCambio.js            # Valida reglas cambios
│   ├── aplicarPenalizacion.js      # -$4M penalización
│   ├── agregarBonosMVP.js          # +10 pts MVP
│   └── constants.js                # Constantes (presupuesto, etc)
├── styles/
│   ├── global.css                  # Variables CSS
│   ├── components.css              # Estilos componentes
│   └── responsive.css              # Media queries
├── data/
│   ├── jugadores.json              # 736 jugadores mock
│   ├── partidos.json               # 104 partidos mock
│   └── selecciones.json            # 48 selecciones
└── index.js
```

---

## 📋 FASE 1: SETUP INICIAL

### Paso 1.1: Crear proyecto React
```bash
npx create-react-app fantasy-futbol-yeipi
cd fantasy-futbol-yeipi
npm install
```

### Paso 1.2: Instalar dependencias
```bash
npm install axios react-router-dom zustand  # para state management
```

### Paso 1.3: Configurar estructura
```bash
mkdir -p src/{hooks,components/{sections,common},utils,styles,data}
```

### Paso 1.4: Copiar estilos CSS
- Copiar las variables CSS del HTML (colores, tipografía, spacing)
- Crear `src/styles/global.css` con:
  - Variables CSS (--verde-neon, --oro, --negro, etc.)
  - Estilos base (body, h1-h3, p, button, etc.)
  - Responsive breakpoints (320px, 375px, 768px, 1200px, 1920px)

---

## 📊 FASE 2: STATE MANAGEMENT

### Paso 2.1: Crear App.jsx con estado principal
**Archivo:** `src/App.jsx`

```javascript
import React, { useState, useReducer } from 'react';
import Navigation from './components/Navigation';

// Estado inicial
const ESTADO_INICIAL = {
  presupuesto_total: 100000000,      // $100M
  presupuesto_usado: 87200000,       // $87.2M (ejemplo)
  fase_actual: 'grupos',              // 'grupos' o 'eliminacion'
  jornada_actual: 4,                  // 1-8 (grupos), 9-16 (eliminación)
  cambios: {
    cambios_libres: 1,               // 1 por jornada
    cambios_usados: 0,
    penalizacion_total: 0            // en $
  },
  equipo: [],                         // 11 jugadores seleccionados
  puntos_totales: 389,
  posicion_ranking: 1,
  free_hit_disponible: true
};

// Reducer para manejar cambios de estado
const estadoReducer = (estado, accion) => {
  switch(accion.type) {
    case 'AGREGAR_JUGADOR':
      return {
        ...estado,
        equipo: [...estado.equipo, accion.payload],
        presupuesto_usado: estado.presupuesto_usado + accion.payload.precio
      };
    case 'HACER_CAMBIO':
      return {
        ...estado,
        cambios: {
          ...estado.cambios,
          cambios_usados: estado.cambios.cambios_usados + 1,
          penalizacion_total: accion.payload.es_adicional ? 
            estado.cambios.penalizacion_total + 4000000 : 
            estado.cambios.penalizacion_total
        }
      };
    case 'ACTUALIZAR_FASE':
      return {
        ...estado,
        fase_actual: accion.payload,
        cambios: { ...estado.cambios, cambios_usados: 0 }
      };
    case 'AGREGAR_PUNTOS':
      return {
        ...estado,
        puntos_totales: estado.puntos_totales + accion.payload
      };
    default:
      return estado;
  }
};

function App() {
  const [estado, dispatch] = useReducer(estadoReducer, ESTADO_INICIAL);
  const [seccionActiva, setSeccionActiva] = useState('home');

  return (
    <div className="app">
      <Navigation 
        seccionActiva={seccionActiva}
        setSeccionActiva={setSeccionActiva}
      />
      {/* Render secciones según seccionActiva */}
      {/* Pasar estado y dispatch como props */}
    </div>
  );
}

export default App;
```

### Paso 2.2: Crear hooks personalizados

**Archivo:** `src/hooks/usePresupuesto.js`
```javascript
export const usePresupuesto = (estado) => {
  return {
    total: estado.presupuesto_total,
    usado: estado.presupuesto_usado,
    disponible: estado.presupuesto_total - estado.presupuesto_usado - (estado.cambios.penalizacion_total || 0),
    porcentaje: Math.round((estado.presupuesto_usado / estado.presupuesto_total) * 100)
  };
};
```

**Archivo:** `src/hooks/useCambios.js`
```javascript
export const useCambios = (estado) => {
  const { fase_actual, cambios } = estado;
  
  return {
    cambiosLibres: cambios.cambios_libres - cambios.cambios_usados,
    cambiosUsados: cambios.cambios_usados,
    penalizacion: cambios.penalizacion_total,
    puedeHacerCambio: cambios.cambios_usados < cambios.cambios_libres,
    soloLesion: fase_actual === 'eliminacion'
  };
};
```

**Archivo:** `src/hooks/useFase.js`
```javascript
export const useFase = (estado) => {
  const { fase_actual, jornada_actual } = estado;
  
  return {
    esGrupos: fase_actual === 'grupos',
    esEliminacion: fase_actual === 'eliminacion',
    faseText: fase_actual === 'grupos' ? 'Fase Grupos' : 'Fase Eliminación',
    jornadaText: jornada_actual <= 8 ? `${jornada_actual} de 8` : `${jornada_actual - 8}`,
    totalJornadas: jornada_actual <= 8 ? 8 : 8
  };
};
```

---

## 🎮 FASE 3: LÓGICA DE PUNTUACIÓN

**Archivo:** `src/utils/calcularPuntos.js`

```javascript
export const PUNTUACION = {
  GOL: 5,
  ASISTENCIA: 3,
  CLEAN_SHEET: 4,
  PARADA: 1,
  GOOL_EN_CONTRA: -1,
  TARJETA_AMARILLA: -1,
  TARJETA_ROJA: -5,
  MVP: 10  // BONUS NUEVO
};

export const calcularPuntosJugador = (desempen, esMVP = false) => {
  let puntos = 0;

  // Acciones positivas
  if (desempen.goles) puntos += desempen.goles * PUNTUACION.GOL;
  if (desempen.asistencias) puntos += desempen.asistencias * PUNTUACION.ASISTENCIA;
  if (desempen.cleanSheet) puntos += PUNTUACION.CLEAN_SHEET;
  if (desempen.paradas) puntos += desempen.paradas * PUNTUACION.PARADA;

  // Acciones negativas
  if (desempen.golesEnContra) puntos += desempen.golesEnContra * PUNTUACION.GOOL_EN_CONTRA;
  if (desempen.tarjetasAmarillas) puntos += desempen.tarjetasAmarillas * PUNTUACION.TARJETA_AMARILLA;
  if (desempen.tarjetasRojas) puntos += desempen.tarjetasRojas * PUNTUACION.TARJETA_ROJA;

  // MVP bonus
  if (esMVP) puntos += PUNTUACION.MVP;

  return puntos;
};

export const calcularPuntosEquipo = (equipo, desempenos) => {
  return equipo.reduce((total, jugador) => {
    const desempen = desempenos[jugador.id] || {};
    const esMVP = desempen.mvp === true;
    return total + calcularPuntosJugador(desempen, esMVP);
  }, 0);
};
```

**Archivo:** `src/utils/validarCambio.js`

```javascript
export const validarCambio = (estado, jugadorNuevo, jugadorAntiguo) => {
  const { fase_actual, cambios, presupuesto_usado, presupuesto_total } = estado;
  const { puedeHacerCambio } = require('../hooks/useCambios')(estado);
  
  // En eliminación, solo por lesión
  if (fase_actual === 'eliminacion' && !jugadorAntiguo.lesion) {
    return { valido: false, error: 'Solo cambios por lesión en eliminación' };
  }

  // Verificar presupuesto disponible para cambios adicionales
  if (!puedeHacerCambio) {
    const costoAdicional = 4000000; // $4M
    const presupuestoDisponible = presupuesto_total - presupuesto_usado;
    
    if (presupuestoDisponible < costoAdicional) {
      return { valido: false, error: 'Presupuesto insuficiente para cambio adicional' };
    }
  }

  return { valido: true, error: null };
};
```

---

## 🏗️ FASE 4: COMPONENTES PRINCIPALES

### Paso 4.1: Navigation.jsx
```javascript
// src/components/Navigation.jsx
export default function Navigation({ seccionActiva, setSeccionActiva }) {
  const secciones = [
    { id: 'home', label: '⚽ Inicio', icon: '🏠' },
    { id: 'dashboard', label: '📊 Dashboard', icon: '📊' },
    { id: 'teambuilder', label: '🔨 Construir', icon: '🔨' },
    { id: 'leaderboard', label: '🏆 Ranking', icon: '🏆' },
    { id: 'rules', label: '📋 Reglas', icon: '📋' }
  ];

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-logo">Fantasy Fútbol</div>
        <ul className="nav-links">
          {secciones.map(s => (
            <li key={s.id}>
              <a 
                href={`#${s.id}`}
                className={`nav-link ${seccionActiva === s.id ? 'active' : ''}`}
                onClick={() => setSeccionActiva(s.id)}
              >
                {s.icon} {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
```

### Paso 4.2: PresupuestoPanel.jsx
```javascript
// src/components/common/PresupuestoPanel.jsx
import { usePresupuesto } from '../../hooks/usePresupuesto';

export default function PresupuestoPanel({ estado }) {
  const { total, usado, disponible, porcentaje } = usePresupuesto(estado);

  return (
    <div className="presupuesto-panel">
      <div className="presupuesto-item">
        <div className="presupuesto-label">Presupuesto Total</div>
        <div className="presupuesto-valor">${(total / 1000000).toFixed(1)}M</div>
      </div>
      <div className="presupuesto-item warning">
        <div className="presupuesto-label">Usado</div>
        <div className="presupuesto-valor">${(usado / 1000000).toFixed(1)}M</div>
        <div className="presupuesto-bar">
          <div className="presupuesto-fill" style={{ width: `${porcentaje}%` }}></div>
        </div>
      </div>
      <div className="presupuesto-item success">
        <div className="presupuesto-label">Disponible</div>
        <div className="presupuesto-valor">${(disponible / 1000000).toFixed(1)}M</div>
      </div>
    </div>
  );
}
```

### Paso 4.3: CambiosCounter.jsx
```javascript
// src/components/common/CambiosCounter.jsx
import { useCambios } from '../../hooks/useCambios';

export default function CambiosCounter({ estado }) {
  const { cambiosLibres, soloLesion } = useCambios(estado);

  return (
    <div className="cambios-counter">
      <div className="counter-item">
        <div className="counter-label">Cambios Esta Jornada</div>
        <div className="counter-value">
          {estado.cambios.cambios_usados}/{estado.cambios.cambios_libres}
        </div>
        {cambiosLibres > 0 ? (
          <div className="counter-status success">✅ Cambio libre disponible</div>
        ) : (
          <div className="counter-status warning">⚠️ Cambios adicionales: -$4M</div>
        )}
      </div>
      {soloLesion && (
        <div className="counter-info">🔒 Fase Eliminación: Solo cambios por lesión</div>
      )}
    </div>
  );
}
```

### Paso 4.4: TeamBuilder.jsx (Principal)
```javascript
// src/components/sections/TeamBuilder.jsx
import { useState } from 'react';
import PlayerCard from '../common/PlayerCard';
import { validarCambio } from '../../utils/validarCambio';
import { usePresupuesto } from '../../hooks/usePresupuesto';

export default function TeamBuilder({ estado, dispatch, jugadores }) {
  const [seleccionados, setSeleccionados] = useState(estado.equipo);
  const presupuesto = usePresupuesto(estado);

  const manejarSeleccion = (jugador) => {
    if (seleccionados.includes(jugador.id)) {
      // Remover
      setSeleccionados(seleccionados.filter(id => id !== jugador.id));
    } else {
      // Agregar si hay espacio y presupuesto
      if (seleccionados.length < 11) {
        if (presupuesto.disponible >= jugador.precio) {
          setSeleccionados([...seleccionados, jugador.id]);
        }
      }
    }
  };

  return (
    <section id="teambuilder" className="section">
      <div className="container">
        <h2>Construir Mi Equipo</h2>
        
        {/* Presupuesto */}
        <PresupuestoPanel estado={estado} />
        
        {/* Selecciona por posición */}
        <div className="posiciones">
          {['POR', 'DEF', 'MED', 'DEL'].map(pos => (
            <div key={pos} className="posicion-group">
              <h3>{pos}</h3>
              <div className="players-grid">
                {jugadores
                  .filter(j => j.posicion === pos)
                  .map(j => (
                    <PlayerCard
                      key={j.id}
                      jugador={j}
                      seleccionado={seleccionados.includes(j.id)}
                      onClick={() => manejarSeleccion(j)}
                    />
                  ))
                }
              </div>
            </div>
          ))}
        </div>

        {/* Resumen */}
        <div className="equipo-resumen">
          <div>{seleccionados.length}/11 Jugadores</div>
          <div>Presupuesto: ${(presupuesto.disponible / 1000000).toFixed(1)}M disponible</div>
          <button className="btn-primary" disabled={seleccionados.length < 11}>
            Guardar Equipo
          </button>
        </div>
      </div>
    </section>
  );
}
```

---

## 📱 FASE 5: SECCIONES RESTANTES

### Paso 5.1: Dashboard.jsx
```javascript
// src/components/sections/Dashboard.jsx
import { useFase } from '../../hooks/useFase';

export default function Dashboard({ estado }) {
  const fase = useFase(estado);

  return (
    <section id="dashboard" className="section">
      <div className="container">
        <h2>Mi Dashboard</h2>

        {/* Stats */}
        <div className="stat-row">
          <StatCard label="Tu Posición" value={`🥇 #${estado.posicion_ranking}`} 
            subtitle={`${estado.puntos_totales} PUNTOS`} />
          <PresupuestoPanel estado={estado} />
          <CambiosCounter estado={estado} />
          <StatCard label="Próxima Jornada" value={estado.jornada_actual} 
            subtitle={fase.faseText} />
        </div>

        {/* Próximos Partidos */}
        <div className="proximos-partidos">
          <h3>Próximos Partidos</h3>
          {/* Renderizar próximos 3 partidos */}
        </div>
      </div>
    </section>
  );
}
```

### Paso 5.2: Rules.jsx
```javascript
// src/components/sections/Rules.jsx
export default function Rules() {
  return (
    <section id="rules" className="section">
      <div className="container">
        <h2>📋 Reglas del Juego</h2>

        {/* Sistema de Puntuación */}
        <Card>
          <h3>Sistema de Puntuación por Desempeño</h3>
          <div className="puntuacion-grid">
            <div className="positivas">
              <h4>Acciones Positivas</h4>
              <PuntuacionItem label="Gol" valor="+5 pts" />
              <PuntuacionItem label="Asistencia" valor="+3 pts" />
              <PuntuacionItem label="Clean Sheet" valor="+4 pts" />
              <PuntuacionItem label="Parada (Portero)" valor="+1 pt" />
              <PuntuacionItem label="🌟 MVP del Partido" valor="+10 pts" />
            </div>
            <div className="negativas">
              <h4>Acciones Negativas</h4>
              <PuntuacionItem label="Gol en Contra" valor="-1 pt" />
              <PuntuacionItem label="Tarjeta Amarilla" valor="-1 pt" />
              <PuntuacionItem label="Tarjeta Roja" valor="-5 pts" />
            </div>
          </div>
        </Card>

        {/* Fases */}
        <Card>
          <h3>Fases del Torneo</h3>
          <FaseInfo titulo="Fase de Grupos" 
            descripcion="Jornadas 1-8"
            detalles={[
              '✅ 1 cambio LIBRE por jornada',
              '💰 Cambios adicionales: -$4M',
              '🎪 Free Hit: 1x por fase'
            ]}
          />
          <FaseInfo titulo="Fase Eliminación" 
            descripcion="R32-Final"
            detalles={[
              '🔒 Cambios solo por LESIONES',
              '✅ Cambios de emergencia: GRATIS',
              '🚫 Sin Free Hit ni Wildcard'
            ]}
          />
        </Card>
      </div>
    </section>
  );
}
```

---

## 🔗 FASE 6: INTEGRACIÓN DATA

**Archivo:** `src/data/jugadores.json` (Estructura)
```json
{
  "jugadores": [
    {
      "id": 1,
      "nombre": "Messi, L.",
      "equipo": "Argentina",
      "posicion": "DEL",
      "precio": 12000000,
      "forma": 89,
      "tipo": "Top Scorer"
    }
    // ... 735 jugadores más
  ]
}
```

**Archivo:** `src/data/partidos.json` (Estructura)
```json
{
  "partidos": [
    {
      "id": 1,
      "jornada": 1,
      "fase": "grupos",
      "equipo1": "Argentina",
      "equipo2": "Suecia",
      "resultado": "3-1",
      "fecha": "2026-06-14",
      "hora": "19:00",
      "mvp": 1
    }
    // ... 103 partidos más
  ]
}
```

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

### Phase 1: Setup
- [ ] Proyecto React creado
- [ ] Dependencias instaladas
- [ ] Estructura de carpetas lista
- [ ] Estilos CSS configurados

### Phase 2: State Management
- [ ] App.jsx con reducer
- [ ] usePresupuesto hook
- [ ] useCambios hook
- [ ] useFase hook

### Phase 3: Lógica
- [ ] calcularPuntos.js
- [ ] validarCambio.js
- [ ] aplicarPenalizacion.js
- [ ] agregarBonosMVP.js

### Phase 4: Componentes
- [ ] Navigation.jsx
- [ ] PresupuestoPanel.jsx
- [ ] CambiosCounter.jsx
- [ ] PlayerCard.jsx
- [ ] TeamBuilder.jsx

### Phase 5: Secciones
- [ ] Home.jsx
- [ ] Dashboard.jsx
- [ ] Leaderboard.jsx
- [ ] News.jsx
- [ ] Rules.jsx

### Phase 6: Data
- [ ] jugadores.json (736)
- [ ] partidos.json (104)
- [ ] selecciones.json (48)
- [ ] Importar en componentes

### Phase 7: Testing
- [ ] Validar presupuesto
- [ ] Validar cambios
- [ ] Validar puntuación
- [ ] Responsive testing

### Phase 8: Backend (Futuro)
- [ ] API presupuesto
- [ ] API cambios
- [ ] API puntuación
- [ ] Persistencia datos

---

## 🎯 ESTIMACIÓN DE TIEMPO

| Fase | Horas | Prioridad |
|------|-------|-----------|
| Setup | 2h | 🔴 |
| State Management | 3h | 🔴 |
| Lógica | 4h | 🔴 |
| Componentes | 6h | 🟠 |
| Secciones | 5h | 🟠 |
| Data | 2h | 🟠 |
| Testing | 3h | 🟠 |
| **TOTAL MVP** | **25h** | |
| Backend | 15h | 🟡 |
| Deployment | 3h | 🟡 |

---

## 📚 RECURSOS CLAVE

- `Fantasy_Futbol_Yeipi.html` - Referencia visual/estructura
- `DOCUMENTO_MASTER_Fantasy_Futbol.docx` - Especificaciones técnicas
- `MANUAL_MARCA_Fantasy_Futbol.docx` - Variables CSS, tipografía
- `REPORTE_FINAL_V3_COMPLETO.md` - Specs finales

---

**Próximo paso:** Comenzar con Phase 1: Setup (Crear proyecto React)

Generado: 26 de Abril, 2026  
Versión: 1.0  
Herramienta recomendada: CLAUDE CODE (React)
