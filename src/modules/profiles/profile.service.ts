import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from 'db/prisma.service';
import { CreateProfileDto, UpdateProfileDto, ResponseProfileDto } from 'src/dtos/profile.dto';

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(): Promise<ResponseProfileDto[]> {
    return await this.prisma.profile.findMany();
  }

  async getById(id: string, userId: number): Promise<ResponseProfileDto> {
    const profile = await this.prisma.profile.findUnique({
      where: { id },
    });
    if (!profile) {
      throw new NotFoundException('Profile not found');
    }
    if (profile.user_id !== userId) {
      throw new ForbiddenException('You are not allowed to access this profile');
    }
    return profile;
  }

  async getByUserId(targetUserId: number, currentUserId: number): Promise<ResponseProfileDto> {
    if (targetUserId !== currentUserId) {
      throw new ForbiddenException('You are not allowed to access this profile');
    }
    const profile = await this.prisma.profile.findUnique({
      where: { user_id: targetUserId },
    });
    if (!profile) {
      throw new NotFoundException('Profile not found for this user');
    }
    return profile;
  }

  async createProfile(body: CreateProfileDto, userId: number): Promise<ResponseProfileDto> {
    if (body.user_id !== userId) {
      throw new ForbiddenException('You are not allowed to create a profile for another user');
    }
    
    const existingProfile = await this.prisma.profile.findUnique({
      where: { user_id: body.user_id }
    });
    if (existingProfile) {
      throw new ConflictException('Profile already exists for this user');
    }

    return await this.prisma.profile.create({
      data: {
        user_id: body.user_id,
        full_name: body.full_name,
        avatar: body.avatar,
        phone: body.phone,
      },
    });
  }

  async updateProfile(id: string, body: UpdateProfileDto, userId: number): Promise<ResponseProfileDto> {
    await this.getById(id, userId); // Check existence and ownership

    return await this.prisma.profile.update({
      where: { id },
      data: body,
    });
  }

  async deleteProfile(id: string, userId: number): Promise<ResponseProfileDto> {
    await this.getById(id, userId); // Check existence and ownership
    return await this.prisma.profile.delete({
      where: { id },
    });
  }
}
