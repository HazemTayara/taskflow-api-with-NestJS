import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SignUpDto {
  @ApiProperty({ example: 'Hazem', description: 'اسم المستخدم' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'hazem@example.com', description: 'البريد الإلكتروني' })
  @IsEmail({}, { message: 'يرجى إدخال بريد إلكتروني صحيح.' })
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    example: 'StrongPass123!',
    minLength: 6,
    description: 'كلمة المرور (6 أحرف على الأقل)',
  })
  @IsString()
  @MinLength(6, { message: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.' })
  @IsNotEmpty()
  password: string;
}