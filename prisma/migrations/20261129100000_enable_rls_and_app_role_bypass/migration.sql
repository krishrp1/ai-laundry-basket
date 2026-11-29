-- Security hardening, same pattern as Cram Cloud: this app reaches Postgres
-- only through Prisma, never through Supabase's Data API (PostgREST). With
-- RLS off, one routine GRANT to `anon`/`authenticated` would make every row
-- readable over the internet, AdminUser password hashes included. Enabling
-- and forcing RLS with zero policies makes the Data API deny-all whatever is
-- granted later.
--
-- The app's own role must keep working, so it gets BYPASSRLS first; it still
-- only holds its existing CRUD grants on these tables (see
-- 20260729193000_create_least_privilege_app_role).
ALTER ROLE ai_laundry_app WITH BYPASSRLS;

ALTER TABLE "AdminUser"          ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AdminUser"          FORCE  ROW LEVEL SECURITY;
ALTER TABLE "ContactMessage"     ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ContactMessage"     FORCE  ROW LEVEL SECURITY;
ALTER TABLE "Customer"           ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Customer"           FORCE  ROW LEVEL SECURITY;
ALTER TABLE "LaundryOrder"       ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LaundryOrder"       FORCE  ROW LEVEL SECURITY;
ALTER TABLE "OrderStatusHistory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrderStatusHistory" FORCE  ROW LEVEL SECURITY;
ALTER TABLE "PickupAddress"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PickupAddress"      FORCE  ROW LEVEL SECURITY;
ALTER TABLE "QuoteRequest"       ENABLE ROW LEVEL SECURITY;
ALTER TABLE "QuoteRequest"       FORCE  ROW LEVEL SECURITY;
ALTER TABLE "RateLimitHit"       ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RateLimitHit"       FORCE  ROW LEVEL SECURITY;
ALTER TABLE "Service"            ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Service"            FORCE  ROW LEVEL SECURITY;
-- Prisma's own history table: ENABLE without FORCE, so the role that runs
-- migrations (its owner) can always read it.
ALTER TABLE public._prisma_migrations ENABLE ROW LEVEL SECURITY;

-- The Data API roles never needed anything here; drop the leftover
-- REFERENCES/TRIGGER/TRUNCATE grants they still held.
REVOKE ALL ON "AdminUser", "ContactMessage", "Customer", "LaundryOrder",
              "OrderStatusHistory", "PickupAddress", "QuoteRequest",
              "RateLimitHit", "Service", public._prisma_migrations
  FROM anon, authenticated;
