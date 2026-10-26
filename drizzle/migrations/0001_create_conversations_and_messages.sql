CREATE TABLE public.conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.organ_listings(id) on delete cascade,
  owner_id uuid not null,
  requester_id uuid not null,
  created_at timestamptz not null default now(),
  unique (listing_id, owner_id, requester_id)
);

GRANT SELECT, INSERT ON public.conversations TO authenticated;
GRANT ALL ON public.conversations TO service_role;

ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "participants read conversation"
ON public.conversations FOR SELECT TO authenticated
USING (auth.uid() = owner_id OR auth.uid() = requester_id);

CREATE POLICY "requester starts conversation"
ON public.conversations FOR INSERT TO authenticated
WITH CHECK (auth.uid() = requester_id AND owner_id <> requester_id);

CREATE TABLE public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null default auth.uid(),
  body text not null,
  created_at timestamptz not null default now()
);

GRANT SELECT, INSERT ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "participants read messages"
ON public.messages FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.conversations c
  WHERE c.id = conversation_id AND (c.owner_id = auth.uid() OR c.requester_id = auth.uid())
));

CREATE POLICY "participants send messages"
ON public.messages FOR INSERT TO authenticated
WITH CHECK (
  sender_id = auth.uid() AND EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = conversation_id AND (c.owner_id = auth.uid() OR c.requester_id = auth.uid())
  )
);

ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;