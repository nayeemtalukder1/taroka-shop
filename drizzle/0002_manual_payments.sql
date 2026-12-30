ALTER TYPE "public"."pay_method" ADD VALUE 'bkash';--> statement-breakpoint
ALTER TYPE "public"."pay_method" ADD VALUE 'nagad';--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "payer" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "trx_id" text;--> statement-breakpoint
CREATE UNIQUE INDEX "orders_trx_once" ON "orders" USING btree ("pay_method","trx_id") WHERE "orders"."pay_status" in ('paid', 'refunded') or ("orders"."pay_status" = 'unpaid' and "orders"."status" <> 'cancelled');