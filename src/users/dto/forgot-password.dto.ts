import { IsEmail, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty({
    example: 'hazem@example.com',
    description: 'البريد الإلكتروني لإرسال رابط إعادة تعيين كلمة المرور',
  })
  @IsEmail({}, { message: 'يرجى إدخال بريد إلكتروني صحيح.' })
  @IsNotEmpty()
  email: string;
}