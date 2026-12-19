# Wellness App migration cleanup — diagnosis and safe plan (Dec 19, 2026)

Status: **read-only diagnosis. No migration renamed, no SQL applied, no live change.**
Repo checked: `IntegrityRising101/Integrity-Rising-wellness-growth-app`, main `768dd20`.
Supabase project ref recorded in existing docs: `racbeizgytecxrnsewpn` — owner must confirm this is the Wellness project (not Business Command Center) before running any check.

## What is actually in the repo

15 files, numbered 001–012, with **three** duplicate prefixes (existing Nov 26 plans named only 005 and 008; 006 is also duplicated):

| Prefix | Files | Relationship |
|---|---|---|
| 005 | `005_auto_create_member_profiles.sql`, `005_topic_based_member_chat_rooms.sql` | Different work: auth signup profile trigger vs chat-room tables/policies/6 seeded rooms. Independent of each other. |
| 006 | `006_daily_wellness_checkins.sql`, `006_member_avatar_storage.sql` | Different work: private check-in table vs private `member-avatars` bucket + `profiles.avatar_path`. Independent of each other. |
| 008 | `008_community_chat_rooms.sql`, `008_security_hardening.sql` | Different work: chat-room tables/policies/6 seeded rooms vs function grant/search-path hardening. |

## Why renumbering alone is not a clean fix

1. **005 topic rooms and 008 community rooms create the same three tables** (`community_rooms`, `community_room_messages`, `community_room_reports`) with different constraints, policy names, grants, and seed wording. Whichever runs second, `create table if not exists` silently keeps the first table shape — e.g. the report `status` column in 008 does not appear if 005 ran first (009 later adds it). Both files' policies can end up live together; permissive RLS policies are OR-combined, so the effective access is the union, not the newest file. Same pattern for message deletion: 010 (own-or-moderator) plus 012 (own only) leaves moderator deletion allowed.
2. **`008_security_hardening.sql` references `public.is_moderator()`, which no repo migration defines** (002 defines `is_community_moderator()`). On a fresh database this file fails; if it succeeded live, `is_moderator()` was created outside the repo. It also depends on 005-auto (`handle_new_user_profile`) and 007 (`set_member_connections_updated_at`).
3. Existing evidence (Nov 26 plans + checklist): 001–003 owner-confirmed applied Nov 5; 007 applied/verified Nov 16; 012 not confirmed applied; no app migration ledger found in SQL Editor (`supabase_migrations.schema_migrations` missing); GitHub workflows never run migrations. So most files were likely pasted manually, and table existence does not prove which file ran.

## Safe cleanup plan

1. **Freeze:** no `supabase db push`, no renaming, no new migration until the checks below are pasted back.
2. **Establish live state** with the read-only checks below (ledger, tables/columns, policies, functions/triggers/grants, rooms, bucket).
3. **Preferred repair — baseline, like Business Command Center:** archive the 15 historical files unchanged under `supabase/migrations-archive-2026-12/` with a mapping README, then add one timestamped baseline migration that captures the *verified* live schema (including resolving the 005/008 policy union and the `is_moderator` question deliberately), plus a `supabase/README.md` rule: future migrations are 14-digit timestamp files, applied once, recorded. Do not replay archived files.
   - Alternative — renumber to a unique 001–015 sequence — is only safe if the ledger proves none of these versions were recorded by the CLI, and it still leaves the fresh-install defects above. Not recommended without fixing those in the same change.
4. **Verify on staging / with two member accounts + moderator** before any production SQL: signup profile creation, room read/post/report/delete, avatar access, check-in privacy.
5. Owner approves the exact SQL before anything runs live.

## Read-only checks for Christina to run (Wellness project SQL Editor, one at a time, paste each result back)

Check 1 — is there a migration ledger?
```sql
select to_regclass('supabase_migrations.schema_migrations') as ledger;
```
If that returns a name (not null), also run:
```sql
select version, name from supabase_migrations.schema_migrations order by version;
```

Check 2 — which duplicate-migration tables/columns exist?
```sql
select table_name, column_name from information_schema.columns
where table_schema='public'
  and table_name in ('community_rooms','community_room_messages','community_room_reports','daily_wellness_checkins','member_milestones','member_connections')
order by table_name, ordinal_position;
select column_name from information_schema.columns
where table_schema='public' and table_name='profiles' order by ordinal_position;
```

Check 3 — live policies on the chat tables (shows whether 005 and 008 policy sets are both live):
```sql
select tablename, policyname, cmd, roles from pg_policies
where schemaname='public'
  and tablename in ('community_rooms','community_room_messages','community_room_reports')
order by tablename, policyname;
```

Check 4 — functions, trigger, and who can execute them:
```sql
select p.proname, p.proacl from pg_proc p
join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public'
  and p.proname in ('handle_new_user_profile','is_community_moderator','is_moderator','set_updated_at','set_member_connections_updated_at')
order by p.proname;
select tgname from pg_trigger where tgname='on_auth_user_created_profile';
```

Check 5 — rooms and avatar bucket:
```sql
select id, name, sort_order, is_active from public.community_rooms order by sort_order, id;
select id, public from storage.buckets where id='member-avatars';
```

Nothing above changes data. Do not paste any migration file into the SQL Editor yet.
