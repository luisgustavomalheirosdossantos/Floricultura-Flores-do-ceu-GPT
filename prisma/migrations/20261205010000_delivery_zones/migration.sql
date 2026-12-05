CREATE TABLE "DeliveryZone" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "postalCodeStart" TEXT NOT NULL,
  "postalCodeEnd" TEXT NOT NULL,
  "fee" DECIMAL(10,2) NOT NULL,
  "minLeadDays" INTEGER NOT NULL DEFAULT 0,
  "sameDayCutoffHour" INTEGER NOT NULL DEFAULT 12,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "DeliveryZone_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "DeliveryZone_active_postalCodeStart_postalCodeEnd_idx" ON "DeliveryZone"("active", "postalCodeStart", "postalCodeEnd");
