
-- Reviews/ratings table for MSME users to rate transport companies
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL,
  transport_company_id uuid NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Unique constraint: one review per booking
ALTER TABLE public.reviews ADD CONSTRAINT reviews_booking_unique UNIQUE (booking_id);

-- RLS
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all reviews" ON public.reviews
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Reviewer can insert own review" ON public.reviews
  FOR INSERT TO authenticated WITH CHECK (reviewer_id = auth.uid());

CREATE POLICY "Reviewer can update own review" ON public.reviews
  FOR UPDATE TO authenticated USING (reviewer_id = auth.uid());

-- Enable realtime for reviews
ALTER PUBLICATION supabase_realtime ADD TABLE public.reviews;
