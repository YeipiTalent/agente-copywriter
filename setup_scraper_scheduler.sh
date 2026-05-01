#!/bin/bash

# Setup automático del Transfermarkt Scraper
# Ejecuta el scraper cada domingo a las 2 AM

set -e

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
SCRAPER_SCRIPT="$SCRIPT_DIR/transfermarkt_scraper.py"
LOG_FILE="$SCRIPT_DIR/scraper_logs.txt"

echo "======================================"
echo "Configurar Scraper Automático"
echo "======================================"

# Verificar que el script existe
if [ ! -f "$SCRAPER_SCRIPT" ]; then
    echo "❌ ERROR: transfermarkt_scraper.py no encontrado"
    exit 1
fi

# Verificar que .env existe
if [ ! -f "$SCRIPT_DIR/.env" ]; then
    echo "❌ ERROR: .env no configurado"
    exit 1
fi

echo "✅ Archivos validados"

# Hacer el script ejecutable
chmod +x "$SCRAPER_SCRIPT"
echo "✅ Permisos establecidos"

# Crear archivo de log
touch "$LOG_FILE"
echo "✅ Archivo de log creado: $LOG_FILE"

# Mostrar opciones
echo ""
echo "=================================="
echo "OPCIONES DE EJECUCIÓN"
echo "=================================="
echo ""
echo "1. Ejecutar scraper AHORA (una vez)"
echo "2. Configurar ejecución SEMANAL (domingo 2 AM)"
echo "3. Ver últimas ejecuciones"
echo "4. Salir"
echo ""
read -p "Selecciona opción (1-4): " option

case $option in
  1)
    echo ""
    echo "🚀 Ejecutando scraper..."
    python3 "$SCRAPER_SCRIPT" 2>&1 | tee -a "$LOG_FILE"
    echo ""
    echo "✅ Ejecución completada"
    ;;

  2)
    echo ""
    echo "📅 Configurando ejecución automática (domingo 2 AM)..."

    # Crear script wrapper con full path
    WRAPPER_SCRIPT="$SCRIPT_DIR/run_scraper.sh"
    cat > "$WRAPPER_SCRIPT" << 'WRAPPER'
#!/bin/bash
cd "$(dirname "$0")"
source .env
python3 transfermarkt_scraper.py >> scraper_logs.txt 2>&1
WRAPPER

    chmod +x "$WRAPPER_SCRIPT"

    # Agregar a crontab
    CRON_JOB="0 2 * * 0 $WRAPPER_SCRIPT"

    # Verificar si ya existe
    if crontab -l 2>/dev/null | grep -q "transfermarkt_scraper"; then
      echo "⚠️  El scraper ya está configurado en crontab"
    else
      (crontab -l 2>/dev/null; echo "$CRON_JOB") | crontab -
      echo "✅ Scraper configurado para ejecutarse:"
      echo "   • Cada domingo a las 2:00 AM"
      echo "   • Los logs se guardan en: $LOG_FILE"
    fi
    ;;

  3)
    echo ""
    echo "📊 Últimas ejecuciones del scraper:"
    echo "===================================="
    if [ -f "$LOG_FILE" ]; then
      tail -n 30 "$LOG_FILE"
    else
      echo "Sin historial aún"
    fi
    ;;

  4)
    echo "Saliendo..."
    exit 0
    ;;

  *)
    echo "Opción inválida"
    exit 1
    ;;
esac

echo ""
echo "======================================"
echo "Setup completado ✅"
echo "======================================"
echo ""
echo "Próximos pasos:"
echo "1. Verificar que Supabase está accesible"
echo "2. Ejecutar scraper manualmente primero (opción 1)"
echo "3. Luego configurar automático (opción 2)"
echo ""
