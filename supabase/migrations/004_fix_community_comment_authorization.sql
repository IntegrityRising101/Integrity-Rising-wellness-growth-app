-- Integrity Rising / The Integrity Movement
-- Fix community comment read authorization.
-- Post authors must not be able to read another member's pending,
-- hidden, or removed comments merely because they authored the post.
-- Apply after 003_member_blocking_policies.sql.

alter policy "Members read comments with personal block filtering"
on public.community_comments
to authenticated
using (
  (
    status = 'published'
    or auth.uid() = user_id
    or (select public.is_community_moderator())
  )
  and (
    auth.uid() = user_id
    or (select public.is_community_moderator())
    or not exists (
      select 1
      from public.user_blocks b
      where b.blocker_id = (select auth.uid())
        and b.blocked_id = community_comments.user_id
    )
  )
);
