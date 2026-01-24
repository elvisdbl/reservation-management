import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';

@ApiTags('reservations')
@Controller('reservations')
@UseGuards(ApiKeyGuard)
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new reservation' })
  create(@Body() createReservationDto: CreateReservationDto) {
    return this.reservationsService.create(createReservationDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all reservations with pagination and filters' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String, description: 'Filter by status: all, active, upcoming, completed, today' })
  findAll(
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    return this.reservationsService.findAll(page || 1, limit || 10, search, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a reservation by ID' })
  findOne(@Param('id') id: string) {
    return this.reservationsService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a reservation' })
  update(
    @Param('id') id: string,
    @Body() updateReservationDto: UpdateReservationDto,
  ) {
    return this.reservationsService.update(+id, updateReservationDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a reservation' })
  remove(@Param('id') id: string) {
    return this.reservationsService.remove(+id);
  }

  @Get('space/:spaceId/active')
  @ApiOperation({ summary: 'Get active reservations for a space' })
  getActiveReservationsForSpace(@Param('spaceId', ParseIntPipe) spaceId: number) {
    return this.reservationsService.getActiveReservationsForSpace(spaceId);
  }

  @Get('spaces/availability')
  @ApiOperation({ summary: 'Check availability for multiple spaces' })
  @ApiQuery({ name: 'spaceIds', required: true, type: String, description: 'Comma-separated space IDs' })
  checkSpacesAvailability(@Query('spaceIds') spaceIds: string) {
    const ids = spaceIds.split(',').map((id) => parseInt(id.trim(), 10)).filter((id) => !isNaN(id));
    return this.reservationsService.getActiveReservationsForSpaces(ids);
  }
}
