import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('User with this email already exists');
    }
    const hashed = await bcrypt.hash(dto.password, 10);
    const role = dto.role ? (dto.role as Role) : Role.USER;
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashed,
        role,
      },
    });
    const token = this.jwtService.sign({ sub: user.id, email: user.email, role: user.role });
    return { user: this.sanitizeUser(user), access_token: token };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const token = this.jwtService.sign({ sub: user.id, email: user.email, role: user.role });
    return { user: this.sanitizeUser(user), access_token: token };
  }

  async validateUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) return null;
    return this.sanitizeUser(user);
  }

  private sanitizeUser(user: { id: string; email: string; role: Role; createdAt: Date }) {
    return { id: user.id, email: user.email, role: user.role, createdAt: user.createdAt };
  }
}
