import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JwtPayload } from '../users/interfaces/jwt-payload.interface';

@ApiTags('Projects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('projects')
export class ProjectsController {
    constructor(private readonly projectsService: ProjectsService) { }

    @Post()
    @ApiOperation({ summary: 'إنشاء مشروع جديد للمستخدم الحالي' })
    @ApiResponse({ status: 201, description: 'تم إنشاء المشروع بنجاح.' })
    @ApiResponse({ status: 401, description: 'غير مصرح بالدخول.' })
    create(
        @Body() createProjectDto: CreateProjectDto,
        @Req() req: { user: JwtPayload },
    ) {
        return this.projectsService.create(createProjectDto, req.user);
    }

    @Get()
    @ApiOperation({ summary: 'عرض المشاريع المتاحة للمستخدم الحالي (أو جميعها للمدير)' })
    @ApiResponse({ status: 200, description: 'تم جلب قائمة المشاريع.' })
    findAll(@Req() req: { user: JwtPayload }) {
        return this.projectsService.findAllForUser(req.user);
    }

    @Get(':id')
    @ApiOperation({ summary: 'عرض تفاصيل مشروع مع التحقق من الملكية' })
    @ApiResponse({ status: 200, description: 'تم جلب بيانات المشروع.' })
    @ApiResponse({ status: 403, description: 'لا تملك صلاحية الوصول لهذا المشروع.' })
    @ApiResponse({ status: 404, description: 'المشروع غير موجود.' })
    findOne(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: { user: JwtPayload },
    ) {
        return this.projectsService.findOneWithAccess(id, req.user);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'تعديل بيانات مشروع يملكه المستخدم' })
    @ApiResponse({ status: 200, description: 'تم تحديث المشروع بنجاح.' })
    @ApiResponse({ status: 403, description: 'لا تملك صلاحية تعديل هذا المشروع.' })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateProjectDto: UpdateProjectDto,
        @Req() req: { user: JwtPayload },
    ) {
        return this.projectsService.update(id, updateProjectDto, req.user);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'حذف مشروع يملكه المستخدم' })
    @ApiResponse({ status: 200, description: 'تم حذف المشروع بنجاح.' })
    @ApiResponse({ status: 403, description: 'لا تملك صلاحية حذف هذا المشروع.' })
    remove(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: { user: JwtPayload },
    ) {
        return this.projectsService.remove(id, req.user);
    }
}