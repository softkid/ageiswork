-- Gentle Six inferred Supabase schema draft. For a NEW project only.
-- Not an export of the original database. Implement mutations through validated RPCs.
create extension if not exists pgcrypto;

create table public.workspaces (
 id uuid primary key default gen_random_uuid(), title text not null, brand text not null default 'GENTLE SIX',
 timezone text not null default 'Asia/Seoul', members_confirm_decisions boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.workspace_members (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 auth_user_id uuid references auth.users(id) on delete set null, email text not null, name text not null, position text,
 access_role text not null default 'member' check(access_role in ('owner','admin','member')),
 active boolean not null default true, operations text[] not null default '{}', development text[] not null default '{}',
 version int not null default 1 check(version>0), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(id,workspace_id), unique(workspace_id,auth_user_id)
);
create unique index workspace_members_email_uq on public.workspace_members(workspace_id,lower(email));
create table public.workspace_parts (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 name text not null, sort_order int not null default 0, active boolean not null default true, version int not null default 1,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(id,workspace_id), unique(workspace_id,name)
);
create table public.project_milestones (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 title text not null, description text, starts_on date, due_on date, status text not null default 'planned',
 progress numeric(5,2) not null default 0 check(progress between 0 and 100), sort_order int not null default 0,
 extra jsonb not null default '{}', version int not null default 1, created_by uuid, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(), unique(id,workspace_id),
 foreign key(created_by,workspace_id) references public.workspace_members(id,workspace_id)
);
create table public.workspace_records (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 kind text not null, title text not null, week_start date, record_date date, starts_on date, due_on date,
 status text not null default '미확정', priority text not null default '미지정', work_type text, category text,
 part_id uuid, person_id uuid, milestone_id uuid, note text, source_record_id uuid, evidence text, link_url text,
 extra jsonb not null default '{}', version int not null default 1 check(version>0), created_by uuid, updated_by uuid,
 archived_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(id,workspace_id), check(week_start is null or extract(isodow from week_start)=1),
 foreign key(part_id,workspace_id) references public.workspace_parts(id,workspace_id),
 foreign key(person_id,workspace_id) references public.workspace_members(id,workspace_id),
 foreign key(milestone_id,workspace_id) references public.project_milestones(id,workspace_id),
 foreign key(source_record_id,workspace_id) references public.workspace_records(id,workspace_id),
 foreign key(created_by,workspace_id) references public.workspace_members(id,workspace_id),
 foreign key(updated_by,workspace_id) references public.workspace_members(id,workspace_id)
);
create index records_week_idx on public.workspace_records(workspace_id,week_start,kind) where archived_at is null;
create index records_person_idx on public.workspace_records(workspace_id,person_id,week_start) where archived_at is null;
create index records_part_idx on public.workspace_records(workspace_id,part_id,week_start) where archived_at is null;
create index records_due_idx on public.workspace_records(workspace_id,due_on) where archived_at is null;
create index records_search_idx on public.workspace_records using gin(to_tsvector('simple',coalesce(title,'')||' '||coalesce(note,'')));
create table public.record_relations (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 source_record_id uuid not null, target_record_id uuid not null,
 relation_type text not null check(relation_type in ('related_task','summary_task','meeting_followup','evidence_source')),
 created_at timestamptz not null default now(), unique(source_record_id,target_record_id,relation_type),
 foreign key(source_record_id,workspace_id) references public.workspace_records(id,workspace_id) on delete cascade,
 foreign key(target_record_id,workspace_id) references public.workspace_records(id,workspace_id) on delete cascade,
 check(source_record_id<>target_record_id)
);
create table public.record_collaborators (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 record_id uuid not null, member_id uuid, part_id uuid, collaboration_type text not null check(collaboration_type in ('coowner','person','part')),
 created_at timestamptz not null default now(),
 foreign key(record_id,workspace_id) references public.workspace_records(id,workspace_id) on delete cascade,
 foreign key(member_id,workspace_id) references public.workspace_members(id,workspace_id),
 foreign key(part_id,workspace_id) references public.workspace_parts(id,workspace_id),
 check((collaboration_type='part' and part_id is not null and member_id is null) or (collaboration_type<>'part' and member_id is not null and part_id is null))
);
create table public.workspace_record_history (
 id bigserial primary key, workspace_id uuid not null references public.workspaces(id) on delete cascade,
 record_id uuid not null, version int not null, actor_member_id uuid, before_state jsonb, after_state jsonb not null,
 changed_at timestamptz not null default now(),
 foreign key(record_id,workspace_id) references public.workspace_records(id,workspace_id) on delete cascade,
 foreign key(actor_member_id,workspace_id) references public.workspace_members(id,workspace_id)
);
create table public.daily_scrum_entries (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 day date not null, phase text not null check(phase in ('morning','evening')), member_id uuid not null,
 status text not null default 'draft' check(status in ('draft','submitted')), content jsonb not null default '{}',
 version int not null default 1 check(version>0), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(workspace_id,day,phase,member_id), unique(id,workspace_id),
 foreign key(member_id,workspace_id) references public.workspace_members(id,workspace_id) on delete cascade
);
create index scrum_day_idx on public.daily_scrum_entries(workspace_id,day desc,phase);
create table public.scrum_shared_items (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 day date not null, kind text not null check(kind in ('agenda','issue')), title text not null, note text, url text,
 task_id uuid, resolved boolean not null default false, version int not null default 1, created_by uuid,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 foreign key(task_id,workspace_id) references public.workspace_records(id,workspace_id),
 foreign key(created_by,workspace_id) references public.workspace_members(id,workspace_id)
);
create index scrum_shared_day_idx on public.scrum_shared_items(workspace_id,day,kind);
create table public.scrum_settings (
 workspace_id uuid primary key references public.workspaces(id) on delete cascade, guidance text not null default '',
 morning_start time not null default '10:10', morning_end time not null default '10:20',
 evening_start time not null default '19:10', evening_end time not null default '19:20',
 version int not null default 1, updated_at timestamptz not null default now()
);
create table public.scrum_change_history (
 id bigserial primary key, workspace_id uuid not null references public.workspaces(id) on delete cascade,
 record_topic text not null, record_entity uuid not null, version int not null, actor_member_id uuid,
 before_state jsonb, after_state jsonb not null, changed_at timestamptz not null default now(),
 foreign key(actor_member_id,workspace_id) references public.workspace_members(id,workspace_id)
);
create table public.member_signup_requests (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 auth_user_id uuid references auth.users(id) on delete set null, email text not null, email_confirmed boolean not null default false,
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 decided_by uuid, decided_at timestamptz, assigned_member_id uuid, version int not null default 1,
 created_at timestamptz not null default now(),
 foreign key(decided_by,workspace_id) references public.workspace_members(id,workspace_id),
 foreign key(assigned_member_id,workspace_id) references public.workspace_members(id,workspace_id)
);
create index signup_queue_idx on public.member_signup_requests(workspace_id,status,created_at);
create table public.finance_roles (
 workspace_id uuid not null references public.workspaces(id) on delete cascade, member_id uuid not null,
 can_view_all boolean not null default false, can_approve boolean not null default false,
 can_manage boolean not null default false, can_settle boolean not null default false, updated_at timestamptz not null default now(),
 primary key(workspace_id,member_id), foreign key(member_id,workspace_id) references public.workspace_members(id,workspace_id) on delete cascade
);
create table public.finance_settings (
 workspace_id uuid primary key references public.workspaces(id) on delete cascade,
 currency_code char(3) not null default 'KRW', config jsonb not null default '{}', version int not null default 1,
 updated_at timestamptz not null default now()
);
create table public.finance_fund_rounds (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 name text not null, total_amount numeric(14,2) not null default 0 check(total_amount>=0), starts_on date, ends_on date,
 state text not null default 'active' check(state in ('draft','active','closed')), version int not null default 1,
 created_by uuid, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(id,workspace_id),
 foreign key(created_by,workspace_id) references public.workspace_members(id,workspace_id)
);
create table public.finance_allocations (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 round_id uuid not null, part_id uuid, budget_category text not null default 'general',
 allocated_amount numeric(14,2) not null default 0 check(allocated_amount>=0), version int not null default 1,
 updated_at timestamptz not null default now(),
 foreign key(round_id,workspace_id) references public.finance_fund_rounds(id,workspace_id) on delete cascade,
 foreign key(part_id,workspace_id) references public.workspace_parts(id,workspace_id),
 unique(round_id,part_id,budget_category)
);
create table public.finance_subscriptions (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 title text not null, plan text, state text not null default 'active' check(state in ('active','paused','ended')),
 amount numeric(14,2) not null check(amount>=0), purpose text not null, purchaser_id uuid not null, assignee_id uuid not null,
 part_id uuid, start_date date not null, end_date date, next_date date, auto_renew boolean not null default false, notes text,
 version int not null default 1, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(id,workspace_id),
 foreign key(purchaser_id,workspace_id) references public.workspace_members(id,workspace_id),
 foreign key(assignee_id,workspace_id) references public.workspace_members(id,workspace_id),
 foreign key(part_id,workspace_id) references public.workspace_parts(id,workspace_id)
);
create table public.finance_purchases (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 title text not null, vendor text, url text, category text not null default 'asset', budget_category text not null default 'general',
 part_id uuid, applicant_member_id uuid not null, assignee_id uuid, purchaser_id uuid,
 estimate numeric(14,2) not null default 0 check(estimate>=0), actual numeric(14,2) check(actual is null or actual>=0),
 refund numeric(14,2) not null default 0 check(refund>=0), foreign_currency char(3), foreign_amount numeric(16,4),
 purpose text not null default '', notes text, reason text, license text,
 status text not null default 'pending' check(status in ('draft','pending','on_hold','approved','rejected','cancelled','settled','refunded')),
 approved_by uuid, approved_at timestamptz, submitted_by uuid, submitted_at timestamptz, purchased_on date, settled_at timestamptz,
 applied boolean not null default false, subscription_id uuid, subscription_cycle date, fund_round_id uuid,
 retired_kind text check(retired_kind is null or retired_kind in ('archived','deleted')), retired_by uuid, retired_at timestamptz, retirement_reason text,
 extra jsonb not null default '{}', version int not null default 1 check(version>0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(id,workspace_id),
 foreign key(part_id,workspace_id) references public.workspace_parts(id,workspace_id),
 foreign key(applicant_member_id,workspace_id) references public.workspace_members(id,workspace_id),
 foreign key(assignee_id,workspace_id) references public.workspace_members(id,workspace_id),
 foreign key(purchaser_id,workspace_id) references public.workspace_members(id,workspace_id),
 foreign key(approved_by,workspace_id) references public.workspace_members(id,workspace_id),
 foreign key(submitted_by,workspace_id) references public.workspace_members(id,workspace_id),
 foreign key(retired_by,workspace_id) references public.workspace_members(id,workspace_id),
 foreign key(subscription_id,workspace_id) references public.finance_subscriptions(id,workspace_id),
 foreign key(fund_round_id,workspace_id) references public.finance_fund_rounds(id,workspace_id),
 check((foreign_currency is null and foreign_amount is null) or (foreign_currency is not null and foreign_amount is not null))
);
create index finance_status_idx on public.finance_purchases(workspace_id,status,created_at desc);
create index finance_people_idx on public.finance_purchases(workspace_id,applicant_member_id,purchaser_id,assignee_id);
create index finance_cycle_idx on public.finance_purchases(workspace_id,subscription_id,subscription_cycle desc);
create table public.finance_receipts (
 id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces(id) on delete cascade,
 purchase_id uuid not null, storage_path text not null, file_name text not null, mime_type text, byte_size bigint,
 uploaded_by uuid, created_at timestamptz not null default now(),
 foreign key(purchase_id,workspace_id) references public.finance_purchases(id,workspace_id) on delete cascade,
 foreign key(uploaded_by,workspace_id) references public.workspace_members(id,workspace_id), unique(workspace_id,storage_path)
);
create table public.finance_events (
 id bigserial primary key, workspace_id uuid not null references public.workspaces(id) on delete cascade,
 purchase_id uuid not null, actor_member_id uuid, event_type text not null, before_state jsonb, after_state jsonb,
 detail jsonb not null default '{}', occurred_at timestamptz not null default now(),
 foreign key(purchase_id,workspace_id) references public.finance_purchases(id,workspace_id) on delete cascade,
 foreign key(actor_member_id,workspace_id) references public.workspace_members(id,workspace_id)
);
create table public.finance_purge_log (
 id bigserial primary key, workspace_id uuid not null references public.workspaces(id) on delete cascade,
 former_purchase_id uuid not null, actor_member_id uuid, detail jsonb not null, occurred_at timestamptz not null default now(),
 foreign key(actor_member_id,workspace_id) references public.workspace_members(id,workspace_id)
);

-- Helpers. Mutating RPCs must independently verify role, membership and version.
create or replace function public.is_workspace_member(p_workspace_id uuid) returns boolean
language sql stable security definer set search_path=public,auth,pg_temp as $$
 select exists(select 1 from public.workspace_members m where m.workspace_id=p_workspace_id and m.auth_user_id=auth.uid() and m.active)
$$;
create or replace function public.current_member_id(p_workspace_id uuid) returns uuid
language sql stable security definer set search_path=public,auth,pg_temp as $$
 select m.id from public.workspace_members m where m.workspace_id=p_workspace_id and m.auth_user_id=auth.uid() and m.active limit 1
$$;
create or replace function public.is_workspace_manager(p_workspace_id uuid) returns boolean
language sql stable security definer set search_path=public,auth,pg_temp as $$
 select exists(select 1 from public.workspace_members m where m.workspace_id=p_workspace_id and m.auth_user_id=auth.uid() and m.active and m.access_role in ('owner','admin'))
$$;
create or replace function public.can_manage_finance(p_workspace_id uuid) returns boolean
language sql stable security definer set search_path=public,auth,pg_temp as $$
 select public.is_workspace_manager(p_workspace_id) or exists(
  select 1 from public.finance_roles r join public.workspace_members m on m.id=r.member_id and m.workspace_id=r.workspace_id
  where r.workspace_id=p_workspace_id and m.auth_user_id=auth.uid() and m.active and r.can_manage)
$$;
create or replace function public.can_view_finance_purchase(p_purchase_id uuid,p_workspace_id uuid) returns boolean
language sql stable security definer set search_path=public,auth,pg_temp as $
 select public.can_manage_finance(p_workspace_id)
   or exists(select 1 from public.finance_roles r where r.workspace_id=p_workspace_id
      and r.member_id=public.current_member_id(p_workspace_id) and (r.can_view_all or r.can_approve or r.can_settle))
   or exists(select 1 from public.finance_purchases p where p.id=p_purchase_id and p.workspace_id=p_workspace_id
      and public.current_member_id(p_workspace_id) in (p.applicant_member_id,p.purchaser_id,p.assignee_id))
$;

-- Read access only; no direct authenticated writes. RPCs should be SECURITY DEFINER.
DO $$ declare t text; begin
 foreach t in array array['workspaces','workspace_members','workspace_parts','project_milestones','workspace_records','record_relations','record_collaborators','workspace_record_history','daily_scrum_entries','scrum_shared_items','scrum_settings','scrum_change_history','member_signup_requests','finance_roles','finance_settings','finance_fund_rounds','finance_allocations','finance_subscriptions','finance_purchases','finance_receipts','finance_events','finance_purge_log'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from anon, authenticated',t);
  execute format('grant select on public.%I to authenticated',t);
 end loop;
end $$;
create policy workspace_read on public.workspaces for select to authenticated using(public.is_workspace_member(id));
create policy members_read on public.workspace_members for select to authenticated using(public.is_workspace_member(workspace_id));
create policy parts_read on public.workspace_parts for select to authenticated using(public.is_workspace_member(workspace_id));
create policy milestones_read on public.project_milestones for select to authenticated using(public.is_workspace_member(workspace_id));
create policy records_read on public.workspace_records for select to authenticated using(public.is_workspace_member(workspace_id));
create policy relations_read on public.record_relations for select to authenticated using(public.is_workspace_member(workspace_id));
create policy collaborators_read on public.record_collaborators for select to authenticated using(public.is_workspace_member(workspace_id));
create policy record_history_read on public.workspace_record_history for select to authenticated using(public.is_workspace_member(workspace_id));
create policy scrum_entries_read on public.daily_scrum_entries for select to authenticated using(public.is_workspace_member(workspace_id));
create policy scrum_items_read on public.scrum_shared_items for select to authenticated using(public.is_workspace_member(workspace_id));
create policy scrum_settings_read on public.scrum_settings for select to authenticated using(public.is_workspace_member(workspace_id));
create policy scrum_history_read on public.scrum_change_history for select to authenticated using(public.is_workspace_member(workspace_id));
create policy signup_requests_read on public.member_signup_requests for select to authenticated using(public.is_workspace_manager(workspace_id));
create policy finance_roles_read on public.finance_roles for select to authenticated using(public.is_workspace_manager(workspace_id) or member_id=public.current_member_id(workspace_id));
create policy finance_settings_read on public.finance_settings for select to authenticated using(public.can_manage_finance(workspace_id));
create policy finance_rounds_read on public.finance_fund_rounds for select to authenticated using(public.is_workspace_member(workspace_id));
create policy finance_allocations_read on public.finance_allocations for select to authenticated using(public.is_workspace_member(workspace_id));
create policy finance_subscriptions_read on public.finance_subscriptions for select to authenticated using(public.can_manage_finance(workspace_id) or purchaser_id=public.current_member_id(workspace_id) or assignee_id=public.current_member_id(workspace_id));
create policy finance_purchases_read on public.finance_purchases for select to authenticated using(public.can_view_finance_purchase(id,workspace_id));
create policy finance_receipts_read on public.finance_receipts for select to authenticated using(public.can_view_finance_purchase(purchase_id,workspace_id));
create policy finance_events_read on public.finance_events for select to authenticated using(public.can_view_finance_purchase(purchase_id,workspace_id));
create policy finance_purge_log_read on public.finance_purge_log for select to authenticated using(public.can_manage_finance(workspace_id));
grant execute on function public.is_workspace_member(uuid),public.current_member_id(uuid),public.is_workspace_manager(uuid),public.can_manage_finance(uuid),public.can_view_finance_purchase(uuid,uuid) to authenticated;

insert into storage.buckets(id,name,public) values('gs-finance-receipts','gs-finance-receipts',false)
on conflict(id) do update set public=false;
-- No storage.objects client policy is added. Use purchase-authorized signed URLs.
