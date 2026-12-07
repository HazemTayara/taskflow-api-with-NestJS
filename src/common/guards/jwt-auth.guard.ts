import {
  CanActivate,
  ExecutionContext,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { verify } from 'jsonwebtoken';
import { JwtPayload } from '../../users/interfaces/jwt-payload.interface';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('رمز الدخول (Bearer Token) مطلوب.');
    }

    const token = authHeader.slice(7).trim();
    const secret = this.configService.get<string>('JWT_SECRET');

    if (!secret) {
      throw new InternalServerErrorException('مفتاح JWT_SECRET غير مضبوط.');
    }

    try {
      const decoded = verify(token, secret) as unknown as JwtPayload;
      request.user = decoded;
      return true;
    } catch {
      throw new UnauthorizedException('رمز الدخول غير صالح أو منتهي الصلاحية.');
    }
  }
}