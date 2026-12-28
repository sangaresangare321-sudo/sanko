import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import BlockedAccounts from "@/components/BlockedAccounts";
export default async function BlockedAccountsPage(){const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/connexion");return <BlockedAccounts/>;}
