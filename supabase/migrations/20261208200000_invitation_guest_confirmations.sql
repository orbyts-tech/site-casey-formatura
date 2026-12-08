-- Per-guest RSVP: which people on an invitation confirmed attendance.
alter table public.invitations
  add column if not exists confirmed_guest_names text[] not null default '{}';

alter table public.invitations
  drop constraint if exists invitations_confirmed_guest_names_cardinality_check;

alter table public.invitations
  add constraint invitations_confirmed_guest_names_cardinality_check
  check (cardinality(confirmed_guest_names) <= 12);

-- Legacy confirmed invites without a per-guest list: treat every listed guest as confirmed.
update public.invitations
set confirmed_guest_names = case
  when cardinality(guest_names) > 0 then guest_names
  else array[greeting_name]
end
where rsvp_status = 'confirmed'
  and cardinality(confirmed_guest_names) = 0;
