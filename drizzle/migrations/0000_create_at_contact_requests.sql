CREATE TABLE public.contact_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 created_at timestamptz NOT NULL DEFAULT now(),
 name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
 company text NOT NULL DEFAULT '' CHECK (char_length(company) <= 150),
 email text NOT NULL CHECK (char_length(email) <= 255),
 phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 30),
 project_type text NOT NULL CHECK (project_type IN ('Film','Ad','Music video','Brand story','Something wild')),
 idea text NOT NULL CHECK (char_length(idea) BETWEEN 1 AND 300),
 budget text NOT NULL DEFAULT '',
 month text NOT NULL DEFAULT '',
 details text NOT NULL DEFAULT '' CHECK (char_length(details) <= 4000),
 reference_url text NOT NULL DEFAULT '',
 attachment_path text,
 attachment_name text,
 request_hash text NOT NULL
);
GRANT ALL ON public.contact_requests TO service_role;
ALTER TABLE public.contact_requests ENABLE ROW LEVEL SECURITY;
CREATE INDEX contact_requests_rate_idx ON public.contact_requests (request_hash, created_at DESC);
CREATE OR REPLACE FUNCTION public.guard_at_contact_rate() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(NEW.request_hash, 0));
 IF (SELECT count(*) FROM public.contact_requests WHERE request_hash = NEW.request_hash AND created_at > now() - interval '15 minutes') >= 5 THEN
  RAISE EXCEPTION 'Please wait a little before sending another request.';
 END IF;
 RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.guard_at_contact_rate() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.guard_at_contact_rate() TO service_role;
CREATE TRIGGER guard_at_contact_rate BEFORE INSERT ON public.contact_requests FOR EACH ROW EXECUTE FUNCTION public.guard_at_contact_rate();