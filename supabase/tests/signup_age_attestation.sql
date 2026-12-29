-- Server-side contract test: signup requires a boolean 13+ self-attestation.
begin;

do $$
declare rejected boolean;
begin
  rejected := false;
  begin
    insert into auth.users(id, raw_user_meta_data)
    values ('00000000-0000-0000-0000-000000000101', '{}'::jsonb);
  exception when others then rejected := true;
  end;
  if not rejected then raise exception 'Signup without age confirmation was accepted'; end if;

  rejected := false;
  begin
    insert into auth.users(id, raw_user_meta_data)
    values ('00000000-0000-0000-0000-000000000102', '{"age_confirmed":"true"}'::jsonb);
  exception when others then rejected := true;
  end;
  if not rejected then raise exception 'String age confirmation was accepted'; end if;

  rejected := false;
  begin
    insert into auth.users(id, raw_user_meta_data)
    values ('00000000-0000-0000-0000-000000000103', '{"age_confirmed":false}'::jsonb);
  exception when others then rejected := true;
  end;
  if not rejected then raise exception 'False age confirmation was accepted'; end if;

  insert into auth.users(id, raw_user_meta_data)
  values ('00000000-0000-0000-0000-000000000104', '{"age_confirmed":true}'::jsonb);
  if not exists (select 1 from auth.users where id='00000000-0000-0000-0000-000000000104') then
    raise exception 'Valid age confirmation was not accepted';
  end if;
end;
$$;

rollback;
