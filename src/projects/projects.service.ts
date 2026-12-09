import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectEntity } from './entities/project.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { JwtPayload } from '../users/interfaces/jwt-payload.interface';
import { UserRole } from '../users/enums/user-role.enum';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(ProjectEntity)
    private readonly projectRepository: Repository<ProjectEntity>,
  ) {}

  async create(
    createProjectDto: CreateProjectDto,
    currentUser: JwtPayload,
  ): Promise<ProjectEntity> {
    const project = this.projectRepository.create({
      ...createProjectDto,
      ownerId: currentUser.sub,
    });
    return this.projectRepository.save(project);
  }

  async findAllForUser(currentUser: JwtPayload): Promise<ProjectEntity[]> {
    if (currentUser.roles?.includes(UserRole.ADMIN)) {
      return this.projectRepository.find({ order: { createdAt: 'DESC' } });
    }
    return this.projectRepository.find({
      where: { ownerId: currentUser.sub },
      order: { createdAt: 'DESC' },
    });
  }

  async findOneWithAccess(
    id: number,
    currentUser: JwtPayload,
  ): Promise<ProjectEntity> {
    const project = await this.projectRepository.findOneBy({ id });
    if (!project) {
      throw new NotFoundException('المشروع غير موجود.');
    }
    this.ensureCanManageProject(project, currentUser);
    return project;
  }

  async update(
    id: number,
    updateProjectDto: UpdateProjectDto,
    currentUser: JwtPayload,
  ): Promise<ProjectEntity> {
    const project = await this.findOneWithAccess(id, currentUser);
    Object.assign(project, updateProjectDto);
    return this.projectRepository.save(project);
  }

  async remove(id: number, currentUser: JwtPayload): Promise<{ message: string }> {
    const project = await this.findOneWithAccess(id, currentUser);
    await this.projectRepository.remove(project);
    return { message: 'تم حذف المشروع بنجاح.' };
  }

  ensureCanManageProject(project: ProjectEntity, currentUser: JwtPayload): void {
    const isAdmin = currentUser.roles?.includes(UserRole.ADMIN);
    const isOwner = project.ownerId === currentUser.sub;
    if (!isAdmin && !isOwner) {
      throw new ForbiddenException('لا تملك صلاحية الوصول أو التعديل على هذا المشروع.');
    }
  }
}