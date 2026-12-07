import {
    BadRequestException,
    Injectable,
    InternalServerErrorException,
    Logger,
    NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { compare, hash } from 'bcrypt';
import { sign, type SignOptions } from 'jsonwebtoken';
import { createHash, randomBytes } from 'crypto';
import { UserEntity } from './entities/user.entity';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class UsersService {
    private readonly logger = new Logger(UsersService.name);

    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>,
        private readonly configService: ConfigService,
    ) { }

    async signup(signUpDto: SignUpDto): Promise<Omit<UserEntity, 'password'>> {
        const existingUser = await this.findByEmail(signUpDto.email);
        if (existingUser) {
            throw new BadRequestException('هذا البريد الإلكتروني مستخدم مسبقاً.');
        }

        const hashedPassword = await hash(signUpDto.password, 10);
        const createdUser = this.userRepository.create({
            ...signUpDto,
            password: hashedPassword,
        });

        const savedUser = await this.userRepository.save(createdUser);
        const { password, resetPasswordToken, resetPasswordExpires, ...safeUser } = savedUser;
        return safeUser as Omit<UserEntity, 'password'>;
    }

    async signin(signInDto: SignInDto): Promise<{
        accessToken: string;
        user: Omit<UserEntity, 'password'>;
    }> {
        const user = await this.userRepository
            .createQueryBuilder('users')
            .addSelect('users.password')
            .where('users.email = :email', { email: signInDto.email })
            .getOne();

        if (!user) {
            throw new BadRequestException('بيانات الدخول غير صحيحة.');
        }

        const isPasswordValid = await compare(signInDto.password, user.password);
        if (!isPasswordValid) {
            throw new BadRequestException('بيانات الدخول غير صحيحة.');
        }

        const accessToken = this.generateAccessToken(user);
        const { password, resetPasswordToken, resetPasswordExpires, ...safeUser } = user;

        return {
            accessToken,
            user: safeUser as Omit<UserEntity, 'password'>,
        };
    }

    async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
        const genericResponse = {
            message: 'إذا كان الحساب موجوداً، فقد تم إرسال رابط إعادة تعيين كلمة المرور.',
        };

        const user = await this.findByEmail(dto.email);
        if (!user) {
            return genericResponse;
        }

        const rawToken = randomBytes(32).toString('hex');
        const hashedToken = createHash('sha256').update(rawToken).digest('hex');

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
        await this.userRepository.save(user);

        const frontendUrl =
            this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000';
        const resetUrl = `${frontendUrl}/reset-password?token=${rawToken}`;

        this.logger.log(`Password reset URL for ${user.email}: ${resetUrl}`);

        return genericResponse;
    }

    async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
        const hashedToken = createHash('sha256').update(dto.token).digest('hex');

        const user = await this.userRepository
            .createQueryBuilder('users')
            .addSelect(['users.resetPasswordToken', 'users.resetPasswordExpires'])
            .where('users.resetPasswordToken = :hashedToken', { hashedToken })
            .getOne();

        if (
            !user ||
            !user.resetPasswordExpires ||
            user.resetPasswordExpires.getTime() < Date.now()
        ) {
            throw new BadRequestException('رمز إعادة التعيين غير صالح أو منتهي الصلاحية.');
        }

        user.password = await hash(dto.newPassword, 10);
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        await this.userRepository.save(user);

        return { message: 'تم تحديث كلمة المرور بنجاح.' };
    }

    async findAll(): Promise<UserEntity[]> {
        return this.userRepository.find();
    }

    async findOne(id: number): Promise<UserEntity> {
        const user = await this.userRepository.findOneBy({ id });
        if (!user) {
            throw new NotFoundException('المستخدم غير موجود.');
        }
        return user;
    }

    async findByEmail(email: string): Promise<UserEntity | null> {
        return this.userRepository.findOneBy({ email });
    }

    private generateAccessToken(user: UserEntity): string {
        const secret = this.configService.get<string>('JWT_SECRET');
        const expiresIn = this.configService.get<string>('JWT_EXPIRES_IN') || '1d';

        if (!secret) {
            throw new InternalServerErrorException('مفتاح JWT_SECRET غير مضبوط.');
        }

        return sign(
            {
                sub: user.id,
                email: user.email,
                roles: user.roles,
            },
            secret,
            { expiresIn: expiresIn as SignOptions['expiresIn'] },
        );
    }
}