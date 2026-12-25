-- Integrity Rising: opt-in member directory visibility.
-- Existing profiles become private by default. Members must explicitly opt in.
begin;

alter table public.profiles
  add column if not exists is_public boolean not null default false;

drop policy if exists "Profiles are visible to signed-in members" on public.profiles;
drop policy if exists "Members read own or shared profiles" on public.profiles;
create policy "Members read own or shared profiles"
on public.profiles for select to authenticated
using (
  id = (select auth.uid())
  or (
    is_public = true
    and not exists (
      select 1
      from public.user_blocks b
      where b.blocker_id = (select auth.uid())
        and b.blocked_id = profiles.id
    )
  )
);

-- A private avatar may only be read by its owner. Shared profile avatars
-- may be read by authenticated members through short-lived signed URLs.
drop policy if exists "Signed-in members can view member avatars" on storage.objects;
drop policy if exists "Owners and shared profiles can view member avatars" on storage.objects;
create policy "Owners and shared profiles can view member avatars"
on storage.objects for select to authenticated
using (
  bucket_id = 'member-avatars'
  and exists (
    select 1
    from public.profiles p
    where p.id::text = (storage.foldername(name))[1]
      and (
        p.id = (select auth.uid())
        or (
          p.is_public = true
          and not exists (
            select 1
            from public.user_blocks b
            where b.blocker_id = (select auth.uid())
              and b.blocked_id = p.id
          )
        )
      )
  )
);

commit;

-- Verification:
-- 1. A new profile has is_public = false.
-- 2. Member A cannot select Member B's profile while B is private.
-- 3. Member B can select their own private profile.
-- 4. After B opts in, Member A can select B's profile.
-- 5. If A blocks B, A cannot read B's profile or avatar.
-- 6. Turning sharing off removes B from other members' directory reads.
