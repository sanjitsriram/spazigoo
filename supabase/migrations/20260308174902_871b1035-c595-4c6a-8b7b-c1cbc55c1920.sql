
-- Function to clean up stale free_space listings (past departure date)
CREATE OR REPLACE FUNCTION public.cleanup_stale_listings()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.free_spaces
  SET status = 'expired'
  WHERE status = 'available'
    AND departure_date < CURRENT_DATE;
END;
$$;

-- Function to recalculate carrier scores
CREATE OR REPLACE FUNCTION public.recalculate_carrier_scores()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
      -- Overall = weighted: 40% on-time, 20% cancellation(inverted), 30% reviews, 10% volume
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
        COUNT(*) FILTER (WHERE status = 'delivered' AND delivered_at IS NOT NULL) AS on_time,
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
$$;

-- Function to update route pricing based on actual bookings
CREATE OR REPLACE FUNCTION public.update_route_pricing()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.route_pricing (origin_city, destination_city, avg_price, min_price, max_price, booking_count, supply_count, demand_score, suggested_price_low, suggested_price_high)
  SELECT
    fs.origin_city,
    fs.destination_city,
    COALESCE(AVG(b.offered_price), 0),
    COALESCE(MIN(b.offered_price), 0),
    COALESCE(MAX(b.offered_price), 0),
    COUNT(b.id),
    COUNT(DISTINCT fs.id),
    LEAST(100, CASE WHEN COUNT(DISTINCT fs.id) > 0
      THEN ROUND((COUNT(b.id)::numeric / COUNT(DISTINCT fs.id)) * 50, 1)
      ELSE 50 END),
    COALESCE(AVG(b.offered_price) * 0.85, 0),
    COALESCE(AVG(b.offered_price) * 1.15, 0)
  FROM public.free_spaces fs
  LEFT JOIN public.bookings b ON b.free_space_id = fs.id AND b.status IN ('confirmed', 'delivered')
  WHERE fs.origin_city IS NOT NULL AND fs.destination_city IS NOT NULL
  GROUP BY fs.origin_city, fs.destination_city
  ON CONFLICT (origin_city, destination_city)
  DO UPDATE SET
    avg_price = EXCLUDED.avg_price,
    min_price = EXCLUDED.min_price,
    max_price = EXCLUDED.max_price,
    booking_count = EXCLUDED.booking_count,
    supply_count = EXCLUDED.supply_count,
    demand_score = EXCLUDED.demand_score,
    suggested_price_low = EXCLUDED.suggested_price_low,
    suggested_price_high = EXCLUDED.suggested_price_high,
    updated_at = now();
END;
$$;
