# 🔧 Fixes para Ligas Privadas

## Problema Encontrado
✅ Liga se crea pero **desaparece al recargar** → El RPC `create_league` no existe en BD.

## Solución

### PASO 1: Ejecutar SQL en Supabase (Obligatorio)

1. Abre **Supabase → SQL Editor**
2. Copia TODO el contenido de `SQL_LEAGUE_CRUD.sql`
3. Pégalo en el editor
4. Haz click en **Run** (botón azul)
5. Deberías ver: ✅ **Success. No rows returned** (3 veces, una por cada RPC/función)

**Qué se ejecuta:**
- ✅ RPC `create_league()` → crea liga + asigna miembros + genera código
- ✅ RPC `join_league_by_code()` → permite unirse por código
- ✅ RPC `get_user_leagues()` mejorado → devuelve código, propietario, privacidad

---

### PASO 2: Reemplazar Componente en Lovable (Obligatorio)

1. En Lovable, abre el archivo: **src/routes/my-leagues.lazy.tsx** (o donde esté PrivateLeagues)
2. **Borra TODO el contenido**
3. Copia TODO de `COMPONENT_MY_LEAGUES_UPDATED.tsx`
4. **Pégalo** en mi-ligas
5. Guarda con **Ctrl+S**

**Qué cambia:**
- ✅ Modal de crear liga → ahora devuelve código y muestra mensaje
- ✅ Modal de unirse → nuevo, con campo para código
- ✅ Aviso en cada liga → "Liga privada. Creada por [nombre]"
- ✅ Botón para copiar código → con feedback visual
- ✅ Manejo de errores mejorado

---

### PASO 3: Probar en Preview

1. Navega a `/leagues` en preview
2. Haz click en **"+ Nueva Liga"**
3. Escribe un nombre (ej: "Test Liga")
4. Click **"Crear"**
5. **Deberías ver:**
   - ✅ Mensaje verde con código (ej: "ABC123")
   - ✅ Botón para copiar el código
   - ✅ Al recargar la página, la liga sigue ahí

6. **Prueba unirte:**
   - Click en **"Unirme"**
   - Pega el código
   - Click **"Unirme"**
   - ✅ Deberías entrar a la liga

---

## 📋 Checklist Final

- [ ] ✅ Ejecuté el SQL en Supabase (vi "Success" 3 veces)
- [ ] ✅ Reemplacé el componente en Lovable
- [ ] ✅ Guardé (Ctrl+S)
- [ ] ✅ Probé crear una liga
- [ ] ✅ La liga aparece después de recargar
- [ ] ✅ Probé unirme con código
- [ ] ✅ Veo el mensaje "Liga privada. Creada por..."

---

## ⚠️ Si Algo Falla

**Error: "RPC not found"**
→ No ejecutaste el SQL en Supabase. Repite PASO 1.

**Liga desaparece después de recargar**
→ El SQL no se ejecutó correctamente. Verifica que viste "Success" 3 veces.

**Código no se copia**
→ Es un botón con preventDefault. Haz click en el botón rojo del código.

**Modal de unirme no aparece**
→ Verificaste que copiaste TODO el componente nuevo? (búsca "showJoinModal")

---

## 🎯 Próximo Paso (después de confirmar que funciona)

Una vez que esto funcione:
- PASO 3: Actualizar rutas en App.tsx (si no están)
- PASO 4: Agregar navegación
- PASO 5: Prueba final completa
