CREATE TYPE "public"."asset_category" AS ENUM('laptop', 'desktop', 'server', 'smartphone', 'tablet', 'storage_drive', 'network_device', 'monitor', 'printer', 'other');--> statement-breakpoint
CREATE TYPE "public"."asset_status" AS ENUM('received', 'erasure_pending', 'erased', 'erasure_failed', 'destroyed', 'refurbished', 'resold', 'recycled');--> statement-breakpoint
CREATE TYPE "public"."custody_event_type" AS ENUM('collected', 'in_transit', 'received', 'stored', 'erasure_started', 'erasure_completed', 'physically_destroyed', 'refurbished', 'sold', 'recycled', 'handed_over');--> statement-breakpoint
CREATE TYPE "public"."document_type" AS ENUM('erasure_certificate', 'weee_report', 'esg_report');--> statement-breakpoint
CREATE TYPE "public"."erasure_result" AS ENUM('passed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."sanitization_method" AS ENUM('clear', 'purge', 'destruct');--> statement-breakpoint
CREATE TYPE "public"."sanitization_technique" AS ENUM('overwrite', 'block_erase', 'crypto_erase', 'nvme_sanitize', 'ata_secure_erase', 'degauss', 'shred', 'disintegrate');--> statement-breakpoint
CREATE TYPE "public"."storage_type" AS ENUM('hdd', 'ssd_sata', 'nvme', 'emmc', 'usb_flash', 'other');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('admin', 'technician', 'customer');--> statement-breakpoint
CREATE TYPE "public"."weee_category" AS ENUM('1_temperature_exchange', '2_screens_monitors', '3_lamps', '4_large_equipment', '5_small_equipment', '6_small_it_telecom');--> statement-breakpoint
CREATE TABLE "assets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"asset_tag" varchar(64) NOT NULL,
	"serial_number" varchar(128),
	"category" "asset_category" NOT NULL,
	"weee_category" "weee_category" NOT NULL,
	"manufacturer" varchar(100),
	"model" varchar(100),
	"weight_kg" numeric(10, 3),
	"has_data_storage" boolean DEFAULT true NOT NULL,
	"status" "asset_status" DEFAULT 'received' NOT NULL,
	"received_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "custody_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"asset_id" uuid NOT NULL,
	"sequence" integer NOT NULL,
	"event_type" "custody_event_type" NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"location" varchar(200),
	"actor_user_id" uuid,
	"notes" text,
	"prev_hash" varchar(64),
	"hash" varchar(64) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "document_type" NOT NULL,
	"document_number" varchar(32) NOT NULL,
	"organization_id" uuid NOT NULL,
	"erasure_record_id" uuid,
	"period_start" timestamp with time zone,
	"period_end" timestamp with time zone,
	"sha256" varchar(64) NOT NULL,
	"verification_code" varchar(64) NOT NULL,
	"pdf_base64" text NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"issued_by_user_id" uuid,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "erasure_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"storage_device_id" uuid NOT NULL,
	"method" "sanitization_method" NOT NULL,
	"technique" "sanitization_technique" NOT NULL,
	"tool" varchar(50) NOT NULL,
	"tool_version" varchar(50),
	"passes" integer,
	"verification_performed" boolean DEFAULT false NOT NULL,
	"result" "erasure_result" NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"completed_at" timestamp with time zone,
	"operator_user_id" uuid,
	"raw_log" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(200) NOT NULL,
	"registration_number" varchar(50),
	"country" varchar(2) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "storage_devices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"asset_id" uuid NOT NULL,
	"serial_number" varchar(128) NOT NULL,
	"type" "storage_type" NOT NULL,
	"manufacturer" varchar(100),
	"model" varchar(100),
	"capacity_bytes" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(254) NOT NULL,
	"password_hash" text NOT NULL,
	"full_name" varchar(200) NOT NULL,
	"role" "user_role" NOT NULL,
	"organization_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "custody_events" ADD CONSTRAINT "custody_events_asset_id_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "custody_events" ADD CONSTRAINT "custody_events_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_erasure_record_id_erasure_records_id_fk" FOREIGN KEY ("erasure_record_id") REFERENCES "public"."erasure_records"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_issued_by_user_id_users_id_fk" FOREIGN KEY ("issued_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "erasure_records" ADD CONSTRAINT "erasure_records_storage_device_id_storage_devices_id_fk" FOREIGN KEY ("storage_device_id") REFERENCES "public"."storage_devices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "erasure_records" ADD CONSTRAINT "erasure_records_operator_user_id_users_id_fk" FOREIGN KEY ("operator_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "storage_devices" ADD CONSTRAINT "storage_devices_asset_id_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "assets_org_tag_uq" ON "assets" USING btree ("organization_id","asset_tag");--> statement-breakpoint
CREATE INDEX "assets_org_idx" ON "assets" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "assets_serial_idx" ON "assets" USING btree ("serial_number");--> statement-breakpoint
CREATE UNIQUE INDEX "custody_asset_seq_uq" ON "custody_events" USING btree ("asset_id","sequence");--> statement-breakpoint
CREATE UNIQUE INDEX "documents_number_uq" ON "documents" USING btree ("document_number");--> statement-breakpoint
CREATE UNIQUE INDEX "documents_verification_uq" ON "documents" USING btree ("verification_code");--> statement-breakpoint
CREATE INDEX "documents_org_idx" ON "documents" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "erasure_device_idx" ON "erasure_records" USING btree ("storage_device_id");--> statement-breakpoint
CREATE INDEX "storage_devices_asset_idx" ON "storage_devices" USING btree ("asset_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_uq" ON "users" USING btree ("email");