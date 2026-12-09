import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JwtPayload } from '../users/interfaces/jwt-payload.interface';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'إنشاء مهمة جديدة ضمن مشروع يملكه المستخدم' })
  @ApiResponse({ status: 201, description: 'تم إنشاء المهمة بنجاح.' })
  @ApiResponse({ status: 403, description: 'لا تملك صلاحية إضافة مهام لهذا المشروع.' })
  create(
    @Body() createTaskDto: CreateTaskDto,
    @Req() req: { user: JwtPayload },
  ) {
    return this.tasksService.create(createTaskDto, req.user);
  }

  @Get()
  @ApiOperation({ summary: 'جلب مهام مشروع معين عبر projectId' })
  @ApiQuery({ name: 'projectId', required: true, type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'تم جلب مهام المشروع.' })
  @ApiResponse({ status: 400, description: 'معرف المشروع projectId غير صالح.' })
  findAllByProject(
    @Query('projectId', ParseIntPipe) projectId: number,
    @Req() req: { user: JwtPayload },
  ) {
    return this.tasksService.findAllByProject(projectId, req.user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'عرض تفاصيل مهمة مع التحقق من ملكية مشروعها' })
  @ApiResponse({ status: 200, description: 'تم جلب بيانات المهمة.' })
  @ApiResponse({ status: 403, description: 'لا تملك صلاحية الوصول لهذه المهمة.' })
  @ApiResponse({ status: 404, description: 'المهمة غير موجودة.' })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: JwtPayload },
  ) {
    return this.tasksService.findOneWithAccess(id, req.user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'تحديث مهمة (الحالة، الأولوية، الوصف، أو المسند إليه)' })
  @ApiResponse({ status: 200, description: 'تم تحديث المهمة بنجاح.' })
  @ApiResponse({ status: 403, description: 'لا تملك صلاحية تعديل هذه المهمة.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTaskDto: UpdateTaskDto,
    @Req() req: { user: JwtPayload },
  ) {
    return this.tasksService.update(id, updateTaskDto, req.user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'حذف مهمة من المشروع' })
  @ApiResponse({ status: 200, description: 'تم حذف المهمة بنجاح.' })
  @ApiResponse({ status: 403, description: 'لا تملك صلاحية حذف هذه المهمة.' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: JwtPayload },
  ) {
    return this.tasksService.remove(id, req.user);
  }
}