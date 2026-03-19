import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles, GetUser } from 'src/decorators/decorators';
import { Role, HttpMessage, HttpStatus } from 'src/global/globalEnum';
import { ResponseData, ResponseType } from 'src/global/globalResponse';
import { AuthGuard } from '../auth/guard/auth.guard';
import { ProfileService } from './profile.service';
import { CreateProfileDto, UpdateProfileDto, ResponseProfileDto } from 'src/dtos/profile.dto';

@ApiBearerAuth()
@ApiTags('Profiles')
@Controller('profiles')
@UseGuards(AuthGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @Roles(Role.ADMIN)  
  async getAllProfiles(): Promise<ResponseType<ResponseProfileDto[]>> {
    const profiles = await this.profileService.getAll();
    return new ResponseData<ResponseProfileDto[]>(
      profiles,
      HttpStatus.SUCCESS,
      HttpMessage.SUCCESS,
    );
  }

  @Get(':id')
  async getProfileById(
    @Param('id') id: string,
    @GetUser('id') userId: number,
  ): Promise<ResponseType<ResponseProfileDto>> {
    const profile = await this.profileService.getById(id, userId);
    return new ResponseData<ResponseProfileDto>(
      profile,
      HttpStatus.SUCCESS,
      HttpMessage.SUCCESS,
    );
  }

  @Get('user/:userId')
  async getProfileByUserId(
    @Param('userId') targetUserId: string,
    @GetUser('id') currentUserId: number,
  ): Promise<ResponseType<ResponseProfileDto>> {
    const profile = await this.profileService.getByUserId(parseInt(targetUserId, 10), currentUserId);
    return new ResponseData<ResponseProfileDto>(
      profile,
      HttpStatus.SUCCESS,
      HttpMessage.SUCCESS,
    );
  }

  @Post()
  async createProfile(
    @Body() body: CreateProfileDto,
    @GetUser('id') userId: number,
  ): Promise<ResponseType<ResponseProfileDto>> {
    const profile = await this.profileService.createProfile(body, userId);
    return new ResponseData<ResponseProfileDto>(
      profile,
      HttpStatus.CREATED_SUCCESS,
      HttpMessage.SUCCESS,
    );
  }

  @Patch(':id')
  async updateProfile(
    @Param('id') id: string,
    @Body() body: UpdateProfileDto,
    @GetUser('id') userId: number,
  ): Promise<ResponseType<ResponseProfileDto>> {
    const profile = await this.profileService.updateProfile(id, body, userId);
    return new ResponseData<ResponseProfileDto>(
      profile,
      HttpStatus.SUCCESS,
      HttpMessage.SUCCESS,
    );
  }

  @Delete(':id')
  async deleteProfile(
    @Param('id') id: string,
    @GetUser('id') userId: number,
  ): Promise<ResponseType<ResponseProfileDto>> {
    const profile = await this.profileService.deleteProfile(id, userId);
    return new ResponseData<ResponseProfileDto>(
      profile,
      HttpStatus.SUCCESS,
      HttpMessage.SUCCESS,
    );
  }
}
