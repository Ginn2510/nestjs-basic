import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from './../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskStatus } from '@prisma/client';
import { CurrentUserPayload } from '../auth/decorators/current-user.decorator';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(user: CurrentUserPayload, dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status ?? TaskStatus.TODO,
        userId: user.id,
      },
      include: { user: { select: { id: true, email: true, role: true } } },
    });
  }

  async findAll(user: CurrentUserPayload) {
    const isAdmin = user.role === 'ADMIN';
    return this.prisma.task.findMany({
      where: isAdmin ? undefined : { userId: user.id },
      include: { user: { select: { id: true, email: true, role: true } } },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string, user: CurrentUserPayload) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: { user: { select: { id: true, email: true, role: true } } },
    });
    if (!task) throw new NotFoundException('Task not found');
    if (user.role !== 'ADMIN' && task.userId !== user.id) {
      throw new ForbiddenException('You can only access your own tasks');
    }
    return task;
  }

  async update(id: string, user: CurrentUserPayload, dto: UpdateTaskDto) {
    await this.findOne(id, user);
    return this.prisma.task.update({
      where: { id },
      data: dto,
      include: { user: { select: { id: true, email: true, role: true } } },
    });
  }

  async remove(id: string, user: CurrentUserPayload) {
    await this.findOne(id, user);
    return this.prisma.task.delete({ where: { id } });
  }
}
