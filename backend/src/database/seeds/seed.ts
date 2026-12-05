import 'reflect-metadata';
import * as argon2 from 'argon2';
import dataSource from '../data-source.js';
import { Role } from '../../roles/entities/role.entity.js';
import { RoleName } from '../../roles/enums/role-name.enum.js';
import { User } from '../../users/entities/user.entity.js';

const ROLES: Record<RoleName, string> = {
  [RoleName.MEMBER]: 'Membre inscrit du Dahira',
  [RoleName.EDITOR]: 'Éditeur : crée et modifie des contenus',
  [RoleName.ADMIN]: 'Administrateur : gestion complète',
};

async function run() {
  await dataSource.initialize();

  const roleRepo = dataSource.getRepository(Role);
  for (const [name, description] of Object.entries(ROLES)) {
    const exists = await roleRepo.findOneBy({ name: name as RoleName });
    if (!exists) {
      await roleRepo.save(roleRepo.create({ name: name as RoleName, description }));
      console.log(`+ rôle « ${name} » créé`);
    }
  }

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
