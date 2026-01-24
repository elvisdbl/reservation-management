import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): { message: string; version: string } {
    return {
      message: 'Workspace Reservation API',
      version: '1.0.0',
    };
  }
}
