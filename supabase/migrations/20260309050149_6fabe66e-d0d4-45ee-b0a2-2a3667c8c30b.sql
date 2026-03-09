
-- Fix recalculate_carrier_scores to use confirmed_at instead of non-existent delivered_at
CREATE OR REPLACE FUNCTION public.recalculate_carrier_scores()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  company RECORD;
BEGIN
  FOR company IN
    SELECT DISTINCT user_id FROM public.user_roles WHERE role = 'transport_company'
  LOOP
    INSERT INTO public.carrier_scores (company_id, total_bookings, total_deliveries, on_time_rate, cancellation_rate, avg_review_rating, total_reviews, overall_score)
    SELECT
      company.user_id,
      COALESCE(b_stats.total_bookings, 0),
      COALESCE(b_stats.total_deliveries, 0),
      CASE WHEN COALESCE(b_stats.total_deliveries, 0) > 0
        THEN ROUND((COALESCE(b_stats.on_time, 0)::numeric / b_stats.total_deliveries) * 100, 1)
        ELSE 0 END,
      CASE WHEN COALESCE(b_stats.total_bookings, 0) > 0
        THEN ROUND((COALESCE(b_stats.cancelled, 0)::numeric / b_stats.total_bookings) * 100, 1)
        ELSE 0 END,
      COALESCE(r_stats.avg_rating, 0),
      COALESCE(r_stats.total_reviews, 0),
      LEAST(100, GREATEST(0, ROUND(
        (CASE WHEN COALESCE(b_stats.total_deliveries, 0) > 0
          THEN (COALESCE(b_stats.on_time, 0)::numeric / b_stats.total_deliveries) * 40
          ELSE 20 END)
        + (CASE WHEN COALESCE(b_stats.total_bookings, 0) > 0
          THEN (1 - (COALESCE(b_stats.cancelled, 0)::numeric / b_stats.total_bookings)) * 20
          ELSE 10 END)
        + (COALESCE(r_stats.avg_rating, 3)::numeric / 5) * 30
        + LEAST(10, COALESCE(b_stats.total_deliveries, 0)::numeric / 10 * 10)
      , 1)))
    FROM (
      SELECT
        COUNT(*) AS total_bookings,
        COUNT(*) FILTER (WHERE status IN ('confirmed', 'delivered')) AS total_deliveries,
        COUNT(*) FILTER (WHERE status = 'delivered' AND confirmed_at IS NOT NULL) AS on_time,
        COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled,
        MAX(confirmed_at) AS last_confirmed
      FROM public.bookings
      WHERE transport_company_id = company.user_id
    ) b_stats
    LEFT JOIN (
      SELECT
        AVG(rating)::numeric AS avg_rating,
        COUNT(*) AS total_reviews
      FROM public.reviews
      WHERE transport_company_id = company.user_id
    ) r_stats ON true
    ON CONFLICT (company_id)
    DO UPDATE SET
      total_bookings = EXCLUDED.total_bookings,
      total_deliveries = EXCLUDED.total_deliveries,
      on_time_rate = EXCLUDED.on_time_rate,
      cancellation_rate = EXCLUDED.cancellation_rate,
      avg_review_rating = EXCLUDED.avg_review_rating,
      total_reviews = EXCLUDED.total_reviews,
      overall_score = EXCLUDED.overall_score,
      updated_at = now();
  END LOOP;
END;
$function$;
