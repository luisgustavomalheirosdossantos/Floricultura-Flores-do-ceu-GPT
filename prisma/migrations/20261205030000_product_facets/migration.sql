ALTER TABLE "Product" ADD COLUMN "flowerType" TEXT, ADD COLUMN "color" TEXT, ADD COLUMN "occasion" TEXT, ADD COLUMN "giftType" TEXT;
CREATE INDEX "Product_flowerType_color_idx" ON "Product"("flowerType", "color");
CREATE INDEX "Product_occasion_giftType_idx" ON "Product"("occasion", "giftType");
