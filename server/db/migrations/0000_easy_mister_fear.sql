CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `user_title_states` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`title_id` text NOT NULL,
	`user_rating` integer,
	`seen_status` text DEFAULT 'not_seen' NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`title_id`) REFERENCES `watch_titles`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_user_title` ON `user_title_states` (`user_id`,`title_id`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`role` text DEFAULT 'user' NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `watch_titles` (
	`id` text PRIMARY KEY NOT NULL,
	`category` text NOT NULL,
	`title` text NOT NULL,
	`original_title` text,
	`normalized_title` text NOT NULL,
	`description` text,
	`poster_url` text,
	`backdrop_url` text,
	`release_date` text,
	`release_year` integer,
	`genres_json` text DEFAULT '[]' NOT NULL,
	`languages_json` text DEFAULT '[]' NOT NULL,
	`runtime_minutes` integer,
	`episode_count` integer,
	`season_count` integer,
	`metadata_provider` text NOT NULL,
	`external_provider_id` text,
	`imdb_id` text,
	`tmdb_id` text,
	`anilist_id` text,
	`mal_id` text,
	`imdb_rating` real,
	`rotten_tomatoes_rating` real,
	`my_anime_list_rating` real,
	`metacritic_rating` real,
	`metadata_fetched_at` text,
	`created_by_user_id` text NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_category_provider_external` ON `watch_titles` (`category`,`metadata_provider`,`external_provider_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_category` ON `watch_titles` (`category`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_created_by_user` ON `watch_titles` (`created_by_user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_normalized_title` ON `watch_titles` (`normalized_title`);