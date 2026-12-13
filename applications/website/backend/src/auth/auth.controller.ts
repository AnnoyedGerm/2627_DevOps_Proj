import {
  Controller,
  Get,
  Header,
  NotFoundException,
  Req,
  StreamableFile,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('me')
  getCurrentUser(@Req() request: Request) {
    return this.authService.getCurrentUser(request.headers.cookie);
  }

  @Get('avatar')
  @Header('Cache-Control', 'private, no-store')
  async getAvatar(@Req() request: Request) {
    const avatar = await this.authService.getCurrentUserAvatar(
      request.headers.cookie,
    );

    if (!avatar) {
      throw new NotFoundException('Avatar not found');
    }

    return new StreamableFile(avatar, {
      type: 'image/jpeg',
    });
  }
}
