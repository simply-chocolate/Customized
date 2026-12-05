ALTER TABLE "cases" ADD COLUMN "product" text NOT NULL;--> statement-breakpoint
ALTER TABLE "cases" ADD COLUMN "quantity" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "cases" ADD COLUMN "packaging" text NOT NULL;--> statement-breakpoint
ALTER TABLE "cases" ADD COLUMN "delivery_date" date NOT NULL;