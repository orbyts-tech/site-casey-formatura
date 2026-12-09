-- Allow guests to decline an invitation ("Não conseguirei comparecer").
alter table public.invitations
  drop constraint if exists invitations_rsvp_status_check;

alter table public.invitations
  add constraint invitations_rsvp_status_check
  check (rsvp_status in ('pending', 'confirmed', 'deferred', 'declined'));
