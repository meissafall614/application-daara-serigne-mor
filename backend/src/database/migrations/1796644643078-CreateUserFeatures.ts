import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateUserFeatures1796644643078 implements MigrationInterface {
    name = 'CreateUserFeatures1796644643078'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`user_preferences\` (\`user_id\` int UNSIGNED NOT NULL, \`language\` enum ('fr', 'ar') NOT NULL DEFAULT 'fr', \`notify_prayers\` tinyint NOT NULL DEFAULT 1, \`prayer_reminder_minutes\` smallint UNSIGNED NOT NULL DEFAULT '10', \`notify_brochures\` tinyint NOT NULL DEFAULT 1, \`notify_videos\` tinyint NOT NULL DEFAULT 1, \`notify_events\` tinyint NOT NULL DEFAULT 1, \`notify_announcements\` tinyint NOT NULL DEFAULT 1, PRIMARY KEY (\`user_id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`notifications\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`type\` enum ('brochure', 'prayer_schedule', 'video', 'event', 'announcement', 'event_update') NOT NULL, \`title\` json NOT NULL, \`body\` json NOT NULL, \`audience\` enum ('all', 'members', 'role', 'user') NOT NULL DEFAULT 'all', \`target_role_id\` int UNSIGNED NULL, \`target_user_id\` int UNSIGNED NULL, \`payload\` json NULL, \`push_recipients\` int UNSIGNED NOT NULL DEFAULT '0', \`push_failures\` int UNSIGNED NOT NULL DEFAULT '0', \`sent_at\` datetime NULL, \`created_by\` int UNSIGNED NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), INDEX \`IDX_77ee7b06d6f802000c0846f3a5\` (\`created_at\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`notification_reads\` (\`notification_id\` int UNSIGNED NOT NULL, \`user_id\` int UNSIGNED NOT NULL, \`read_at\` datetime NOT NULL, PRIMARY KEY (\`notification_id\`, \`user_id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`device_tokens\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`user_id\` int UNSIGNED NULL, \`expo_push_token\` varchar(255) NOT NULL, \`platform\` enum ('android', 'ios') NOT NULL, \`language\` enum ('fr', 'ar') NOT NULL DEFAULT 'fr', \`last_seen_at\` datetime NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_f81462ef82a81bf4b7894ff149\` (\`expo_push_token\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`view_history\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`user_id\` int UNSIGNED NOT NULL, \`target_type\` enum ('brochure', 'video') NOT NULL, \`target_id\` int UNSIGNED NOT NULL, \`viewed_at\` datetime NOT NULL, INDEX \`IDX_9ab46e75d610cbfaaf5a24113e\` (\`user_id\`, \`viewed_at\`), UNIQUE INDEX \`IDX_11f9c4c1be2feba0f5250ddc3d\` (\`user_id\`, \`target_type\`, \`target_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`favorites\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`user_id\` int UNSIGNED NOT NULL, \`target_type\` enum ('brochure', 'video', 'event') NOT NULL, \`target_id\` int UNSIGNED NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_392e447a3eb05b96e6d6776560\` (\`user_id\`, \`target_type\`, \`target_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`audit_logs\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`user_id\` int UNSIGNED NULL, \`action\` varchar(80) NOT NULL, \`entity_type\` varchar(60) NOT NULL, \`entity_id\` int UNSIGNED NULL, \`metadata\` json NULL, \`ip_address\` varchar(45) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), INDEX \`IDX_2cd10fda8276bb995288acfbfb\` (\`created_at\`), INDEX \`IDX_2f68e345c05e8166ff9deea1ab\` (\`user_id\`, \`created_at\`), INDEX \`IDX_7421efc125d95e413657efa3c6\` (\`entity_type\`, \`entity_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`user_preferences\` ADD CONSTRAINT \`FK_458057fa75b66e68a275647da2e\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`notifications\` ADD CONSTRAINT \`FK_72b1476d7110bb279a08462335e\` FOREIGN KEY (\`target_role_id\`) REFERENCES \`roles\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`notifications\` ADD CONSTRAINT \`FK_86a9d89ccef77ac77b492e23fd5\` FOREIGN KEY (\`target_user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`notifications\` ADD CONSTRAINT \`FK_19629e8eb1e6023c4c73e661c82\` FOREIGN KEY (\`created_by\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`notification_reads\` ADD CONSTRAINT \`FK_30122217fe6ea5e114793efd4d5\` FOREIGN KEY (\`notification_id\`) REFERENCES \`notifications\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`notification_reads\` ADD CONSTRAINT \`FK_8a89aac7f3083b0fceadc99c404\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`device_tokens\` ADD CONSTRAINT \`FK_17e1f528b993c6d55def4cf5bea\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`view_history\` ADD CONSTRAINT \`FK_7108e4b8150650ebcdd1eb3b9aa\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`favorites\` ADD CONSTRAINT \`FK_35a6b05ee3b624d0de01ee50593\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`audit_logs\` ADD CONSTRAINT \`FK_bd2726fd31b35443f2245b93ba0\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`audit_logs\` DROP FOREIGN KEY \`FK_bd2726fd31b35443f2245b93ba0\``);
        await queryRunner.query(`ALTER TABLE \`favorites\` DROP FOREIGN KEY \`FK_35a6b05ee3b624d0de01ee50593\``);
        await queryRunner.query(`ALTER TABLE \`view_history\` DROP FOREIGN KEY \`FK_7108e4b8150650ebcdd1eb3b9aa\``);
        await queryRunner.query(`ALTER TABLE \`device_tokens\` DROP FOREIGN KEY \`FK_17e1f528b993c6d55def4cf5bea\``);
        await queryRunner.query(`ALTER TABLE \`notification_reads\` DROP FOREIGN KEY \`FK_8a89aac7f3083b0fceadc99c404\``);
        await queryRunner.query(`ALTER TABLE \`notification_reads\` DROP FOREIGN KEY \`FK_30122217fe6ea5e114793efd4d5\``);
        await queryRunner.query(`ALTER TABLE \`notifications\` DROP FOREIGN KEY \`FK_19629e8eb1e6023c4c73e661c82\``);
        await queryRunner.query(`ALTER TABLE \`notifications\` DROP FOREIGN KEY \`FK_86a9d89ccef77ac77b492e23fd5\``);
        await queryRunner.query(`ALTER TABLE \`notifications\` DROP FOREIGN KEY \`FK_72b1476d7110bb279a08462335e\``);
        await queryRunner.query(`ALTER TABLE \`user_preferences\` DROP FOREIGN KEY \`FK_458057fa75b66e68a275647da2e\``);
        await queryRunner.query(`DROP INDEX \`IDX_7421efc125d95e413657efa3c6\` ON \`audit_logs\``);
        await queryRunner.query(`DROP INDEX \`IDX_2f68e345c05e8166ff9deea1ab\` ON \`audit_logs\``);
        await queryRunner.query(`DROP INDEX \`IDX_2cd10fda8276bb995288acfbfb\` ON \`audit_logs\``);
        await queryRunner.query(`DROP TABLE \`audit_logs\``);
        await queryRunner.query(`DROP INDEX \`IDX_392e447a3eb05b96e6d6776560\` ON \`favorites\``);
        await queryRunner.query(`DROP TABLE \`favorites\``);
        await queryRunner.query(`DROP INDEX \`IDX_11f9c4c1be2feba0f5250ddc3d\` ON \`view_history\``);
        await queryRunner.query(`DROP INDEX \`IDX_9ab46e75d610cbfaaf5a24113e\` ON \`view_history\``);
        await queryRunner.query(`DROP TABLE \`view_history\``);
        await queryRunner.query(`DROP INDEX \`IDX_f81462ef82a81bf4b7894ff149\` ON \`device_tokens\``);
        await queryRunner.query(`DROP TABLE \`device_tokens\``);
        await queryRunner.query(`DROP TABLE \`notification_reads\``);
        await queryRunner.query(`DROP INDEX \`IDX_77ee7b06d6f802000c0846f3a5\` ON \`notifications\``);
        await queryRunner.query(`DROP TABLE \`notifications\``);
        await queryRunner.query(`DROP TABLE \`user_preferences\``);
    }

}
