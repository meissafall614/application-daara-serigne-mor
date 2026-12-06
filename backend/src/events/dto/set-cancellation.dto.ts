import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class SetCancellationDto {
  @ApiProperty({
    description: 'true : annuler ; false : rétablir (le statut redevient celui des dates)',
  })
  @IsBoolean()
  cancelled: boolean;
}
