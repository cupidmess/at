CREATE TABLE public.faq_questions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 created_at timestamptz NOT NULL DEFAULT now(),
 question text NOT NULL CHECK (char_length(question) BETWEEN 3 AND 200),
 request_hash text NOT NULL
);
GRANT ALL ON public.faq_questions TO service_role;
ALTER TABLE public.faq_questions ENABLE ROW LEVEL SECURITY;
CREATE INDEX faq_questions_rate_idx ON public.faq_questions (request_hash, created_at DESC);
CREATE OR REPLACE FUNCTION public.guard_faq_question_rate() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(NEW.request_hash, 1));
 IF (SELECT count(*) FROM public.faq_questions WHERE request_hash = NEW.request_hash AND created_at > now() - interval '15 minutes') >= 5 THEN
  RAISE EXCEPTION 'Please wait a little before sending another question.';
 END IF;
 RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.guard_faq_question_rate() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.guard_faq_question_rate() TO service_role;
CREATE TRIGGER guard_faq_question_rate BEFORE INSERT ON public.faq_questions FOR EACH ROW EXECUTE FUNCTION public.guard_faq_question_rate();