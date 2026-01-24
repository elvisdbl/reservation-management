import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SpacesService } from './spaces.service';
import { SpacesController } from './spaces.controller';
import { Space } from '../../entities/space.entity';
import { Place } from '../../entities/place.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Space, Place])],
  controllers: [SpacesController],
  providers: [SpacesService],
  exports: [SpacesService],
})
export class SpacesModule {}
