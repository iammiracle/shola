-- Session fields required by @shopify/shopify-app-session-storage-prisma 11
-- (online-session user info and expiring offline access tokens).
ALTER TABLE "Session" ADD COLUMN "firstName" TEXT;
ALTER TABLE "Session" ADD COLUMN "lastName" TEXT;
ALTER TABLE "Session" ADD COLUMN "email" TEXT;
ALTER TABLE "Session" ADD COLUMN "accountOwner" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Session" ADD COLUMN "locale" TEXT;
ALTER TABLE "Session" ADD COLUMN "collaborator" BOOLEAN DEFAULT false;
ALTER TABLE "Session" ADD COLUMN "emailVerified" BOOLEAN DEFAULT false;
ALTER TABLE "Session" ADD COLUMN "refreshToken" TEXT;
ALTER TABLE "Session" ADD COLUMN "refreshTokenExpires" DATETIME;
