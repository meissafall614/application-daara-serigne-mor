import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateMediaCategoriesBrochures1796511796522 implements MigrationInterface {
    name = 'CreateMediaCategoriesBrochures1796511796522'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`media_files\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`storage_key\` varchar(255) NOT NULL, \`original_name\` varchar(255) NOT NULL, \`mime_type\` varchar(100) NOT NULL, \`size_bytes\` bigint UNSIGNED NOT NULL, \`kind\` enum ('pdf', 'image', 'video') NOT NULL, \`visibility\` enum ('public', 'private') NOT NULL DEFAULT 'private', \`uploaded_by\` int UNSIGNED NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_59fecbe8b1602d9fa246222eb2\` (\`storage_key\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`categories\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`type\` enum ('brochure', 'video') NOT NULL, \`slug\` varchar(100) NOT NULL, \`name\` json NOT NULL, \`sort_order\` smallint NOT NULL DEFAULT '0', \`is_active\` tinyint NOT NULL DEFAULT 1, UNIQUE INDEX \`IDX_a19955f719e1b3cc3979dca3bc\` (\`type\`, \`slug\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`brochures\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deleted_at\` datetime(6) NULL, \`title\` varchar(255) NOT NULL, \`description\` text NULL, \`category_id\` int UNSIGNED NOT NULL, \`language\` enum ('fr', 'ar') NOT NULL DEFAULT 'fr', \`file_id\` int UNSIGNED NOT NULL, \`cover_id\` int UNSIGNED NULL, \`page_count\` smallint UNSIGNED NULL, \`status\` enum ('draft', 'pending_review', 'published', 'archived') NOT NULL DEFAULT 'draft', \`published_at\` datetime NULL, \`download_count\` int UNSIGNED NOT NULL DEFAULT '0', \`created_by\` int UNSIGNED NULL, INDEX \`IDX_da2125a82abb431512b5c771a2\` (\`status\`, \`published_at\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD \`avatar_id\` int UNSIGNED NULL`);
        await queryRunner.query(`ALTER TABLE \`media_files\` ADD CONSTRAINT \`FK_78f2e01705ad1a9b77ef3ee3777\` FOREIGN KEY (\`uploaded_by\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD CONSTRAINT \`FK_c3401836efedec3bec459c8f818\` FOREIGN KEY (\`avatar_id\`) REFERENCES \`media_files\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`brochures\` ADD CONSTRAINT \`FK_7e6216c034bf83163c305b6dc48\` FOREIGN KEY (\`category_id\`) REFERENCES \`categories\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`brochures\` ADD CONSTRAINT \`FK_d7738aa8cfd7e342aab79361ed8\` FOREIGN KEY (\`file_id\`) REFERENCES \`media_files\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`brochures\` ADD CONSTRAINT \`FK_3efc12bf00562681349e94a3cd0\` FOREIGN KEY (\`cover_id\`) REFERENCES \`media_files\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`brochures\` ADD CONSTRAINT \`FK_abea78d24277d48c3e0278e118f\` FOREIGN KEY (\`created_by\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`brochures\` DROP FOREIGN KEY \`FK_abea78d24277d48c3e0278e118f\``);
        await queryRunner.query(`ALTER TABLE \`brochures\` DROP FOREIGN KEY \`FK_3efc12bf00562681349e94a3cd0\``);
        await queryRunner.query(`ALTER TABLE \`brochures\` DROP FOREIGN KEY \`FK_d7738aa8cfd7e342aab79361ed8\``);
        await queryRunner.query(`ALTER TABLE \`brochures\` DROP FOREIGN KEY \`FK_7e6216c034bf83163c305b6dc48\``);
        await queryRunner.query(`ALTER TABLE \`users\` DROP FOREIGN KEY \`FK_c3401836efedec3bec459c8f818\``);
        await queryRunner.query(`ALTER TABLE \`media_files\` DROP FOREIGN KEY \`FK_78f2e01705ad1a9b77ef3ee3777\``);
        await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`avatar_id\``);
        await queryRunner.query(`DROP INDEX \`IDX_da2125a82abb431512b5c771a2\` ON \`brochures\``);
        await queryRunner.query(`DROP TABLE \`brochures\``);
        await queryRunner.query(`DROP INDEX \`IDX_a19955f719e1b3cc3979dca3bc\` ON \`categories\``);
        await queryRunner.query(`DROP TABLE \`categories\``);
        await queryRunner.query(`DROP INDEX \`IDX_59fecbe8b1602d9fa246222eb2\` ON \`media_files\``);
        await queryRunner.query(`DROP TABLE \`media_files\``);
    }

}
