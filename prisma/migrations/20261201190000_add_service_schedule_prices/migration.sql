ALTER TABLE "barbershopService"
  ADD COLUMN "weekdayPrice" DECIMAL(10, 2),
  ADD COLUMN "fridaySaturdayPrice" DECIMAL(10, 2);

UPDATE "barbershopService"
SET
  "weekdayPrice" = CASE LOWER(TRIM("name"))
    WHEN 'cabelo' THEN 40
    WHEN 'barba' THEN 40
    WHEN 'cabelo & barba' THEN 80
    ELSE NULL
  END,
  "fridaySaturdayPrice" = CASE LOWER(TRIM("name"))
    WHEN 'cabelo' THEN 45
    WHEN 'barba' THEN 45
    WHEN 'cabelo & barba' THEN 90
    ELSE NULL
  END;
