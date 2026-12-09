import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from './enums/user-role.enum';
import { Throttle } from '@nestjs/throttler';

@ApiTags('Users & Auth')
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post('signup')
    @Throttle({ default: { ttl: 60_000, limit: 5 } })
    @ApiOperation({ summary: 'إنشاء حساب مستخدم جديد' })
    signup(@Body() signUpDto: SignUpDto) {
        return this.usersService.signup(signUpDto);
    }

    @Post('signin')
    @Throttle({ default: { ttl: 60_000, limit: 5 } })
    @ApiOperation({ summary: 'تسجيل الدخول والحصول على Access Token' })
    signin(@Body() signInDto: SignInDto) {
        return this.usersService.signin(signInDto);
    }

    @Post('forgot-password')
    @Throttle({ default: { ttl: 60_000, limit: 3 } })
    @ApiOperation({ summary: 'طلب رابط إعادة تعيين كلمة المرور' })
    forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
        return this.usersService.forgotPassword(forgotPasswordDto);
    }

    @Post('reset-password')
    @Throttle({ default: { ttl: 60_000, limit: 5 } })
    @ApiOperation({ summary: 'إعادة تعيين كلمة المرور باستخدام الرمز' })
    resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
        return this.usersService.resetPassword(resetPasswordDto);
    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'عرض بيانات المستخدم الحالي المسجل دخوله' })
    @ApiResponse({ status: 200, description: 'تم جلب بيانات المستخدم.' })
    @ApiResponse({ status: 401, description: 'غير مصرح بالدخول.' })
    getProfile(@Req() req: { user: { sub: number } }) {
        return this.usersService.findOne(req.user.sub);
    }

    @Get()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'عرض قائمة جميع المستخدمين (للمدير فقط)' })
    @ApiResponse({ status: 403, description: 'ممنوع - يتطلب صلاحية ADMIN.' })
    findAll() {
        return this.usersService.findAll();
    }

    @Get(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'عرض بيانات مستخدم عبر المعرف (للمدير فقط)' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.usersService.findOne(id);
    }
}