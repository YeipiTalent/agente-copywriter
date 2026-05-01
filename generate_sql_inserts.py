#!/usr/bin/env python3
"""
Generate SQL INSERT statements from FIFA2026_PLAYERS_FINAL.csv
Output: SQL statements ready to paste into Supabase SQL Editor
"""

import csv
from datetime import datetime

csv_file = "FIFA2026_PLAYERS_FINAL.csv"
output_file = "IMPORT_404_PLAYERS.sql"

print(f"📖 Reading {csv_file}...")

players = []
with open(csv_file, "r", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        try:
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
            })
        except Exception as e:
            print(f"⚠️  Skipping row with error: {e}")

print(f"✅ Read {len(players)} players")

# Generate SQL
sql_lines = []
sql_lines.append("-- FIFA 2026 Players - Batch Insert")
sql_lines.append(f"-- Generated: {datetime.now().isoformat()}")
sql_lines.append(f"-- Total players: {len(players)}")
sql_lines.append("")
sql_lines.append("-- Step 1: Clear existing data (optional)")
sql_lines.append("DELETE FROM footballers_profiles WHERE id > 0;")
sql_lines.append("")
sql_lines.append("-- Step 2: Insert all players")
sql_lines.append("INSERT INTO footballers_profiles (")
sql_lines.append("  name,")
sql_lines.append("  country_code,")
sql_lines.append("  position,")
sql_lines.append("  birth_date,")
sql_lines.append("  fifa_rating,")
sql_lines.append("  international_caps,")
sql_lines.append("  international_goals,")
sql_lines.append("  club,")
sql_lines.append("  height_cm,")
sql_lines.append("  weight_kg,")
sql_lines.append("  foot,")
sql_lines.append("  badge_status,")
sql_lines.append("  form_rating,")
sql_lines.append("  last_updated,")
sql_lines.append("  created_at")
sql_lines.append(") VALUES")

for i, player in enumerate(players):
    # Escape single quotes in string values
    name = player["name"].replace("'", "''")
    club = player["club"].replace("'", "''")

    values = (
        f"('{name}', '{player['country_code']}', '{player['position']}', "
        f"'{player['birth_date']}', {player['fifa_rating']}, "
        f"{player['international_caps']}, {player['international_goals']}, "
        f"'{club}', {player['height_cm']}, {player['weight_kg']}, '{player['foot']}', "
        f"'NORMAL', 75, NOW(), NOW())"
    )

    # Add comma except for last row
    if i < len(players) - 1:
        sql_lines.append(values + ",")
    else:
        sql_lines.append(values + ";")

sql_lines.append("")
sql_lines.append("-- Verify insert")
sql_lines.append("SELECT COUNT(*) as total_players FROM footballers_profiles;")

# Write to file
with open(output_file, "w", encoding="utf-8") as f:
    f.write("\n".join(sql_lines))

sql_content = "\n".join(sql_lines)
print(f"✅ Generated {output_file}")
print(f"   Total INSERT VALUES: {len(players)}")
print(f"   File size: {len(sql_content)} bytes")
print(f"\n📋 Next step: Copy and paste the contents of {output_file} into Supabase SQL Editor")
