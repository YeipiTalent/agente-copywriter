# 🚀 SETUP VERCEL SCRAPER - PASO A PASO (1 OPCIÓN POR PASO)

**Tiempo total:** ~15 minutos  
**Dificultad:** Fácil  
**Resultado:** Scraper automático en la nube cada domingo 2 AM

---

## ✅ PASO 1: Crear Repositorio GitHub

### 1.1 Ve a GitHub
```
https://github.com/new
```

### 1.2 Crea el repositorio

- **Repository name:** `agente-copywriter`
- **Description:** `FIFA 2026 Players Squad Builder with Transfermarkt Scraper`
- **Public:** ✅ Sí (Vercel lo necesita)
- Click **"Create repository"**

### 1.3 Inicializar en tu Mac

```bash
cd /Users/juangonzalez/Agente\ Copywriter/

git init
git add .
git commit -m "Initial: World Cup 2026 players with Vercel scraper"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/agente-copywriter.git
git push -u origin main
```

**Reemplaza `YOUR_USERNAME` con tu usuario de GitHub**

**✅ Cuando veas:** `Everything up-to-date` → PASO 1 COMPLETADO

---

## ✅ PASO 2: Desplegar en Vercel

### 2.1 Ve a Vercel
```
https://vercel.com/signup
```

### 2.2 Sign up con GitHub

- Click **"Sign up"**
- Click **"Continue with GitHub"**
- Autoriza Vercel en tu cuenta de GitHub

### 2.3 Importar proyecto

1. Después de autenticarse, verás **"New Project"**
2. Click **"New Project"**
3. Busca y selecciona: **`agente-copywriter`**
4. Click **"Import"**

### 2.4 Configurar variables de entorno

En la pantalla de Vercel, verás **"Environment Variables"**

Agrega estas dos:

```
SUPABASE_URL = https://zlkgbosorqveskxnbpfu.supabase.co
SUPABASE_KEY = sb_publishable_GMFO-TvjciPK2kuU2ghygw_OINZVS1I
```

Click **"Deploy"**

**⏳ Espera 3-5 minutos mientras despliega**

**✅ Cuando veas:** `✓ Production Deployment Ready` → PASO 2 COMPLETADO

---

## ✅ PASO 3: Obtener URL del Scraper

### 3.1 Copiar URL

En Vercel, verás algo como:
```
Domains
https://agente-copywriter-xyz12345.vercel.app
```

**Tu URL del scraper es:**
```
https://agente-copywriter-xyz12345.vercel.app/api/scraper
```

(Copia esta URL, la necesitarás en el Paso 4)

### 3.2 Verificar que funciona

En Terminal, ejecuta:

```bash
curl "https://agente-copywriter-xyz12345.vercel.app/api/scraper?dry_run=true&limit=10"
```

**Deberías ver:**
```json
{
  "status": "success",
  "stats": {
    "updated": 5,
    "skipped": 5,
    "failed": 0,
    "dry_run": true
  }
}
```

**✅ Si ves esto → PASO 3 COMPLETADO**

---

## ✅ PASO 4: Ejecutar Scraper Real

### 4.1 Una sola vez para confirmar

```bash
curl "https://agente-copywriter-xyz12345.vercel.app/api/scraper"
```

**Deberías ver:**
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

### 4.2 Verificar en Supabase

En Supabase SQL Editor, ejecuta:

```sql
SELECT COUNT(*) as total_updated
FROM footballers_profiles
WHERE last_updated > NOW() - INTERVAL '1 hour';
```

**Deberías ver:** Un número > 0 (significa que se actualizó)

**✅ Si funciona → PASO 4 COMPLETADO**

---

## ✅ PASO 5: Automatizar para Ejecutarse Cada Domingo 2 AM

### 5.1 Ve a cron-job.org

```
https://cron-job.org/en/
```

### 5.2 Sign up

- Email: Tu email
- Password: Crea una contraseña
- Click **"Sign up"**
- Verifica email (click link en email)

### 5.3 Crear cron job

1. Click **"Create cronjob"**
2. Rellena así:

```
Title:           FIFA Scraper Weekly
URL:             https://agente-copywriter-xyz12345.vercel.app/api/scraper
Execution time:  Select "Every Sunday" at "2:00 AM"
Notification:    Tu email
```

3. Click **"Create"**

**✅ Verás:** `Cronjob successfully created` → PASO 5 COMPLETADO

---

## ✅ PASO 6: Verificar que Todo Funciona

### 6.1 Esperar al domingo 2 AM (o hacer test)

Para hacer test YA, ve a cron-job.org y click el botón **"Test"** en tu job.

### 6.2 Confirmar en Supabase

Cada domingo después de las 2 AM, ejecuta en SQL Editor:

```sql
SELECT
  COUNT(*) as updated_today,
  MAX(last_updated) as latest_update
FROM footballers_profiles
WHERE DATE(last_updated) = CURRENT_DATE;
```

**Deberías ver:** Un número > 0 (significa que scraper se ejecutó)

**✅ Si ves cambios → PROYECTO COMPLETADO ✅**

---

## 📊 RESUMEN DE URLS

```
GitHub Repo:     https://github.com/YOUR_USERNAME/agente-copywriter
Vercel Project:  https://vercel.com/dashboard
Scraper URL:     https://agente-copywriter-xyz12345.vercel.app/api/scraper
Cron Job:        https://cron-job.org/en/
Supabase:        https://app.supabase.com
```

---

## 🎯 CHECKLIST FINAL

- [ ] PASO 1: Repositorio GitHub creado y código pusheado
- [ ] PASO 2: Vercel desplegado exitosamente
- [ ] PASO 3: URL del scraper funciona (dry_run test)
- [ ] PASO 4: Scraper real ejecutado y datos actualizados
- [ ] PASO 5: Cron job creado en cron-job.org
- [ ] PASO 6: Test ejecutado y verificado en Supabase

**✅ CUANDO COMPLETES TODO: Tu sistema está 100% automático**

---

## 🚨 SI ALGO FALLA

### Error en Vercel: "ModuleNotFoundError"
→ Git push nuevamente: `git push`

### Error: "Supabase connection failed"
→ Verifica variables en Vercel Settings (SUPABASE_URL y KEY correctas)

### Cron job no se ejecutó
→ Ve a cron-job.org y click "Test" manualmente

### Preguntas
→ Lee: SCRAPER_TRANSFERMARKT_GUIA.md (sección Troubleshooting)

---

**Tiempo estimado por paso:**
- Paso 1: 3 min
- Paso 2: 5 min
- Paso 3: 2 min
- Paso 4: 2 min
- Paso 5: 3 min
- Paso 6: Verificar cuando culmine (domingo 2 AM o test ahora)

**Total: ~15 minutos**

---

**¡LISTO! Sistema completamente automático en la nube.** 🎉
