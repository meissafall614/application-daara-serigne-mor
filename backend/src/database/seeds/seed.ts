import 'reflect-metadata';
import * as argon2 from 'argon2';
import { DEFAULT_ROLE_PERMISSIONS } from '../../permissions/default-role-permissions.js';
import { Permission } from '../../permissions/entities/permission.entity.js';
import { PERMISSION_DESCRIPTIONS, PermissionCode } from '../../permissions/permission-code.enum.js';
import { Role } from '../../roles/entities/role.entity.js';
import { RoleName } from '../../roles/enums/role-name.enum.js';
import { User } from '../../users/entities/user.entity.js';
import dataSource from '../data-source.js';

const ROLES: Record<RoleName, string> = {
  [RoleName.MEMBER]: 'Membre inscrit du Dahira',
  [RoleName.EDITOR]: 'Éditeur : crée et modifie des contenus',
  [RoleName.ADMIN]: 'Administrateur : gestion complète',
};

async function run() {
  await dataSource.initialize();

  // 1. Rôles
  const roleRepo = dataSource.getRepository(Role);
  for (const [name, description] of Object.entries(ROLES)) {
    if (!(await roleRepo.findOneBy({ name: name as RoleName }))) {
      await roleRepo.save(roleRepo.create({ name: name as RoleName, description }));
      console.log(`+ rôle « ${name} » créé`);
    }
  }

  // 2. Permissions
  const permissionRepo = dataSource.getRepository(Permission);
  for (const code of Object.values(PermissionCode)) {
    if (!(await permissionRepo.findOneBy({ code }))) {
      await permissionRepo.save(
        permissionRepo.create({ code, description: PERMISSION_DESCRIPTIONS[code] }),
      );
      console.log(`+ permission « ${code} » créée`);
    }
  }
  const byCode = new Map((await permissionRepo.find()).map((p) => [p.code, p]));

  // 3. Permissions par rôle
  //    - administrateur : toujours synchronisé (il possède toutes les permissions)
  //    - autres rôles : valeurs par défaut uniquement si le rôle n'a encore aucune permission,
  //      pour ne jamais écraser les réglages faits depuis le back-office
  for (const role of await roleRepo.find({ relations: { permissions: true } })) {
    const defaults = DEFAULT_ROLE_PERMISSIONS[role.name].map((code) => byCode.get(code)!);
    if (role.name === RoleName.ADMIN || role.permissions.length === 0) {
      role.permissions = defaults;
      await roleRepo.save(role);
      console.log(`~ rôle « ${role.name} » : ${defaults.length} permission(s)`);
    }
  }

  // 4. Administrateur initial
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    const userRepo = dataSource.getRepository(User);
    const email = ADMIN_EMAIL.trim().toLowerCase();
    if (!(await userRepo.findOneBy({ email }))) {
      const role = await roleRepo.findOneByOrFail({ name: RoleName.ADMIN });
      await userRepo.save(
        userRepo.create({
          fullName: ADMIN_NAME ?? 'Administrateur',
          email,
          passwordHash: await argon2.hash(ADMIN_PASSWORD),
          role,
        }),
      );
      console.log(`+ administrateur « ${email} » créé`);
    }
  } else {
    console.log('ADMIN_EMAIL / ADMIN_PASSWORD absents : aucun administrateur créé');
  }

  await dataSource.destroy();
}

void run().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
