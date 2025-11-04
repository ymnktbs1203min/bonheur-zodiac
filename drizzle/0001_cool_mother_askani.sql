CREATE TABLE `fortunes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`dateKey` varchar(10) NOT NULL,
	`zodiac` varchar(50) NOT NULL,
	`color` varchar(100) NOT NULL,
	`weather` varchar(50) NOT NULL,
	`intensity` varchar(10) NOT NULL,
	`message` text NOT NULL,
	`seed` varchar(256),
	`locked` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `fortunes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` varchar(256) NOT NULL,
	`lastActivity` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `sessions_sessionId_unique` UNIQUE(`sessionId`)
);
