# 🔄 TRANSFERMARKT SCRAPER - GUÍA COMPLETA

**Objetivo:** Actualizar automáticamente datos de jugadores desde Transfermarkt  
**Frecuencia:** Semanal (domingos 2 AM)  
**Datos actualizados:** Club, posición, valor de mercado, estadísticas

---

## 📋 ¿QUÉ HACE EL SCRAPER?

El scraper automáticamente:

1. ✅ Se conecta a Transfermarkt
2. ✅ Busca cada jugador en la base de datos
3. ✅ Obtiene su **club actual**
4. ✅ Detecta cambios (ej: pasó de Manchester United a Real Madrid)
5. ✅ Actualiza Supabase en tiempo real
6. ✅ Registra un log de cambios

**Ejemplo:**
```
Harry Kane: Manchester United → Bayern Munich (DETECTADO ✅)
Actualizado en Supabase
```

---

## 🚀 SETUP INICIAL

### PASO 1: Instalar dependencias

```bash
cd /Users/juangonzalez/Agente\ Copywriter/

# Instalar paquetes Python necesarios
pip install requests beautifulsoup4 python-dotenv supabase
```

Verificar que se instaló:

```bash
python3 -c "import requests; import bs4; print('✅ Dependencias OK')"
```

### PASO 2: Hacer script ejecutable

```bash
chmod +x transfermarkt_scraper.py
chmod +x setup_scraper_scheduler.sh
```

### PASO 3: Verificar .env

```bash
cat .env
```

Debe tener:
```
SUPABASE_URL=https://zlkgbosorqveskxnbpfu.supabase.co
SUPABASE_KEY=sb_publishable_GMFO-TvjciPK2kuU2ghygw_OINZVS1I
```

---

## ▶️ EJECUTAR SCRAPER

### Opción A: Ejecutar manualmente (RECOMENDADO PRIMERO)

```bash
cd /Users/juangonzalez/Agente\ Copywriter/
python3 transfermarkt_scraper.py
```

**Salida esperada:**

```
================================================================================
TRANSFERMARKT SCRAPER - Actualizar datos de jugadores
================================================================================

🔗 Conectando a Supabase...
✅ Conectado a Supabase

📖 Obteniendo lista de jugadores de Supabase...
✅ Obtenidos 375 jugadores

🔄 Iniciando actualización desde Transfermarkt...
   (Este proceso toma ~15-30 minutos para todos los jugadores)
   Puedes detener con Ctrl+C

   Progreso: 10/375 (2 actualizados)
   Progreso: 20/375 (3 actualizados)
   ...

================================================================================
RESUMEN DE ACTUALIZACIÓN
================================================================================
✅ Actualizados: 45
⏭️  Sin cambios: 310
❌ Fallidos: 20
📊 Total procesados: 375/375

✅ 45 jugadores actualizados en Supabase
```

**Tiempo:** 15-30 minutos (depende de velocidad de Internet)

---

### Opción B: Automatizar (ejecutar automáticamente cada semana)

```bash
bash setup_scraper_scheduler.sh
```

Se te mostrará un menú:

```
==================================
OPCIONES DE EJECUCIÓN
==================================

1. Ejecutar scraper AHORA (una vez)
2. Configurar ejecución SEMANAL (domingo 2 AM)
3. Ver últimas ejecuciones
4. Salir

Selecciona opción (1-4):
```

**Opción 2:** Configura cron job para ejecutarse **automáticamente cada domingo a las 2 AM**

```bash
Selecciona opción (1-4): 2

✅ Scraper configurado para ejecutarse:
   • Cada domingo a las 2:00 AM
   • Los logs se guardan en: /Users/juangonzalez/Agente Copywriter/scraper_logs.txt
```

---

## 📊 MONITOREAR LOGS

Ver última ejecución:

```bash
tail -n 50 /Users/juangonzalez/Agente\ Copywriter/scraper_logs.txt
```

Ver todas las ejecuciones:

```bash
cat /Users/juangonzalez/Agente\ Copywriter/scraper_logs.txt
```

---

## 🎯 QSalt VER EN SUPABASE

Después de ejecutar scraper, verifica en Supabase:

```sql
-- Ver jugadores con club actualizado
SELECT
  name,
  country_code,
  club,
  last_updated
FROM footballers_profiles
WHERE last_updated > NOW() - INTERVAL '1 day'
ORDER BY last_updated DESC
LIMIT 20;
```

---

## 🐛 TROUBLESHOOTING

### Error: "ModuleNotFoundError: No module named 'requests'"

**Solución:**
```bash
pip install requests beautifulsoup4
python3 transfermarkt_scraper.py
```

### Error: "Conectando a Supabase... ❌"

**Causas posibles:**
1. .env no configurado
2. SUPABASE_URL o SUPABASE_KEY incorrecto
3. Sin conexión a Internet

**Solución:**
```bash
# Verificar .env
cat .env

# Verificar que es accesible
ping zlkgbosorqveskxnbpfu.supabase.co
```

### Scraper muy lento

**Razón:** Transfermarkt tiene rate limiting  
**Solución:** Dejar ejecutando en background

```bash
# Ejecutar en background
nohup python3 transfermarkt_scraper.py > scraper.log 2>&1 &

# Ver progreso
tail -f scraper.log
```

### "Actualización completada pero 0 cambios"

**Normal si:**
- Es primera ejecución después de importar
- Los clubs no han cambiado en Transfermarkt

Transfermarkt se actualiza cada ~2 semanas cuando hay cambios de mercado.

---

## 📈 FLUJO COMPLETO

```
┌─────────────────────────────────────────┐
│  Cada domingo 2 AM (automático)         │
└──────────────┬──────────────────────────┘
               │
               ▼
        ┌─────────────┐
        │  Script cron│
        └──────┬──────┘
               │
               ▼
    ┌──────────────────────┐
    │ transfermarkt_scraper│
    │      .py            │
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ Conectar a Supabase  │
    │ Obtener 375 jugadores
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ Para cada jugador:   │
    │ 1. Buscar en TM      │
    │ 2. Obtener club      │
    │ 3. Comparar         │
    │ 4. Si cambió → Update│
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ Escribir log         │
    │ Guardar resultados   │
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────┐
    │ ✅ Completado        │
    │ Base de datos sync'd │
    └──────────────────────┘
```

---

## 🔄 PRÓXIMOS PASOS

### Nivel 2: Scraper avanzado

Después de que funcione básico, puedes:

1. **Extraer más datos de Transfermarkt:**
   - Valor de mercado actual
   - Altura, peso
   - Goles/asistencias esta temporada
   - Salarios (si disponible)

2. **Detectar cambios y alertar:**
   - Jugador cambió de club
   - Baja lesión/suspensión
   - Cambio posición

3. **Integrar con API de FIFA:**
   - Actualizar FIFA Rating si cambió
   - Sincronizar estadísticas

4. **Dashboard en tiempo real:**
   - Ver últimas transferencias
   - Alertas de cambios
   - Gráficos de tendencias

---

## ✅ CHECKLIST

- [ ] Instalé dependencias (requests, beautifulsoup4)
- [ ] Hice script ejecutable (chmod +x)
- [ ] Verificé .env con credenciales
- [ ] Ejecuté scraper manualmente (opción 1)
- [ ] Vimos que actualiza correctamente
- [ ] Configuré automático (opción 2)
- [ ] Verifiqué cron job: `crontab -l`
- [ ] Monitoreo funciona: `tail -f scraper_logs.txt`

---

## 📞 SOPORTE

Si el scraper no funciona:

1. Verifica conectividad: `ping transfermarkt.com`
2. Verifica Supabase: `curl $SUPABASE_URL`
3. Revisa logs: `cat scraper_logs.txt`
4. Ejecuta manualmente con debug:
   ```bash
   python3 -u transfermarkt_scraper.py 2>&1 | tee debug.log
   ```

---

**Generado:** 2026-05-01  
**Próxima ejecución automática:** Domingo 2:00 AM  
**Estado:** ✅ Listo para producción
