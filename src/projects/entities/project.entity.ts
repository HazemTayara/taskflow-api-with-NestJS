import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UserEntity } from '../../users/entities/user.entity';
import { TaskEntity } from '../../tasks/entities/task.entity';

@Entity('projects')
export class ProjectEntity {
    @ApiProperty({ example: 1 })
    @PrimaryGeneratedColumn()
    id: number;

    @ApiProperty({ example: 'Backend Refactoring' })
    @Column({ length: 120 })
    name: string;

    @ApiProperty({ example: 'إعادة هيكلة النظام وتحسين الأداء', nullable: true })
    @Column({ type: 'text', nullable: true })
    description: string | null;

    @ApiProperty({ example: 1 })
    @Column()
    ownerId: number;

    @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'ownerId' })
    owner: UserEntity;

    @OneToMany(() => TaskEntity, (task) => task.project)
    tasks: TaskEntity[];

    @ApiProperty()
    @CreateDateColumn()
    createdAt: Date;

    @ApiProperty()
    @UpdateDateColumn()
    updatedAt: Date;
}