-- ==========================================
-- PRIVATE LEAGUE CREATE & JOIN
-- ==========================================

-- 1. RPC: Create a new private league
CREATE OR REPLACE FUNCTION create_league(p_league_name TEXT)
RETURNS TABLE (
  success BOOLEAN,
  league_id UUID,
  invite_code TEXT,
  owner_name TEXT,
  error TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_league_id UUID;
  v_invite_code TEXT;
  v_user_id UUID;
  v_team_id BIGINT;
  v_owner_name TEXT;
BEGIN
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, NULL::TEXT, 'No autenticado'::TEXT;
    RETURN;
  END IF;

  -- Get user's current team
  SELECT id, name INTO v_team_id, v_owner_name
  FROM teams
  WHERE user_id = v_user_id
  LIMIT 1;

  IF v_team_id IS NULL THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, NULL::TEXT, 'No tienes equipo activo'::TEXT;
    RETURN;
  END IF;

  -- Generate 6-char invite code
  v_invite_code := UPPER(SUBSTRING(MD5(RANDOM()::TEXT || NOW()::TEXT) FROM 1 FOR 6));

  -- Create league
  INSERT INTO private_leagues (name, owner_id, invite_code, is_private)
  VALUES (p_league_name, v_user_id, v_invite_code, TRUE)
  RETURNING id INTO v_league_id;

  -- Add owner to league_members
  INSERT INTO league_members (league_id, team_id, user_id)
  VALUES (v_league_id, v_team_id, v_user_id);

  RETURN QUERY SELECT TRUE, v_league_id, v_invite_code, v_owner_name, NULL::TEXT;

EXCEPTION WHEN OTHERS THEN
  RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, NULL::TEXT, SQLERRM;
END;
$$;

-- 2. RPC: Join league by invite code
CREATE OR REPLACE FUNCTION join_league_by_code(p_code TEXT)
RETURNS TABLE (
  success BOOLEAN,
  league_id UUID,
  league_name TEXT,
  owner_name TEXT,
  error TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_league_id UUID;
  v_league_name TEXT;
  v_owner_id UUID;
  v_owner_name TEXT;
  v_user_id UUID;
  v_team_id BIGINT;
BEGIN
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, NULL::TEXT, 'No autenticado'::TEXT;
    RETURN;
  END IF;

  -- Find league by code
  SELECT id, name, owner_id INTO v_league_id, v_league_name, v_owner_id
  FROM private_leagues
  WHERE UPPER(invite_code) = UPPER(p_code)
  LIMIT 1;

  IF v_league_id IS NULL THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, NULL::TEXT, 'Código inválido'::TEXT;
    RETURN;
  END IF;

  -- Get owner name
  SELECT name INTO v_owner_name FROM teams WHERE user_id = v_owner_id LIMIT 1;

  -- Get user's current team
  SELECT id INTO v_team_id
  FROM teams
  WHERE user_id = v_user_id
  LIMIT 1;

  IF v_team_id IS NULL THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, NULL::TEXT, 'No tienes equipo activo'::TEXT;
    RETURN;
  END IF;

  -- Check if already member
  IF EXISTS(SELECT 1 FROM league_members WHERE league_id = v_league_id AND user_id = v_user_id) THEN
    RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, NULL::TEXT, 'Ya eres miembro de esta liga'::TEXT;
    RETURN;
  END IF;

  -- Add to league_members
  INSERT INTO league_members (league_id, team_id, user_id)
  VALUES (v_league_id, v_team_id, v_user_id);

  RETURN QUERY SELECT TRUE, v_league_id, v_league_name, v_owner_name, NULL::TEXT;

EXCEPTION WHEN OTHERS THEN
  RETURN QUERY SELECT FALSE, NULL::UUID, NULL::TEXT, NULL::TEXT, SQLERRM;
END;
$$;

-- 3. Update get_user_leagues to include invite_code and owner name
CREATE OR REPLACE FUNCTION get_user_leagues()
RETURNS TABLE (
  league_id UUID,
  league_name TEXT,
  owner_id UUID,
  owner_name TEXT,
  invite_code TEXT,
  is_owner BOOLEAN,
  is_private BOOLEAN,
  member_count INT,
  your_position INT,
  your_team_id BIGINT,
  your_team_name TEXT,
  your_total_points INT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    pl.id,
    pl.name,
    pl.owner_id,
    (SELECT name FROM teams WHERE user_id = pl.owner_id LIMIT 1)::TEXT,
    pl.invite_code,
    (pl.owner_id = auth.uid())::BOOLEAN,
    COALESCE(pl.is_private, TRUE),
    COUNT(DISTINCT lm.user_id) OVER (PARTITION BY pl.id)::INT,
    lr.position,
    ut.id,
    ut.name,
    lr.total_points
  FROM private_leagues pl
  INNER JOIN league_members lm ON lm.league_id = pl.id
  INNER JOIN teams ut ON ut.id = lm.team_id AND ut.user_id = auth.uid()
  LEFT JOIN league_ranking_v1 lr ON lr.team_id = ut.id AND lr.league_id = pl.id
  ORDER BY pl.created_at DESC;
END;
$$;
