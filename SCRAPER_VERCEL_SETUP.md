# 🚀 SCRAPER EN VERCEL - GUÍA SETUP

**Opción 3:** Ejecutar scraper en la nube (sin problemas de dependencias locales)

---

## ✅ VENTAJAS DE VERCEL

✅ Sin instalación de dependencias locales  
✅ Ejecutar automáticamente cada semana  
✅ Logs y monitoreo incluido  
✅ Gratis para uso bajo  
✅ Escala automática  

---

## 📋 REQUISITOS

1. Cuenta GitHub (para conectar Vercel)
2. Proyecto en GitHub
3. Credenciales Supabase (ya tenemos)

---

## 🔧 PASO 1: Preparar Repositorio GitHub

### 1.1 Crear repositorio

```bash
cd /Users/juangonzalez/Agente\ Copywriter/

git init
git add .
git commit -m "Initial commit: World Cup 2026 players scraper"
```

### 1.2 Subir a GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/agente-copywriter.git
git branch -M main
git push -u origin main
```

Reemplaza `YOUR_USERNAME` con tu usuario de GitHub.

---

## ☁️ PASO 2: Desplegar en Vercel

### 2.1 Conectar a Vercel

1. Ve a: **https://vercel.com**
2. Click **"Sign Up"** con GitHub
3. Autoriza Vercel en GitHub
4. Click **"New Project"**
5. Selecciona tu repositorio `agente-copywriter`
6. Click **"Import"**

### 2.2 Configurar Variables de Entorno

En la pantalla de Vercel, agrega las variables:

```
SUPABASE_URL = https://zlkgbosorqveskxnbpfu.supabase.co
SUPABASE_KEY = sb_publishable_GMFO-TvjciPK2kuU2ghygw_OINZVS1I
```

Click **"Deploy"**

**Espera 3-5 minutos** mientras Vercel construye y despliega.

### 2.3 Confirmar Deployment

Vercel mostrará:
```
✅ Production Deployment Ready
https://agente-copywriter-xyz.vercel.app
```

Tu scraper estará en:
```
https://agente-copywriter-xyz.vercel.app/api/scraper
```

---

## 🔄 PASO 3: Ejecutar Scraper Manualmente

### 3.1 Test (sin actualizar)

```bash
curl "https://agente-copywriter-xyz.vercel.app/api/scraper?dry_run=true&limit=10"
```

**Respuesta esperada:**
```json
{
  "status": "success",
  "stats": {
    "updated": 5,
    "skipped": 5,
    "failed": 0,
    "total_processed": 10
  },
  "dry_run": true
}
```

### 3.2 Ejecutar en Producción

```bash
curl "https://agente-copywriter-xyz.vercel.app/api/scraper"
```

**Respuesta:**
```json
{
  "status": "success",
  "stats": {
    "updated": 45,
    "skipped": 310,
    "failed": 20,
    "total_processed": 375
  }
}
```

---

## ⏰ PASO 4: Automatizar Ejecución Semanal

### Opción A: Usar cron-job.org (RECOMENDADO)

1. Ve a: **https://cron-job.org/en/**
2. Click **"Login"** (crear cuenta gratis si no tienes)
3. Click **"Create cronjob"**
4. Configura:
   - **URL:** `https://agente-copywriter-xyz.vercel.app/api/scraper`
   - **Execution time:** Cada domingo 2:00 AM
   - **Notification:** Tu email (para alertas)

5. Click **"Create"**

**Listo!** El scraper se ejecutará automáticamente cada domingo.

### Opción B: Usar GitHub Actions

1. Crea archivo: `.github/workflows/scraper.yml`

```yaml
name: Weekly Scraper

on:
  schedule:
    - cron: '0 2 * * 0'  # Domingo 2 AM UTC

jobs:
  scrape:
    runs-on: ubuntu-latest
    steps:
      - name: Run Scraper
        run: |
          curl -X POST "https://agente-copywriter-xyz.vercel.app/api/scraper"
```

2. Push a GitHub
3. GitHub Actions ejecutará automáticamente cada domingo

---

## 📊 MONITOREAR EXECUCIÓN

### Ver logs en Vercel

1. Ve a: **https://vercel.com/dashboard**
2. Selecciona tu proyecto
3. Click **"Deployments"**
4. Click en el deployment más reciente
5. Ver sección **"Functions"** para logs

### Ver últimas ejecuciones

```bash
# En Supabase SQL Editor:
SELECT
  name,
  country_code,
  club,
  last_updated
FROM footballers_profiles
WHERE last_updated > NOW() - INTERVAL '24 hours'
ORDER BY last_updated DESC
LIMIT 20;
```

---

## 🐛 TROUBLESHOOTING

### Error: "Supabase connection failed"

**Causa:** Credenciales incorrectas  
**Solución:**
1. Ve a Vercel Dashboard → Settings
2. Verifica SUPABASE_URL y SUPABASE_KEY
3. Redeploy: `git push`

### Error: "Module not found"

**Causa:** requirements.txt no se instaló  
**Solución:**
1. Verifica requirements.txt existe
2. Redeploy: `git push`

### Scraper muy lento

**Solución:** Limitar jugadores con parámetro:
```bash
curl "https://agente-copywriter-xyz.vercel.app/api/scraper?limit=50"
```

---

## 📈 PRÓXIMOS PASOS

### Mejorar el scraper

1. **Extraer más datos:**
   - Valor de mercado
   - Estadísticas de temporada
   - Lesiones

2. **Enviar notificaciones:**
   - Email si hay cambios importantes
   - Slack webhook si jugador cambió de club

3. **Dashboard:**
   - Visualizar cambios semanales
   - Alertas automáticas

---

## ✅ CHECKLIST

- [ ] Repositorio GitHub creado
- [ ] Código pusheado a GitHub
- [ ] Vercel conectado y desplegado
- [ ] Variables de entorno configuradas
- [ ] URL del scraper funciona
- [ ] Test dry_run successful
- [ ] Scraper real ejecutado
- [ ] Cron job configurado (cron-job.org o GitHub Actions)
- [ ] Supabase datos actualizados

---

## 📞 URLS ÚTILES

- Vercel: https://vercel.com
- cron-job.org: https://cron-job.org
- Supabase: https://app.supabase.com
- Tu scraper: https://agente-copywriter-xyz.vercel.app/api/scraper

---

**Generado:** 2026-05-01  
**Status:** ✅ Listo para desplegar en Vercel
