import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateEventsAnnouncements1796562010063 implements MigrationInterface {
    name = 'CreateEventsAnnouncements1796562010063'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`events\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deleted_at\` datetime(6) NULL, \`type\` enum ('gamou', 'yobbelou', 'conference', 'meeting', 'ceremony', 'religious_day') NOT NULL, \`title\` json NOT NULL, \`description\` json NULL, \`poster_id\` int UNSIGNED NULL, \`starts_at\` datetime NOT NULL, \`ends_at\` datetime NULL, \`location_name\` varchar(190) NOT NULL, \`latitude\` decimal(9,6) NULL, \`longitude\` decimal(9,6) NULL, \`event_status\` enum ('upcoming', 'ongoing', 'finished', 'cancelled') NOT NULL DEFAULT 'upcoming', \`status\` enum ('draft', 'pending_review', 'published', 'archived') NOT NULL DEFAULT 'draft', \`created_by\` int UNSIGNED NULL, INDEX \`IDX_e398a2918c4c71b644f7d41a58\` (\`event_status\`, \`starts_at\`), INDEX \`IDX_fb919ce4bddd464ad7338a87bc\` (\`status\`, \`starts_at\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`announcements\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deleted_at\` datetime(6) NULL, \`title\` json NOT NULL, \`body\` json NOT NULL, \`is_pinned\` tinyint NOT NULL DEFAULT 0, \`status\` enum ('draft', 'pending_review', 'published', 'archived') NOT NULL DEFAULT 'draft', \`published_at\` datetime NULL, \`expires_at\` datetime NULL, \`created_by\` int UNSIGNED NULL, INDEX \`IDX_5c0dc3da8a3a08948c11b110e9\` (\`status\`, \`is_pinned\`, \`published_at\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`events\` ADD CONSTRAINT \`FK_8da0e535be111943158bb54a5a5\` FOREIGN KEY (\`poster_id\`) REFERENCES \`media_files\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`events\` ADD CONSTRAINT \`FK_1a259861a2ce114f074b366eed2\` FOREIGN KEY (\`created_by\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`announcements\` ADD CONSTRAINT \`FK_40bd4946a00669c5fb7e6d972f0\` FOREIGN KEY (\`created_by\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`announcements\` DROP FOREIGN KEY \`FK_40bd4946a00669c5fb7e6d972f0\``);
        await queryRunner.query(`ALTER TABLE \`events\` DROP FOREIGN KEY \`FK_1a259861a2ce114f074b366eed2\``);
        await queryRunner.query(`ALTER TABLE \`events\` DROP FOREIGN KEY \`FK_8da0e535be111943158bb54a5a5\``);
        await queryRunner.query(`DROP INDEX \`IDX_5c0dc3da8a3a08948c11b110e9\` ON \`announcements\``);
        await queryRunner.query(`DROP TABLE \`announcements\``);
        await queryRunner.query(`DROP INDEX \`IDX_fb919ce4bddd464ad7338a87bc\` ON \`events\``);
        await queryRunner.query(`DROP INDEX \`IDX_e398a2918c4c71b644f7d41a58\` ON \`events\``);
        await queryRunner.query(`DROP TABLE \`events\``);
    }

}
