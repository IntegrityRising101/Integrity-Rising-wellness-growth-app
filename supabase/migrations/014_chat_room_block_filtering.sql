-- Integrity Rising: apply member block preferences to chat-room reads.
-- A member who blocks another member no longer sees that member's room messages.
-- Messages remain visible to their author; blocking does not delete any content.

begin;

drop policy if exists "Signed-in members can view room messages" on public.community_room_messages;
drop policy if exists "Signed-in members read room messages" on public.community_room_messages;
drop policy if exists "Members read room messages with block filtering" on public.community_room_messages;

create policy "Members read room messages with block filtering"
on public.community_room_messages for select to authenticated
using (
  exists (
    select 1
    from public.community_rooms r
    where r.id = room_id
      and r.is_active = true
  )
  and (
    user_id = (select auth.uid())
    or not exists (
      select 1
      from public.user_blocks b
      where b.blocker_id = (select auth.uid())
        and b.blocked_id = community_room_messages.user_id
    )
  )
);

commit;

-- Verification with two test accounts:
-- A can read B's room message before blocking B.
-- After A blocks B, A cannot read B's room message.
-- A can still read A's own messages.
-- B's own read access is unchanged unless B independently blocks A.
