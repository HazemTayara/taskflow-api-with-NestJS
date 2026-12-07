import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
  @ApiProperty({
    example: '4c0f329283b66b711200693c34d29d47fefa0741928e8460e5dea4f8ede299fa',
    description: 'رمز إعادة التعيين المرسل في الرابط',
  })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({
    example: 'NewStrongPass456!',
    minLength: 6,
    description: 'كلمة المرور الجديدة',
  })
  @IsString()
  @MinLength(6, { message: 'يجب أن تتكون كلمة المرور الجديدة من 6 أحرف على الأقل.' })
  @IsNotEmpty()
  newPassword: string;
}