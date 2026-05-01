#!/usr/bin/env python3
"""
Insert all 404 FIFA 2026 players from CSV to Supabase
Run this ONCE and all players will be imported
"""

import csv
import os
import sys
from datetime import datetime

# Import Supabase
try:
    from supabase import create_client
    from dotenv import load_dotenv
except ImportError:
    print("❌ Installing required packages...")
    os.system("pip install python-dotenv supabase -q")
    from supabase import create_client
    from dotenv import load_dotenv

# Load .env
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("❌ ERROR: SUPABASE_URL or SUPABASE_KEY not in .env")
    print("\n📝 Create .env file with:")
    print("   SUPABASE_URL=https://xxxxx.supabase.co")
    print("   SUPABASE_KEY=eyJ...")
    sys.exit(1)

print("🔗 Connecting to Supabase...")
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
print("✅ Connected")

# Read CSV
csv_file = "FIFA2026_PLAYERS_FINAL.csv"
print(f"\n📖 Reading {csv_file}...")

players = []
with open(csv_file, "r", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        players.append({
            "name": row["name"].strip(),
            "country_code": row["country_code"].strip(),
            "position": row["position"].strip(),
            "birth_date": row["birth_date"].strip(),
            "fifa_rating": int(row["fifa_rating"]),
            "international_caps": int(row["international_caps"]),
            "international_goals": int(row["international_goals"]),
            "club": row["club"].strip(),
            "height_cm": int(row["height_cm"]),
            "weight_kg": int(row["weight_kg"]),
            "foot": row["foot"].strip(),
            "badge_status": "NORMAL",
            "form_rating": 75,
            "last_updated": datetime.now().isoformat(),
            "created_at": datetime.now().isoformat()
        })

print(f"✅ Read {len(players)} players from CSV")

# Delete existing 3 players (to avoid duplicates)
print("\n🗑️  Clearing existing data...")
try:
    supabase.table("footballers_profiles").delete().neq("id", 0).execute()
    print("✅ Cleared")
except:
    print("⚠️  Skipped clear")

# Insert in batches
print(f"\n📤 Inserting {len(players)} players in batches of 50...")

inserted = 0
for i in range(0, len(players), 50):
    batch = players[i:i + 50]
    batch_num = (i // 50) + 1

    try:
        response = supabase.table("footballers_profiles").insert(batch).execute()
        inserted += len(batch)
        print(f"   ✅ Batch {batch_num}: {len(batch)} inserted (Total: {inserted})")
    except Exception as e:
        print(f"   ❌ Batch {batch_num} failed: {e}")

print(f"\n✅ Inserted {inserted} players total")

# Verify
print("\n✅ Verifying...")
response = supabase.table("footballers_profiles").select("*", count="exact").limit(1).execute()
total = response.count if hasattr(response, 'count') else len(response.data)

print(f"   Total in database: {total}")
print(f"   Total expected: 404")

if total == 404:
    print("\n✅✅✅ SUCCESS! All 404 players imported!")
else:
    print(f"\n⚠️ WARNING: Expected 404, found {total}")

print("\n📊 Next step: Execute SQL queries in Supabase SQL Editor to calculate values")
