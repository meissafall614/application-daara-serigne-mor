import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { RegisterDto } from '../../auth/dto/register.dto.js';
import { RoleName } from '../../roles/enums/role-name.enum.js';

export class CreateStaffDto extends OmitType(RegisterDto, ['acceptTerms'] as const) {
  @ApiProperty({ enum: [RoleName.EDITOR, RoleName.ADMIN] })
  @IsIn([RoleName.EDITOR, RoleName.ADMIN])
  role: RoleName.EDITOR | RoleName.ADMIN;
}
