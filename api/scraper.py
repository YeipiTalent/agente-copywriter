#!/usr/bin/env python3
"""
Vercel Serverless Function - Transfermarkt Scraper
Ejecuta como: POST /api/scraper
Retorna: JSON con resultados de actualización
"""

import requests
from bs4 import BeautifulSoup
import os
import json
from datetime import datetime
from supabase import create_client

# Obtener credenciales del environment
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    def handler(request):
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "Missing Supabase credentials"})
        }

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
}

def get_player_from_transfermarkt(player_name, country_code):
    """Buscar jugador en Transfermarkt"""
    try:
        search_url = f"https://www.transfermarkt.com/search?q={player_name.replace(' ', '+')}"
        response = requests.get(search_url, headers=HEADERS, timeout=5)

        if response.status_code != 200:
            return None

        soup = BeautifulSoup(response.content, 'html.parser')
        player_link = soup.find('a', {'class': 'spielprofil_tooltip'})

        if not player_link:
            return None

        player_url = "https://www.transfermarkt.com" + player_link.get('href', '')
        profile_response = requests.get(player_url, headers=HEADERS, timeout=5)
        profile_soup = BeautifulSoup(profile_response.content, 'html.parser')

        club_elem = profile_soup.find('span', {'class': 'dataArtikeldaten'})
        club = club_elem.text.strip() if club_elem else "Unknown"

        return {'club': club, 'last_updated': datetime.now().isoformat()}

    except Exception as e:
        return None

def update_player_in_supabase(player_name, country_code, tm_data):
    """Actualizar jugador en Supabase"""
    try:
        supabase.table("footballers_profiles").update({
            "club": tm_data.get('club', 'Unknown'),
            "last_updated": datetime.now().isoformat()
        }).eq("name", player_name).eq("country_code", country_code).execute()
        return True
    except Exception:
        return False

def handler(request):
    """
    Vercel Handler - Ejecuta el scraper

    Query params:
    - limit: número máximo de jugadores a actualizar (default: todos)
    - dry_run: true para no actualizar, solo reportar (default: false)
    """

    try:
        # Obtener parámetros
        limit = request.args.get('limit', type=int)
        dry_run = request.args.get('dry_run', default='false').lower() == 'true'

        # Conectar a Supabase
        try:
            supabase.table("footballers_profiles").select("id").limit(1).execute()
        except Exception as e:
            return {
                "statusCode": 500,
                "body": json.dumps({"error": f"Supabase connection failed: {str(e)}"})
            }

        # Obtener lista de jugadores
        try:
            result = supabase.table("footballers_profiles").select("name,country_code,club").execute()
            player_list = result.data

            if limit:
                player_list = player_list[:limit]

        except Exception as e:
            return {
                "statusCode": 500,
                "body": json.dumps({"error": f"Failed to fetch players: {str(e)}"})
            }

        # Procesar jugadores
        updated = 0
        failed = 0
        skipped = 0

        for player in player_list:
            try:
                player_name = player['name']
                country_code = player['country_code']
                current_club = player['club']

                tm_data = get_player_from_transfermarkt(player_name, country_code)

                if tm_data is None:
                    failed += 1
                    continue

                if tm_data['club'] == current_club:
                    skipped += 1
                    continue

                if not dry_run:
                    if update_player_in_supabase(player_name, country_code, tm_data):
                        updated += 1
                    else:
                        failed += 1
                else:
                    updated += 1  # En dry_run, contar como actualizado

            except Exception:
                failed += 1

        # Respuesta
        return {
            "statusCode": 200,
            "body": json.dumps({
                "status": "success",
                "timestamp": datetime.now().isoformat(),
                "stats": {
                    "updated": updated,
                    "skipped": skipped,
                    "failed": failed,
                    "total_processed": updated + skipped + failed,
                    "total_players": len(player_list)
                },
                "dry_run": dry_run,
                "message": f"Processed {updated + skipped + failed} players. Updated: {updated}, Skipped: {skipped}, Failed: {failed}"
            })
        }

    except Exception as e:
        return {
            "statusCode": 500,
            "body": json.dumps({"error": str(e)})
        }
