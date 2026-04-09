import { PrismaClient } from '@prisma/client';
import { UserRole, UserStatus } from '../../shared/constants';

const prisma = new PrismaClient();

export interface CreateUserParams {
  email: string;
  password: string;
  name: string;
  phone?: string;
  department?: string;
  role?: UserRole;
}

export interface UpdateUserParams {
  name?: string;
  phone?: string;
  department?: string;
  role?: UserRole;
  status?: UserStatus;
  lastLoginAt?: Date;
}

class UserRepository {
  /**
   * 根据 ID 查找用户
   */
  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        department: true,
        role: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  /**
   * 根据邮箱查找用户（包含密码，用于登录验证）
   */
  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  /**
   * 检查邮箱是否已存在
   */
  async existsByEmail(email: string): Promise<boolean> {
    const count = await prisma.user.count({
      where: { email },
    });
    return count > 0;
  }

  /**
   * 创建用户
   */
  async create(params: CreateUserParams) {
    return prisma.user.create({
      data: {
        email: params.email,
        password: params.password,
        name: params.name,
        phone: params.phone,
        department: params.department,
        role: params.role || UserRole.EMPLOYEE,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        department: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });
  }

  /**
   * 更新用户信息
   */
  async update(id: string, params: UpdateUserParams) {
    return prisma.user.update({
      where: { id },
      data: params,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        department: true,
        role: true,
        status: true,
        lastLoginAt: true,
        updatedAt: true,
      },
    });
  }

  /**
   * 更新最后登录时间
   */
  async updateLastLoginAt(id: string) {
    return prisma.user.update({
      where: { id },
      data: { lastLoginAt: new Date() },
    });
  }
}

export default new UserRepository();
