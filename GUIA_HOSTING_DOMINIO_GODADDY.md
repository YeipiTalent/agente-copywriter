# 🌐 GUÍA COMPLETA: HOSTING, DOMINIO Y DESPLIEGUE
## Fantasy Fútbol de Yeipi

**Última actualización:** 26 de Abril, 2026  
**Objetivo:** Poner tu app en la web con dominio propio

---

## 📋 TABLA DE CONTENIDOS

1. Opciones de Hosting (comparativa)
2. Registrar dominio en GoDaddy
3. Conectar dominio a Vercel
4. Alternativas de hosting
5. Presupuesto y costos reales
6. Proceso paso a paso (GoDaddy + Vercel)

---

## 01 · Opciones de Hosting (Comparativa)

### OPCIÓN A: Vercel + Supabase (RECOMENDADA PARA MVP)

**¿Qué es?**
- Vercel: hosting para frontend React (donde vive tu código)
- Supabase: base de datos PostgreSQL en la nube

**Costo:**
- Vercel: Gratis (hasta 100GB bandwidth/mes) → $20/mes (pro)
- Supabase: Gratis (5GB DB) → $25/mes (si creces)
- Dominio: $8-15/año
- **Total V1:** $8-40/año

**Ventajas:**
- ✅ Escalable automáticamente
- ✅ Zero-ops (no administras servidor)
- ✅ CDN global (rápido en todo el mundo)
- ✅ Deployments automáticos desde GitHub
- ✅ SSL/HTTPS automático
- ✅ Perfecto para startups

**Desventajas:**
- ❌ Si tienes >100k usuarios activos, costo sube
- ❌ Menos control que VPS propio

**Para quién:** Startups, MVP, hasta 10k usuarios activos

---

### OPCIÓN B: VPS Propio (DigitalOcean, Linode, Hetzner)

**¿Qué es?**
- Servidor virtual Linux que controlas (instalas todo)
- Simétrico: frontend + backend + DB en el mismo servidor

**Costo:**
- VPS: $5-20/mes (DigitalOcean, Linode)
- Dominio: $8-15/año
- Email (opcional): $0-10/mes
- **Total V1:** $60-240/año

**Ventajas:**
- ✅ Control total del código
- ✅ Costo predecible (no escala con usuarios)
- ✅ Unlimited bandwidth (generalmente)
- ✅ Puedes instalar cualquier software

**Desventajas:**
- ❌ Debes administrar servidor (actualizaciones, backups)
- ❌ Sin escalabilidad automática
- ❌ Más lento globalmente (un servidor en una ubicación)

**Para quién:** Proyectos con presupuesto limitado, si confías en DevOps

---

### OPCIÓN C: Vercel Frontend + VPS Backend (HYBRID)

**¿Qué es?**
- Vercel: solo frontend React
- VPS propio (DigitalOcean): Node.js + PostgreSQL backend

**Costo:**
- Vercel: Gratis
- VPS: $5-10/mes
- Dominio: $8-15/año
- **Total V1:** $60-150/año

**Ventajas:**
- ✅ Frontend rápido (CDN Vercel)
- ✅ Backend costo fijo
- ✅ Escala bien hasta 50k usuarios
- ✅ Control backend completo

**Desventajas:**
- ❌ Debes mantener VPS
- ❌ Más complejo que Opción A

**Para quién:** Proyectos medianos, con experiencia DevOps

---

### OPCIÓN D: AWS (Overkill para MVP)

**Costo:** $100-500+/mes (variable)  
**Para quién:** Grandes empresas, millones de usuarios  
**Recomendación:** NO para MVP. Considera en V3+ si creces.

---

## 02 · Registrar Dominio en GoDaddy

### Paso 2.1: Ir a GoDaddy

1. Ve a **godaddy.com**
2. Busca tu dominio en la barra de búsqueda:
   - Ejemplo: `fantasyfutboldeyeipi.com`
   - O: `fantasyfutbol.app`
3. Si está disponible, click en "Agregar al carrito"

### Paso 2.2: Elegir plan

**Opciones de dominio:**
- `.com`: Clásico, confiable, $8.99/año (renovación $16.99)
- `.app`: Moderno, tech-friendly, $12.49/año
- `.co`: Alternativa a .com, $9.99/año
- `.io`: Tech startups, $41.19/año

**Recomendación:** `.com` si quieres algo memorable y clásico

**Hosting:** 
- GoDaddy ofrece hosting junto con dominio
- **IGNORALO** - usarás Vercel en su lugar
- Deselecciona "Hosting" para no pagar extra

### Paso 2.3: Checkout

1. Agrega dominio al carrito
2. Completa checkout (email, dirección, etc.)
3. Paga con tarjeta/PayPal
4. **Importante:** Desactiva "Auto-renewal" si no quieres renovación automática
5. Listo: tu dominio es tuyo por 1 año

### Paso 2.4: Gestionar DNS en GoDaddy

1. Va a GoDaddy → "Mis productos"
2. Encuentra tu dominio → "Gestionar"
3. Click en "DNS"
4. **Importante:** Necesitarás agregar registros A/CNAME aquí cuando conectes a Vercel (próximo paso)

**Costo total:** $8.99-12.49 por año

---

## 03 · Conectar Dominio a Vercel

### Paso 3.1: En Vercel (Parte 1)

1. Ve a **vercel.com**
2. Inicia sesión
3. Selecciona tu proyecto Fantasy Fútbol
4. Settings → Domains
5. Agrega dominio: `fantasyfutboldeyeipi.com`
6. Vercel te mostrará instrucciones DNS personalizadas

**Vercel te dirá:**
- Registro A: Apunta a IP específica
- Registro CNAME: `www` apunta a `cname.vercel-dns.com`

### Paso 3.2: Copiar registros DNS

Vercel mostrará algo como:
```
Name               Type  Value
@                  A     76.76.19.165
www                CNAME cname.vercel-dns.com.
```

**Copia estos valores** (los tuyos serán distintos)

### Paso 3.3: En GoDaddy (Parte 2)

1. Va a GoDaddy → tu dominio → Gestionar → DNS
2. Edita registros existentes:
   - Busca registro A existente (o crea uno)
   - Cambia valor a lo que Vercel te dijo
   - Busca o crea registro CNAME para `www`
   - Guarda cambios

3. **Espera 24-48 horas** para que DNS se propague

### Paso 3.4: Verificar en Vercel

1. Vuelve a Vercel
2. Dominios → verifica estado
3. Una vez que DNS se propague, Vercel mostrará ✅
4. Tu app ya está en `https://fantasyfutboldeyeipi.com`

**SSL:** Vercel genera automáticamente certificado gratuito

---

## 04 · Alternativas de Hosting

### Si no usas GoDaddy, alternativas similares:

| Registrador | .com/año | Hosting | Recomendación |
|------------|----------|---------|----------------|
| **GoDaddy** | $8.99 | ❌ Caro | ✅ Recomendado |
| **Namecheap** | $8.88 | ✅ Gratis | ✅ Buena alternativa |
| **Bluehost** | $9.99 | ✅ Incluido | ⚠️ Hosting no usado |
| **Google Domains** | $12/año | ❌ No | ✅ Simple integración |
| **Registro.SG** | $8-12 | ❌ No | ✅ Si eres Latinoamérica |

**Namecheap** es mejor que GoDaddy:
- Más barato en renovación ($8.88 permanente)
- Interface más limpia
- Mismo proceso DNS

---

## 05 · Presupuesto Realista (Año 1)

### Escenario: MVP con Vercel + Supabase

| Ítem | Costo | Cuándo |
|------|-------|--------|
| Dominio (.com) | $8.99 | Mes 0 (one-time) |
| Vercel | $0 | Gratuito (por ahora) |
| Supabase | $0 | Gratuito (por ahora) |
| SSL | $0 | Gratuito (Vercel) |
| Email (Resend) | $0 | Gratuito (<1k/mes) |
| **TOTAL AÑO 1** | **$8.99** | |
| **Renovación Año 2** | **$16.99** | (DNS sigue funcionando) |

### Si creces a 10k usuarios activos

| Ítem | Costo | Por qué |
|------|-------|---------|
| Dominio | $16.99 | Renovación |
| Vercel Pro | $20/mes | 240 GB bandwidth/mes |
| Supabase Pro | $25/mes | 500GB DB + soporte |
| Email (Resend) | $20/mes | >1k emails/día |
| Analytics | $9/mes | Plausible (opcional) |
| **TOTAL AÑO 2** | **$494.88** | Si creces |

---

## 06 · Proceso Completo Paso a Paso

### FLUJO TOTAL: Dominio → Vercel → En vivo

#### PASO 1: Lovable genera código (30 min)
- Tienes código React listo
- Subes a GitHub repo: `fantasy-futbol-yeipi`

#### PASO 2: Conecta Vercel a GitHub (10 min)
1. vercel.com → New Project
2. Conecta GitHub (autoriza)
3. Selecciona `fantasy-futbol-yeipi`
4. Deploy automático
5. Vercel te da URL: `fantasy-futbol-yeipi.vercel.app`

#### PASO 3: Registra dominio en GoDaddy (15 min)
1. godaddy.com → busca `fantasyfutboldeyeipi.com`
2. Compra dominio por $8.99
3. Listo en segundos

#### PASO 4: Conecta dominio Vercel → GoDaddy (30 min)
1. Vercel → Settings → Domains → Add
2. Escribe dominio
3. Copia registros A y CNAME
4. GoDaddy → DNS → Edita registros
5. Guarda cambios

#### PASO 5: Espera propagación (24-48 horas)
- DNS tarda hasta 48 horas en propagarse globalmente
- Mientras, puedes probar en URL Vercel (.vercel.app)

#### PASO 6: ¡Listo! 🎉 (48 horas después)
- `https://fantasyfutboldeyeipi.com` funciona
- SSL automático
- Vercel maneja uptime, backups, escalabilidad

**Costo total:** $8.99  
**Tiempo total:** 1 hora (+ 48h espera DNS)  
**Mantenimiento:** 0 (todo automático)

---

## 07 · FAQ Hosting & Dominio

### P: ¿Puedo cambiar de hosting después?
**R:** Sí. Vercel genera un backup, y tu DB en Supabase es independiente. Puedes migrar a otro hosting sin perder datos.

### P: ¿Qué es "propagación DNS"?
**R:** Internet tarda 24-48h en actualizar que tu dominio apunta a Vercel. Mientras, algunos ISPs ven la dirección vieja. Paciencia.

### P: ¿Cómo hago backups?
**R:** Supabase hace backups automáticos (pro plan). Descarga backups manualmente cada mes si quieres extra seguridad.

### P: ¿Qué pasa si mi servidor cae?
**R:** No debería caer. Vercel tiene 99.95% uptime. Si cae Supabase, también raro pero posible. Compra plan pro para redundancia.

### P: ¿Puedo vender el app después?
**R:** Sí. Dominio, código, DB son tuyos. Transfiere dominio a comprador, migra Supabase, listo.

### P: ¿Email desde el dominio?
**R:** Sí, cuesta extra. Google Workspace ($6/mes/usuario) o Zoho ($5/mes). O usa Resend para transaccionales.

---

## CHECKLIST FINAL

- [ ] Dominio registrado en GoDaddy (o alternativa)
- [ ] Vercel conectado a GitHub
- [ ] Proyecto deployado en Vercel (URL .vercel.app funciona)
- [ ] Registros DNS agregados (A y CNAME)
- [ ] Esperaste 24-48h propagación
- [ ] Dominio resuelve a Vercel (prueba en navegador)
- [ ] SSL funciona (🔒 en navegador)
- [ ] Comparte URL con usuarios

---

## RESUMEN

| Paso | Herramienta | Costo | Tiempo |
|------|-------------|-------|--------|
| Código | Lovable | $25/mes | 25 horas |
| Hosting | Vercel | $0 | 10 min |
| Dominio | GoDaddy | $8.99 | 15 min |
| DNS | GoDaddy + Vercel | $0 | 30 min |
| Espera | Internet | $0 | 48 horas |
| **TOTAL V1** | | **$33.99/mes** | **1 hora + espera** |

---

**Próximo paso:** Elige opción A (Vercel + Supabase), registra dominio, y sigue proceso paso a paso.

¡A poner tu app en internet! 🚀

---

*Guía actualizada: 26 Abril 2026*  
*Para: Fantasy Fútbol de Yeipi*
