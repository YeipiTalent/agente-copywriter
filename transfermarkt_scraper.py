#!/usr/bin/env python3
"""
Transfermarkt Scraper - Actualizar datos de jugadores
Obtiene: Club actual, posición, valor de mercado, edad
Actualiza automáticamente Supabase
"""

import requests
from bs4 import BeautifulSoup
import re
import os
import sys
from datetime import datetime
from dotenv import load_dotenv

try:
    from supabase import create_client
except ImportError:
    print("❌ Installing required packages...")
    os.system("pip install requests beautifulsoup4 python-dotenv supabase -q")
    from supabase import create_client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("❌ ERROR: SUPABASE_URL or SUPABASE_KEY not in .env")
    sys.exit(1)

print("=" * 80)
print("TRANSFERMARKT SCRAPER - Actualizar datos de jugadores")
print("=" * 80)

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# Headers para evitar bloqueo
HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
}

def get_player_from_transfermarkt(player_name, country_code):
    """
    Buscar jugador en Transfermarkt y obtener datos actualizados
    Retorna: {club, position, market_value, edad}
    """
    try:
        # URL de búsqueda en Transfermarkt
        search_url = f"https://www.transfermarkt.com/search?q={player_name.replace(' ', '+')}"

        response = requests.get(search_url, headers=HEADERS, timeout=5)
        response.encoding = 'utf-8'

        if response.status_code != 200:
            return None

        soup = BeautifulSoup(response.content, 'html.parser')

        # Buscar primer resultado de jugador
        player_link = soup.find('a', {'class': 'spielprofil_tooltip'})

        if not player_link:
            return None

        player_url = "https://www.transfermarkt.com" + player_link.get('href', '')

        # Obtener datos de perfil del jugador
        profile_response = requests.get(player_url, headers=HEADERS, timeout=5)
        profile_response.encoding = 'utf-8'
        profile_soup = BeautifulSoup(profile_response.content, 'html.parser')

        # Extraer club
        club_elem = profile_soup.find('span', {'class': 'dataArtikeldaten'})
        club = club_elem.text.strip() if club_elem else "Unknown"

        # Extraer valor de mercado
        value_elem = profile_soup.find('a', {'title': 'Market value'})
        market_value = value_elem.text.strip() if value_elem else "N/A"

        return {
            'club': club,
            'market_value': market_value,
            'last_updated': datetime.now().isoformat()
        }

    except Exception as e:
        return None

def update_player_in_supabase(player_name, country_code, tm_data):
    """
    Actualizar datos de jugador en Supabase
    """
    try:
        supabase.table("footballers_profiles").update({
            "club": tm_data.get('club', 'Unknown'),
            "last_updated": datetime.now().isoformat()
        }).eq("name", player_name).eq("country_code", country_code).execute()

        return True
    except Exception as e:
        return False

def main():
    """
    Función principal del scraper
    """
    print("\n🔗 Conectando a Supabase...")

    try:
        result = supabase.table("footballers_profiles").select("id").limit(1).execute()
        print("✅ Conectado a Supabase")
    except Exception as e:
        print(f"❌ Error al conectar: {e}")
        sys.exit(1)

    print("\n📖 Obteniendo lista de jugadores de Supabase...")

    try:
        players = supabase.table("footballers_profiles").select("name,country_code,club").execute()
        player_list = players.data
        print(f"✅ Obtenidos {len(player_list)} jugadores")
    except Exception as e:
        print(f"❌ Error: {e}")
        sys.exit(1)

    print("\n🔄 Iniciando actualización desde Transfermarkt...")
    print("   (Este proceso toma ~15-30 minutos para todos los jugadores)")
    print("   Puedes detener con Ctrl+C\n")

    updated = 0
    failed = 0
    skipped = 0

    for i, player in enumerate(player_list, 1):
        player_name = player['name']
        country_code = player['country_code']
        current_club = player['club']

        # Mostrar progreso cada 10 jugadores
        if i % 10 == 0:
            print(f"   Progreso: {i}/{len(player_list)} ({updated} actualizados)")

        try:
            # Buscar en Transfermarkt
            tm_data = get_player_from_transfermarkt(player_name, country_code)

            if tm_data is None:
                failed += 1
                continue

            # Si el club es igual, no actualizar
            if tm_data['club'] == current_club:
                skipped += 1
                continue

            # Actualizar en Supabase
            if update_player_in_supabase(player_name, country_code, tm_data):
                updated += 1
            else:
                failed += 1

        except KeyboardInterrupt:
            print("\n\n⏹️  Scraper detenido por usuario")
            break
        except Exception as e:
            failed += 1

    print("\n" + "=" * 80)
    print("RESUMEN DE ACTUALIZACIÓN")
    print("=" * 80)
    print(f"✅ Actualizados: {updated}")
    print(f"⏭️  Sin cambios: {skipped}")
    print(f"❌ Fallidos: {failed}")
    print(f"📊 Total procesados: {updated + skipped + failed}/{len(player_list)}")

    if updated > 0:
        print(f"\n✅ {updated} jugadores actualizados en Supabase")
    else:
        print("\nℹ️  No se encontraron cambios de club")

    print("\n💡 Próximos pasos:")
    print("  1. Ejecutar scraper semanalmente (ver: setup_scheduler.sh)")
    print("  2. Monitorear cambios de club automáticamente")
    print("  3. Actualizar valores de mercado si es necesario")

if __name__ == "__main__":
    main()
