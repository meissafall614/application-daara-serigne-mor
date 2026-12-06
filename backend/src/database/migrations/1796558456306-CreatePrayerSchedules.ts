import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePrayerSchedules1796558456306 implements MigrationInterface {
    name = 'CreatePrayerSchedules1796558456306'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`prayer_times\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`schedule_id\` int UNSIGNED NOT NULL, \`prayer\` enum ('fajar', 'sobha', 'tisbar', 'takoussane', 'timis', 'gue') NOT NULL, \`time\` time NOT NULL, UNIQUE INDEX \`IDX_428a69e060d3546016dd057f22\` (\`schedule_id\`, \`prayer\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`prayer_schedules\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deleted_at\` datetime(6) NULL, \`title\` varchar(150) NOT NULL, \`start_date\` date NOT NULL, \`end_date\` date NOT NULL, \`status\` enum ('draft', 'pending_review', 'published', 'archived') NOT NULL DEFAULT 'draft', \`published_at\` datetime NULL, \`created_by\` int UNSIGNED NULL, INDEX \`IDX_e92ec79344e8e5e157933d0cdc\` (\`status\`, \`start_date\`, \`end_date\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`prayer_times\` ADD CONSTRAINT \`FK_f46b7902b4a34c43070986aaf2f\` FOREIGN KEY (\`schedule_id\`) REFERENCES \`prayer_schedules\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`prayer_schedules\` ADD CONSTRAINT \`FK_8df33c5eb4288d5d51927e800d3\` FOREIGN KEY (\`created_by\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`prayer_schedules\` DROP FOREIGN KEY \`FK_8df33c5eb4288d5d51927e800d3\``);
        await queryRunner.query(`ALTER TABLE \`prayer_times\` DROP FOREIGN KEY \`FK_f46b7902b4a34c43070986aaf2f\``);
        await queryRunner.query(`DROP INDEX \`IDX_e92ec79344e8e5e157933d0cdc\` ON \`prayer_schedules\``);
        await queryRunner.query(`DROP TABLE \`prayer_schedules\``);
        await queryRunner.query(`DROP INDEX \`IDX_428a69e060d3546016dd057f22\` ON \`prayer_times\``);
        await queryRunner.query(`DROP TABLE \`prayer_times\``);
    }

}
