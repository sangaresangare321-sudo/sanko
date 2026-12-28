-- Defense in depth: only the AAL2-confirmed SANKO administrator can read private control data.
create policy feature_flags_admin_read on private.feature_flags
for select to authenticated using (private.is_sanko_admin());
create policy app_error_events_admin_read on private.app_error_events
for select to authenticated using (private.is_sanko_admin());
