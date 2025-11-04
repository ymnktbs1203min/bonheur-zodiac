CREATE TABLE `fortune_patterns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`dateKey` varchar(10) NOT NULL,
	`patternNumber` int NOT NULL,
	`zodiac` varchar(50) NOT NULL,
	`color` varchar(100) NOT NULL,
	`weather` varchar(50) NOT NULL,
	`intensity` varchar(10) NOT NULL,
	`message` text NOT NULL,
	`seed` varchar(256),
	`locked` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `fortune_patterns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stripeCustomerId` varchar(256),
	`stripeSubscriptionId` varchar(256),
	`plan` enum('free','premium') NOT NULL DEFAULT 'free',
	`status` enum('active','canceled','past_due','inactive') NOT NULL DEFAULT 'inactive',
	`renewalDate` timestamp,
	`canceledAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subscriptions_id` PRIMARY KEY(`id`)
);
