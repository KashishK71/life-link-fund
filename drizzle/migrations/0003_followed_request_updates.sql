CREATE TABLE public.request_follows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  request_id uuid NOT NULL,
  request_type text NOT NULL CHECK (request_type IN ('organ', 'financial')),
  notify_on_updates boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, request_id, request_type)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.request_follows TO authenticated;
GRANT ALL ON public.request_follows TO service_role;
ALTER TABLE public.request_follows ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owners read own follows" ON public.request_follows FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "owners follow public requests" ON public.request_follows FOR INSERT TO authenticated WITH CHECK (
  user_id = auth.uid() AND (
    (request_type = 'organ' AND EXISTS (SELECT 1 FROM public.organ_listings l WHERE l.id = request_id AND l.status = 'approved'::public.request_status)) OR
    (request_type = 'financial' AND EXISTS (SELECT 1 FROM public.financial_requests f WHERE f.id = request_id AND f.status = 'approved'::public.request_status))
  )
);
CREATE POLICY "owners change own follow preferences" ON public.request_follows FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "owners unfollow own requests" ON public.request_follows FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.request_admin_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL,
  request_type text NOT NULL CHECK (request_type IN ('organ', 'financial')),
  admin_id uuid NOT NULL DEFAULT auth.uid(),
  flag_type text NOT NULL DEFAULT 'possible_duplicate' CHECK (flag_type IN ('possible_duplicate')),
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.request_admin_flags TO authenticated;
GRANT ALL ON public.request_admin_flags TO service_role;
ALTER TABLE public.request_admin_flags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read request flags" ON public.request_admin_flags FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "admins flag requests" ON public.request_admin_flags FOR INSERT TO authenticated WITH CHECK (admin_id = auth.uid() AND public.has_role(auth.uid(), 'admin'::public.app_role));

ALTER TABLE public.request_reviews DROP CONSTRAINT IF EXISTS request_reviews_action_check;
ALTER TABLE public.request_reviews ADD CONSTRAINT request_reviews_action_check CHECK (action IN ('approved', 'rejected', 'more_info', 'fulfilled', 'under_review', 'requester_reply'));
CREATE POLICY "owners reply to information requests" ON public.request_reviews FOR INSERT TO authenticated WITH CHECK (
  owner_id = auth.uid() AND action = 'requester_reply' AND length(trim(reason)) > 0 AND (
    (request_type = 'organ' AND EXISTS (SELECT 1 FROM public.organ_listings l WHERE l.id = request_id AND l.user_id = auth.uid())) OR
    (request_type = 'financial' AND EXISTS (SELECT 1 FROM public.financial_requests f WHERE f.id = request_id AND f.user_id = auth.uid()))
  )
);

CREATE OR REPLACE FUNCTION public.review_request(_id uuid, _type text, _action text, _reason text DEFAULT '')
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE owner uuid; doc_count int;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN RAISE EXCEPTION 'Admin access required'; END IF;
  IF _action NOT IN ('approved', 'rejected', 'more_info', 'fulfilled', 'under_review') THEN RAISE EXCEPTION 'Invalid action'; END IF;
  IF _action IN ('rejected', 'more_info') AND length(trim(_reason)) = 0 THEN RAISE EXCEPTION 'A reason is required'; END IF;
  IF _type = 'organ' THEN SELECT user_id INTO owner FROM public.organ_listings WHERE id = _id;
  ELSIF _type = 'financial' THEN SELECT user_id INTO owner FROM public.financial_requests WHERE id = _id;
  ELSE RAISE EXCEPTION 'Invalid request type'; END IF;
  IF owner IS NULL THEN RAISE EXCEPTION 'Request not found'; END IF;
  IF _type = 'financial' AND _action = 'approved' THEN
    SELECT count(*) INTO doc_count FROM public.request_documents WHERE request_id = _id AND request_type = 'financial';
    IF doc_count = 0 THEN RAISE EXCEPTION 'A hospital document is required before approval'; END IF;
  END IF;
  IF _type = 'organ' THEN
    UPDATE public.organ_listings SET status = (CASE WHEN _action IN ('more_info', 'under_review') THEN 'pending' ELSE _action END)::public.request_status,
      verified_at = CASE WHEN _action = 'approved' THEN now() ELSE verified_at END, updated_at = now() WHERE id = _id;
  ELSE
    UPDATE public.financial_requests SET status = (CASE WHEN _action IN ('more_info', 'under_review') THEN 'pending' ELSE _action END)::public.request_status,
      verified_at = CASE WHEN _action = 'approved' THEN now() ELSE verified_at END, updated_at = now() WHERE id = _id;
  END IF;
  INSERT INTO public.request_reviews(request_id, request_type, owner_id, action, reason) VALUES (_id, _type, owner, _action, trim(_reason));
  INSERT INTO public.notifications(user_id, title, body) VALUES (
    owner,
    CASE _action WHEN 'more_info' THEN 'More information requested' WHEN 'under_review' THEN 'Request under review' ELSE 'Request ' || replace(_action, '_', ' ') END,
    CASE WHEN length(trim(_reason)) > 0 THEN trim(_reason) ELSE 'Your submission status has changed. See your dashboard.' END
  );
END $$;
REVOKE ALL ON FUNCTION public.review_request(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_request(uuid, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.notify_followers_of_request_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE request_kind text; notification_title text; notification_body text;
BEGIN
  request_kind := CASE WHEN TG_TABLE_NAME = 'organ_listings' THEN 'organ' ELSE 'financial' END;
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    notification_title := 'Followed request status changed';
    notification_body := 'A request you follow is now ' || replace(NEW.status::text, '_', ' ') || '.';
  ELSIF TG_TABLE_NAME = 'financial_requests' AND NEW.amount_raised IS DISTINCT FROM OLD.amount_raised THEN
    notification_title := 'Followed request progress updated';
    notification_body := 'A funding total changed for a request you follow.';
  ELSE
    RETURN NEW;
  END IF;
  INSERT INTO public.notifications(user_id, title, body)
  SELECT f.user_id, notification_title, notification_body
  FROM public.request_follows f
  WHERE f.request_id = NEW.id AND f.request_type = request_kind AND f.notify_on_updates;
  RETURN NEW;
END $$;
CREATE TRIGGER notify_organ_followers_after_status_change
AFTER UPDATE OF status ON public.organ_listings
FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION public.notify_followers_of_request_change();
CREATE TRIGGER notify_financial_followers_after_progress_change
AFTER UPDATE OF status, amount_raised ON public.financial_requests
FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status OR OLD.amount_raised IS DISTINCT FROM NEW.amount_raised)
EXECUTE FUNCTION public.notify_followers_of_request_change();

CREATE OR REPLACE FUNCTION public.notify_followers_of_request_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.notifications(user_id, title, body)
  SELECT f.user_id, 'New update on a followed request', 'A request you follow has a new progress update.'
  FROM public.request_follows f
  WHERE f.request_id = NEW.request_id AND f.request_type = 'financial' AND f.notify_on_updates;
  RETURN NEW;
END $$;
CREATE TRIGGER notify_followers_after_request_update
AFTER INSERT ON public.request_updates FOR EACH ROW
EXECUTE FUNCTION public.notify_followers_of_request_update();

CREATE OR REPLACE FUNCTION public.notify_admins_of_requester_reply()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NEW.action = 'requester_reply' THEN
    INSERT INTO public.notifications(user_id, title, body)
    SELECT roles.user_id, 'Requester replied', 'A requester responded to a request for more information. Open the review queue.'
    FROM public.user_roles roles
    WHERE roles.role = 'admin'::public.app_role;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER notify_admins_after_requester_reply
AFTER INSERT ON public.request_reviews FOR EACH ROW
EXECUTE FUNCTION public.notify_admins_of_requester_reply();