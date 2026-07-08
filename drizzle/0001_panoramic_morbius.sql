CREATE TABLE `campaign_leads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`campaignId` int NOT NULL,
	`leadId` int NOT NULL,
	`currentStep` int DEFAULT 0,
	`lastEmailSentAt` timestamp,
	`status` enum('active','paused','completed','replied','converted') DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `campaign_leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `campaign_steps` (
	`id` int AUTO_INCREMENT NOT NULL,
	`campaignId` int NOT NULL,
	`stepNumber` int NOT NULL,
	`subject` varchar(512),
	`bodyTemplate` text,
	`delayHours` int DEFAULT 24,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `campaign_steps_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `campaigns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`status` enum('draft','active','paused','completed') DEFAULT 'draft',
	`niche` varchar(255),
	`industry` varchar(255),
	`totalLeads` int DEFAULT 0,
	`emailsSent` int DEFAULT 0,
	`emailsOpened` int DEFAULT 0,
	`emailsReplied` int DEFAULT 0,
	`conversions` int DEFAULT 0,
	`scheduleCronTaskUid` varchar(65),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `campaigns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `email_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`campaignId` int NOT NULL,
	`leadId` int NOT NULL,
	`stepNumber` int NOT NULL,
	`subject` varchar(512),
	`body` text,
	`status` enum('queued','sent','opened','replied','bounced','failed') DEFAULT 'queued',
	`sentAt` timestamp,
	`openedAt` timestamp,
	`repliedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `email_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255),
	`email` varchar(320),
	`company` varchar(255),
	`website` varchar(512),
	`role` varchar(255),
	`industry` varchar(255),
	`niche` varchar(255),
	`score` enum('hot','warm','cold') DEFAULT 'cold',
	`scoreSummary` text,
	`pipelineValue` int DEFAULT 0,
	`status` enum('new','contacted','replied','converted','lost') DEFAULT 'new',
	`source` varchar(255),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `website_audits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`targetUrl` varchar(512) NOT NULL,
	`competitors` json,
	`auditResult` text,
	`strategicPlan` text,
	`status` enum('pending','processing','completed','failed') DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `website_audits_id` PRIMARY KEY(`id`)
);
