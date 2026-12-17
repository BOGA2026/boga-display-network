ALTER TABLE public.exit_offers ADD COLUMN IF NOT EXISTS redeemed_at timestamptz;

CREATE OR REPLACE FUNCTION public.exit_offer_payload(_row public.exit_offers)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  SELECT CASE WHEN _row.id IS NULL THEN NULL ELSE jsonb_build_object(
    'code', _row.code,
    'percent', _row.percent,
    'status', _row.status,
    'expires_at', _row.expires_at,
    'server_now', now(),
    'active', (_row.status = 'shown' AND _row.expires_at > now()),
    'redeemable', (_row.status IN ('shown','accepted') AND _row.expires_at > now() AND _row.redeemed_at IS NULL),
    'redeemed', (_row.redeemed_at IS NOT NULL)
  ) END;
$function$;

-- Canje del cupón: una sola vez por visitante, atómico.
CREATE OR REPLACE FUNCTION public.exit_offer_redeem(p_visitor_id text, p_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _v text := nullif(btrim(p_visitor_id), '');
  _c text := upper(nullif(btrim(p_code), ''));
  _row public.exit_offers;
BEGIN
  IF _v IS NULL OR length(_v) > 64 OR _c IS NULL OR length(_c) > 32 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid');
  END IF;

  UPDATE public.exit_offers
     SET redeemed_at = now(),
         status = 'accepted',
         resolved_at = coalesce(resolved_at, now())
   WHERE visitor_id = _v
     AND upper(code) = _c
     AND status IN ('shown','accepted')
     AND expires_at > now()
     AND redeemed_at IS NULL
  RETURNING * INTO _row;

  IF _row.id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_redeemable');
  END IF;

  RETURN jsonb_build_object('ok', true, 'code', _row.code, 'percent', _row.percent);
END;
$function$;

REVOKE ALL ON FUNCTION public.exit_offer_redeem(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.exit_offer_redeem(text, text) TO service_role;