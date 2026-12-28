-- Keep SECURITY DEFINER implementations outside the exposed API schema.
alter function public.admin_dashboard_snapshot() set schema private;
alter function public.admin_search_users(text) set schema private;
alter function public.admin_list_feature_flags() set schema private;
alter function public.admin_set_feature_flag(text,boolean) set schema private;
alter function public.get_runtime_controls() set schema private;
alter function public.record_app_error(text,text) set schema private;
alter function public.admin_get_audit() set schema private;
alter function public.admin_update_report_status(text,uuid,text) set schema private;
alter function public.admin_warn_user(uuid,text) set schema private;
alter function public.admin_reactivate_user(uuid) set schema private;
alter function public.admin_report_queue() set schema private;
alter function public.admin_suspicious_users() set schema private;

grant usage on schema private to anon, authenticated;
revoke all on function private.admin_dashboard_snapshot() from public, anon;
revoke all on function private.admin_search_users(text) from public, anon;
revoke all on function private.admin_list_feature_flags() from public, anon;
revoke all on function private.admin_set_feature_flag(text,boolean) from public, anon;
revoke all on function private.admin_get_audit() from public, anon;
revoke all on function private.admin_update_report_status(text,uuid,text) from public, anon;
revoke all on function private.admin_warn_user(uuid,text) from public, anon;
revoke all on function private.admin_reactivate_user(uuid) from public, anon;
revoke all on function private.admin_report_queue() from public, anon;
revoke all on function private.admin_suspicious_users() from public, anon;
revoke all on function private.get_runtime_controls() from public;
revoke all on function private.record_app_error(text,text) from public, anon;
grant execute on function private.admin_dashboard_snapshot() to authenticated;
grant execute on function private.admin_search_users(text) to authenticated;
grant execute on function private.admin_list_feature_flags() to authenticated;
grant execute on function private.admin_set_feature_flag(text,boolean) to authenticated;
grant execute on function private.admin_get_audit() to authenticated;
grant execute on function private.admin_update_report_status(text,uuid,text) to authenticated;
grant execute on function private.admin_warn_user(uuid,text) to authenticated;
grant execute on function private.admin_reactivate_user(uuid) to authenticated;
grant execute on function private.admin_report_queue() to authenticated;
grant execute on function private.admin_suspicious_users() to authenticated;
grant execute on function private.get_runtime_controls() to anon, authenticated;
grant execute on function private.record_app_error(text,text) to authenticated;

create function public.admin_dashboard_snapshot()
returns jsonb language sql stable security invoker set search_path = ''
as $$ select private.admin_dashboard_snapshot(); $$;
create function public.admin_search_users(search_text text)
returns table(user_id uuid, username text, full_name text, user_email text, created_at timestamptz, last_sign_in_at timestamptz, suspended_until timestamptz, posts_count bigint, reports_count bigint)
language sql stable security invoker set search_path = ''
as $$ select * from private.admin_search_users(search_text); $$;
create function public.admin_list_feature_flags()
returns table(id uuid, flag_key text, enabled boolean, description text, updated_at timestamptz)
language sql stable security invoker set search_path = ''
as $$ select * from private.admin_list_feature_flags(); $$;
create function public.admin_set_feature_flag(flag_name text, flag_value boolean)
returns boolean language sql security invoker set search_path = ''
as $$ select private.admin_set_feature_flag(flag_name,flag_value); $$;
create function public.get_runtime_controls()
returns jsonb language sql stable security invoker set search_path = ''
as $$ select private.get_runtime_controls(); $$;
create function public.record_app_error(error_route text,error_message text)
returns void language sql security invoker set search_path = ''
as $$ select private.record_app_error(error_route,error_message); $$;
create function public.admin_get_audit()
returns table(id uuid, moderator_id uuid, action text, target_type text, target_id uuid, created_at timestamptz)
language sql stable security invoker set search_path = ''
as $$ select * from private.admin_get_audit(); $$;
create function public.admin_update_report_status(report_table text,report_id uuid,new_status text)
returns boolean language sql security invoker set search_path = ''
as $$ select private.admin_update_report_status(report_table,report_id,new_status); $$;
create function public.admin_warn_user(target_user_id uuid,warning_text text)
returns boolean language sql security invoker set search_path = ''
as $$ select private.admin_warn_user(target_user_id,warning_text); $$;
create function public.admin_reactivate_user(target_user_id uuid)
returns boolean language sql security invoker set search_path = ''
as $$ select private.admin_reactivate_user(target_user_id); $$;
create function public.admin_report_queue()
returns table(report_id uuid,report_table text,category text,target_id text,reporter_id uuid,target_user_id uuid,reason text,status text,created_at timestamptz,content_preview text,author_username text,author_full_name text,author_created_at timestamptz,author_posts_count bigint,author_reports_count bigint,severity_score integer)
language sql stable security invoker set search_path = ''
as $$ select * from private.admin_report_queue(); $$;
create function public.admin_suspicious_users()
returns table(user_id uuid,username text,full_name text,user_email text,created_at timestamptz,posts_last_24h bigint,reports_count bigint,signal text)
language sql stable security invoker set search_path = ''
as $$ select * from private.admin_suspicious_users(); $$;

revoke all on function public.admin_dashboard_snapshot() from public, anon;
revoke all on function public.admin_search_users(text) from public, anon;
revoke all on function public.admin_list_feature_flags() from public, anon;
revoke all on function public.admin_set_feature_flag(text,boolean) from public, anon;
revoke all on function public.admin_get_audit() from public, anon;
revoke all on function public.admin_update_report_status(text,uuid,text) from public, anon;
revoke all on function public.admin_warn_user(uuid,text) from public, anon;
revoke all on function public.admin_reactivate_user(uuid) from public, anon;
revoke all on function public.admin_report_queue() from public, anon;
revoke all on function public.admin_suspicious_users() from public, anon;
revoke all on function public.record_app_error(text,text) from public, anon;
revoke all on function public.get_runtime_controls() from public;
grant execute on function public.admin_dashboard_snapshot() to authenticated;
grant execute on function public.admin_search_users(text) to authenticated;
grant execute on function public.admin_list_feature_flags() to authenticated;
grant execute on function public.admin_set_feature_flag(text,boolean) to authenticated;
grant execute on function public.admin_get_audit() to authenticated;
grant execute on function public.admin_update_report_status(text,uuid,text) to authenticated;
grant execute on function public.admin_warn_user(uuid,text) to authenticated;
grant execute on function public.admin_reactivate_user(uuid) to authenticated;
grant execute on function public.admin_report_queue() to authenticated;
grant execute on function public.admin_suspicious_users() to authenticated;
grant execute on function public.record_app_error(text,text) to authenticated;
grant execute on function public.get_runtime_controls() to anon, authenticated;
