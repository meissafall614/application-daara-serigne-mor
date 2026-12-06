import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateVideosBiography1796560620406 implements MigrationInterface {
    name = 'CreateVideosBiography1796560620406'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`videos\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deleted_at\` datetime(6) NULL, \`title\` varchar(255) NOT NULL, \`description\` text NULL, \`category_id\` int UNSIGNED NOT NULL, \`language\` enum ('fr', 'ar', 'wo') NOT NULL DEFAULT 'fr', \`source\` enum ('upload', 'external') NOT NULL, \`file_id\` int UNSIGNED NULL, \`external_url\` varchar(500) NULL, \`thumbnail_id\` int UNSIGNED NULL, \`duration_seconds\` int UNSIGNED NULL, \`status\` enum ('draft', 'pending_review', 'published', 'archived') NOT NULL DEFAULT 'draft', \`published_at\` datetime NULL, \`created_by\` int UNSIGNED NULL, INDEX \`IDX_1ec45b0011042d6fdfbb327f5c\` (\`status\`, \`published_at\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`biography_sections\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deleted_at\` datetime(6) NULL, \`section_type\` enum ('presentation', 'biography', 'journey', 'teachings', 'timeline', 'gallery', 'testimony') NOT NULL, \`title\` json NOT NULL, \`body\` json NOT NULL, \`image_id\` int UNSIGNED NULL, \`year\` smallint NULL, \`sort_order\` smallint NOT NULL DEFAULT '0', \`status\` enum ('draft', 'pending_review', 'published', 'archived') NOT NULL DEFAULT 'draft', \`created_by\` int UNSIGNED NULL, INDEX \`IDX_c27be0c34fa8c5902b50737791\` (\`status\`, \`sort_order\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`videos\` ADD CONSTRAINT \`FK_f9fe0463a9fa4899f41ab736511\` FOREIGN KEY (\`category_id\`) REFERENCES \`categories\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`videos\` ADD CONSTRAINT \`FK_9169ec60e4033dacf6cacec14c8\` FOREIGN KEY (\`file_id\`) REFERENCES \`media_files\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`videos\` ADD CONSTRAINT \`FK_da79b7924d4e372bb3012a58481\` FOREIGN KEY (\`thumbnail_id\`) REFERENCES \`media_files\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`videos\` ADD CONSTRAINT \`FK_e07b9fb9c1d3c966b0dcd90f49f\` FOREIGN KEY (\`created_by\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`biography_sections\` ADD CONSTRAINT \`FK_8e7b901bf71422d6415254a2dfc\` FOREIGN KEY (\`image_id\`) REFERENCES \`media_files\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`biography_sections\` ADD CONSTRAINT \`FK_280ae02fbcb6983781d106c89d6\` FOREIGN KEY (\`created_by\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`biography_sections\` DROP FOREIGN KEY \`FK_280ae02fbcb6983781d106c89d6\``);
        await queryRunner.query(`ALTER TABLE \`biography_sections\` DROP FOREIGN KEY \`FK_8e7b901bf71422d6415254a2dfc\``);
        await queryRunner.query(`ALTER TABLE \`videos\` DROP FOREIGN KEY \`FK_e07b9fb9c1d3c966b0dcd90f49f\``);
        await queryRunner.query(`ALTER TABLE \`videos\` DROP FOREIGN KEY \`FK_da79b7924d4e372bb3012a58481\``);
        await queryRunner.query(`ALTER TABLE \`videos\` DROP FOREIGN KEY \`FK_9169ec60e4033dacf6cacec14c8\``);
        await queryRunner.query(`ALTER TABLE \`videos\` DROP FOREIGN KEY \`FK_f9fe0463a9fa4899f41ab736511\``);
        await queryRunner.query(`DROP INDEX \`IDX_c27be0c34fa8c5902b50737791\` ON \`biography_sections\``);
        await queryRunner.query(`DROP TABLE \`biography_sections\``);
        await queryRunner.query(`DROP INDEX \`IDX_1ec45b0011042d6fdfbb327f5c\` ON \`videos\``);
        await queryRunner.query(`DROP TABLE \`videos\``);
    }

}
