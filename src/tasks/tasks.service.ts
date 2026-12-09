import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskEntity } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ProjectsService } from '../projects/projects.service';
import { UsersService } from '../users/users.service';
import { JwtPayload } from '../users/interfaces/jwt-payload.interface';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(TaskEntity)
    private readonly taskRepository: Repository<TaskEntity>,
    private readonly projectsService: ProjectsService,
    private readonly usersService: UsersService,
  ) {}

  async create(
    createTaskDto: CreateTaskDto,
    currentUser: JwtPayload,
  ): Promise<TaskEntity> {
    await this.projectsService.findOneWithAccess(
      createTaskDto.projectId,
      currentUser,
    );

    if (createTaskDto.assigneeId !== undefined) {
      await this.usersService.findOne(createTaskDto.assigneeId);
    }

    const task = this.taskRepository.create({
      ...createTaskDto,
      dueDate: createTaskDto.dueDate ? new Date(createTaskDto.dueDate) : null,
      assigneeId: createTaskDto.assigneeId ?? null,
    });

    return this.taskRepository.save(task);
  }

  async findAllByProject(
    projectId: number,
    currentUser: JwtPayload,
  ): Promise<TaskEntity[]> {
    await this.projectsService.findOneWithAccess(projectId, currentUser);
    return this.taskRepository.find({
      where: { projectId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOneWithAccess(
    id: number,
    currentUser: JwtPayload,
  ): Promise<TaskEntity> {
    const task = await this.taskRepository.findOneBy({ id });
    if (!task) {
      throw new NotFoundException('المهمة غير موجودة.');
    }

    await this.projectsService.findOneWithAccess(task.projectId, currentUser);
    return task;
  }

  async update(
    id: number,
    updateTaskDto: UpdateTaskDto,
    currentUser: JwtPayload,
  ): Promise<TaskEntity> {
    const task = await this.findOneWithAccess(id, currentUser);

    if (updateTaskDto.assigneeId !== undefined && updateTaskDto.assigneeId !== null) {
      await this.usersService.findOne(updateTaskDto.assigneeId);
    }

    Object.assign(task, {
      ...updateTaskDto,
      dueDate:
        updateTaskDto.dueDate !== undefined
          ? updateTaskDto.dueDate
            ? new Date(updateTaskDto.dueDate)
            : null
          : task.dueDate,
    });

    return this.taskRepository.save(task);
  }

  async remove(id: number, currentUser: JwtPayload): Promise<{ message: string }> {
    const task = await this.findOneWithAccess(id, currentUser);
    await this.taskRepository.remove(task);
    return { message: 'تم حذف المهمة بنجاح.' };
  }
}