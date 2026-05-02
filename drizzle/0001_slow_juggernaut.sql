CREATE TABLE `notificationPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`inAppNotifications` boolean NOT NULL DEFAULT true,
	`emailNotifications` boolean NOT NULL DEFAULT true,
	`notifyOnCompletion` boolean NOT NULL DEFAULT true,
	`notifyOnFailure` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notificationPreferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `notificationPreferences_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('job_completed','job_failed','system') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`relatedJobId` int,
	`read` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scripts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`topic` text,
	`content` text NOT NULL,
	`duration` int,
	`language` varchar(10) NOT NULL DEFAULT 'en',
	`voiceProfileId` int,
	`generatedByLLM` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `scripts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transcriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sourceAudioUrl` varchar(500) NOT NULL,
	`sourceAudioKey` varchar(500) NOT NULL,
	`transcribedText` text NOT NULL,
	`language` varchar(10) NOT NULL DEFAULT 'en',
	`confidence` decimal(3,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `transcriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ttsJobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`scriptId` int NOT NULL,
	`voiceProfileId` int NOT NULL,
	`status` enum('pending','processing','done','failed') NOT NULL DEFAULT 'pending',
	`audioUrl` varchar(500),
	`audioKey` varchar(500),
	`audioFormat` varchar(10) NOT NULL DEFAULT 'mp3',
	`durationSeconds` decimal(8,2),
	`errorMessage` text,
	`ttsBackendUrl` varchar(500),
	`jobId` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`completedAt` timestamp,
	CONSTRAINT `ttsJobs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `voiceProfiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`referenceAudioUrl` varchar(500) NOT NULL,
	`referenceAudioKey` varchar(500) NOT NULL,
	`durationSeconds` decimal(5,2) NOT NULL,
	`language` varchar(10) NOT NULL DEFAULT 'en',
	`ttsBackend` enum('gpt-sovits','fish-speech') NOT NULL DEFAULT 'gpt-sovits',
	`temperature` decimal(3,2) NOT NULL DEFAULT '0.7',
	`speed` decimal(3,2) NOT NULL DEFAULT '1.0',
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `voiceProfiles_id` PRIMARY KEY(`id`)
);
