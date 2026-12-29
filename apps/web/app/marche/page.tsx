import { createClient } from "@/lib/supabase/server";
import MarketplaceHub from "@/components/MarketplaceHub";

type Listing = { id:string; seller_id:string; title:string; description:string; price_xof:number; category:string; city:string; status:string; created_at:string; moderation_hidden_at?:string|null; };
type Profile = { id:string; username:string|null; full_name:string|null; nom:string|null; prenom:string|null; };

export default async function MarketplacePage() {
  const supabase = await createClient();
  const [{data:{user}},{data:listingsData},{data:profilesData}] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("marketplace_listings").select("id,seller_id,title,description,price_xof,category,city,status,created_at,moderation_hidden_at").eq("status","active").is("moderation_hidden_at",null).order("created_at",{ascending:false}).limit(100),
    supabase.rpc("get_visible_profiles"),
  ]);
  const listings = (listingsData ?? []) as Listing[];
  const profiles = (profilesData ?? []) as Profile[];
  return <MarketplaceHub currentUserId={user?.id ?? null} initialListings={listings} profiles={profiles} />;
}
