#!/usr/bin/env python3
"""
Import FIFA 2026 Players to Supabase with Full Validation

Usage:
    1. Copy .env.example to .env
    2. Add your SUPABASE_URL and SUPABASE_KEY
    3. Run: python3 import_players_to_supabase.py
"""

import csv
import os
import sys
from datetime import datetime
from pathlib import Path
import json

# Try to import required packages
try:
    from supabase import create_client, Client
    from dotenv import load_dotenv
except ImportError:
    print("❌ ERROR: Missing required packages")
    print("Install with: pip install python-dotenv supabase")
    sys.exit(1)

# Load environment variables
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("❌ ERROR: SUPABASE_URL or SUPABASE_KEY not found in .env")
    print("\n📝 Instructions:")
    print("  1. Copy .env.example to .env")
    print("  2. Add your Supabase credentials from:")
    print("     https://app.supabase.com → Your Project → Settings → API")
    print("  3. Run this script again")
    sys.exit(1)

# Initialize Supabase client
try:
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
    print("✅ Connected to Supabase")
except Exception as e:
    print(f"❌ ERROR connecting to Supabase: {e}")
    sys.exit(1)


def get_age(birth_date_str):
    """Calculate age from birth date string (YYYY-MM-DD)"""
    try:
        birth_date = datetime.strptime(birth_date_str, "%Y-%m-%d")
        today = datetime.now()
        age = today.year - birth_date.year
        if (today.month, today.day) < (birth_date.month, birth_date.day):
            age -= 1
        return age
    except:
        return 25  # Default to 25 if parsing fails


def get_age_multiplier(birth_date_str):
    """Get age multiplier: 1.1 (22-24), 1.0 (25-32), 0.9 (other)"""
    age = get_age(birth_date_str)
    if 22 <= age <= 24:
        return 1.1
    elif 25 <= age <= 32:
        return 1.0
    else:
        return 0.9


def get_position_multiplier(position):
    """Get position multiplier: FWD(1.2), MID(1.0), DEF(0.9), GK(0.8)"""
    multipliers = {
        "FWD": 1.2,
        "MID": 1.0,
        "DEF": 0.9,
        "GK": 0.8
    }
    return multipliers.get(position, 1.0)


def calculate_player_value(player):
    """Calculate player value using the formula"""
    try:
        fifa_rating = int(player["fifa_rating"])
        caps = int(player["international_caps"])
        position = player["position"].strip().upper()
        birth_date = player["birth_date"].strip()

        base_value = fifa_rating * 0.35
        age_mult = get_age_multiplier(birth_date)
        exp_mult = 1.0 + (caps / 200.0)
        pos_mult = get_position_multiplier(position)

        calculated_value = round(base_value * age_mult * exp_mult * pos_mult, 2)
        return calculated_value
    except Exception as e:
        print(f"⚠️ Error calculating value for {player.get('name', 'Unknown')}: {e}")
        return 0.0


def get_value_category(value):
    """Assign category based on calculated value"""
    if value >= 24:
        return "ELITE"
    elif value >= 18:
        return "MUY_BUENO"
    elif value >= 12:
        return "BUENO"
    elif value >= 6:
        return "REGULAR"
    else:
        return "EMERGENTE"


def validate_csv(filepath):
    """Validate CSV file and players"""
    print(f"\n📖 Reading and validating CSV: {filepath}")

    if not os.path.exists(filepath):
        print(f"❌ ERROR: File not found: {filepath}")
        return None

    players = []
    errors = []
    required_fields = ["name", "country_code", "position", "birth_date",
                      "fifa_rating", "international_caps", "international_goals",
                      "club", "height_cm", "weight_kg", "foot"]

    try:
        with open(filepath, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)

            # Check headers
            if reader.fieldnames != required_fields:
                print(f"⚠️ WARNING: Unexpected column order. Expected: {required_fields}")
                print(f"           Found: {reader.fieldnames}")

            for idx, row in enumerate(reader, start=2):  # Start at line 2 (after header)
                # Validate required fields
                missing = [field for field in required_fields if not row.get(field, "").strip()]
                if missing:
                    errors.append(f"Row {idx}: Missing fields {missing}")
                    continue

                # Validate data types
                try:
                    int(row["fifa_rating"])
                    int(row["international_caps"])
                    int(row["international_goals"])
                    int(row["height_cm"])
                    int(row["weight_kg"])
                except ValueError as e:
                    errors.append(f"Row {idx} ({row.get('name', 'Unknown')}): Invalid number format - {e}")
                    continue

                # Validate date format
                try:
                    datetime.strptime(row["birth_date"], "%Y-%m-%d")
                except ValueError:
                    errors.append(f"Row {idx} ({row.get('name')}): Invalid date format (must be YYYY-MM-DD)")
                    continue

                # Validate position
                valid_positions = ["GK", "DEF", "MID", "FWD"]
                if row["position"].upper() not in valid_positions:
                    errors.append(f"Row {idx} ({row.get('name')}): Invalid position '{row['position']}', must be one of {valid_positions}")
                    continue

                # Calculate value
                calculated_value = calculate_player_value(row)
                value_category = get_value_category(calculated_value)

                # Add enriched player data
                players.append({
                    **row,
                    "calculated_value": calculated_value,
                    "value_category": value_category,
                    "badge_status": "NORMAL",
                    "form_rating": 75,
                    "last_updated": datetime.now().isoformat(),
                    "created_at": datetime.now().isoformat()
                })

    except Exception as e:
        print(f"❌ ERROR reading CSV: {e}")
        return None

    # Report validation results
    print(f"   ✅ Valid players: {len(players)}")
    if errors:
        print(f"   ❌ Validation errors: {len(errors)}")
        for error in errors[:5]:  # Show first 5 errors
            print(f"      - {error}")
        if len(errors) > 5:
            print(f"      ... and {len(errors) - 5} more")

    return players


def clear_existing_data():
    """Clear existing players from table (optional)"""
    print("\n🔄 Checking existing data...")
    try:
        response = supabase.table("footballers_profiles").select("id", count="exact").limit(1).execute()
        count = response.count if hasattr(response, 'count') else len(response.data)

        if count > 0:
            print(f"   Found {count} existing players")
            choice = input("   Clear existing data? (y/n): ").strip().lower()
            if choice == "y":
                # Delete all rows
                supabase.table("footballers_profiles").delete().neq("id", 0).execute()
                print("   ✅ Cleared existing data")
            return True
        else:
            print("   ✅ Table is empty")
            return True
    except Exception as e:
        print(f"   ⚠️ Warning checking existing data: {e}")
        return True


def insert_players_in_batches(players, batch_size=50):
    """Insert players in batches to avoid timeouts"""
    print(f"\n📤 Inserting {len(players)} players in batches of {batch_size}...")

    inserted = 0
    failed = 0
    errors = []

    for i in range(0, len(players), batch_size):
        batch = players[i:i + batch_size]
        batch_num = (i // batch_size) + 1

        try:
            # Convert string numbers to integers
            for player in batch:
                player["fifa_rating"] = int(player["fifa_rating"])
                player["international_caps"] = int(player["international_caps"])
                player["international_goals"] = int(player["international_goals"])
                player["height_cm"] = int(player["height_cm"])
                player["weight_kg"] = int(player["weight_kg"])
                player["form_rating"] = int(player["form_rating"])
                player["calculated_value"] = float(player["calculated_value"])

            response = supabase.table("footballers_profiles").insert(batch).execute()
            inserted += len(batch)
            print(f"   ✅ Batch {batch_num}: {len(batch)} players inserted (Total: {inserted})")

        except Exception as e:
            failed += len(batch)
            error_msg = f"Batch {batch_num}: {str(e)}"
            errors.append(error_msg)
            print(f"   ❌ Batch {batch_num} failed: {e}")

    return inserted, failed, errors


def verify_import():
    """Verify import was successful"""
    print("\n✅ Verifying import...")

    try:
        # Total count
        response = supabase.table("footballers_profiles").select("id", count="exact").limit(1).execute()
        total = response.count if hasattr(response, 'count') else len(response.data)
        print(f"   Total players: {total}")

        # Countries
        response = supabase.table("footballers_profiles").select("country_code", count="exact").limit(1).execute()
        print(f"   Table has data: ✅")

        # Sample data
        response = supabase.table("footballers_profiles").select("*").limit(5).execute()
        if response.data:
            print(f"\n   Sample players (first 5):")
            for player in response.data[:5]:
                print(f"     - {player.get('name', 'N/A')}: ${player.get('calculated_value', 'N/A')} ({player.get('value_category', 'N/A')})")

        return total

    except Exception as e:
        print(f"   ⚠️ Error verifying: {e}")
        return 0


def generate_summary():
    """Generate summary statistics"""
    print("\n📊 Summary Statistics:")

    try:
        # Get all data for analysis
        response = supabase.table("footballers_profiles").select("*").execute()
        players = response.data if response.data else []

        if not players:
            print("   No players found!")
            return

        print(f"   Total players: {len(players)}")

        # By country
        countries = {}
        for player in players:
            code = player.get("country_code", "XX")
            countries[code] = countries.get(code, 0) + 1
        print(f"   Countries: {len(countries)}")

        # By position
        positions = {}
        for player in players:
            pos = player.get("position", "XX")
            positions[pos] = positions.get(pos, 0) + 1
        print(f"   Positions: {json.dumps(positions, indent=6)}")

        # By category
        categories = {}
        values = []
        for player in players:
            cat = player.get("value_category", "XX")
            categories[cat] = categories.get(cat, 0) + 1
            val = player.get("calculated_value", 0)
            if val:
                values.append(val)

        print(f"   Categories:")
        for cat in sorted(categories.keys()):
            print(f"     - {cat}: {categories[cat]}")

        if values:
            print(f"   Value Range: ${min(values):.2f} - ${max(values):.2f}")
            print(f"   Average Value: ${sum(values)/len(values):.2f}")

        # Budget check
        elite = [p for p in players if p.get("value_category") == "ELITE"]
        if elite:
            elite_values = sorted([p.get("calculated_value", 0) for p in elite])
            cost_4 = sum(elite_values[:4])
            print(f"   Budget Check ($100): {len(elite)} ELITE players, 4 cheapest = ${cost_4:.2f} ✅" if cost_4 <= 100 else f"   Budget Check ($100): FAILED (${cost_4:.2f} > $100)")

    except Exception as e:
        print(f"   ⚠️ Error generating summary: {e}")


def main():
    """Main import process"""
    print("=" * 60)
    print("FIFA 2026 PLAYERS - IMPORT TO SUPABASE")
    print("=" * 60)

    csv_file = "FIFA2026_PLAYERS_FINAL.csv"

    # Step 1: Validate CSV
    players = validate_csv(csv_file)
    if not players:
        print("\n❌ Import failed: CSV validation failed")
        return False

    # Step 2: Check for existing data
    if not clear_existing_data():
        print("\n❌ Import cancelled by user")
        return False

    # Step 3: Insert players
    inserted, failed, errors = insert_players_in_batches(players)

    if failed > 0:
        print(f"\n⚠️ Partial import: {inserted} inserted, {failed} failed")
        for error in errors[:3]:
            print(f"   - {error}")
    else:
        print(f"\n✅ Import complete: {inserted} players inserted")

    # Step 4: Verify
    total = verify_import()

    # Step 5: Summary
    if total > 0:
        generate_summary()
        print("\n" + "=" * 60)
        print("✅ IMPORT SUCCESSFUL - Ready for next steps!")
        print("=" * 60)
        return True
    else:
        print("\n❌ IMPORT FAILED - No data found after import")
        return False


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
