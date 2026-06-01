DROP INDEX `idx_category`;--> statement-breakpoint
DROP INDEX `idx_created_by_user`;--> statement-breakpoint
DROP INDEX `idx_normalized_title`;--> statement-breakpoint
CREATE INDEX `idx_category` ON `watch_titles` (`category`);--> statement-breakpoint
CREATE INDEX `idx_created_by_user` ON `watch_titles` (`created_by_user_id`);--> statement-breakpoint
CREATE INDEX `idx_normalized_title` ON `watch_titles` (`normalized_title`);