import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator.js';
import { RequirePermissions } from '../permissions/decorators/require-permissions.decorator.js';
import { PermissionCode } from '../permissions/permission-code.enum.js';
import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { ListCategoriesQueryDto } from './dto/list-categories-query.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Catégories actives (public, filtre ?type=brochure|video)' })
  list(@Query() query: ListCategoriesQueryDto) {
    return this.categories.listPublic(query.type);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.CATEGORY_MANAGE)
  @Get('manage')
  @ApiOperation({ summary: 'Toutes les catégories, y compris inactives' })
  listAll(@Query() query: ListCategoriesQueryDto) {
    return this.categories.listAll(query.type);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.CATEGORY_MANAGE)
  @Post()
  create(@Body() dto: CreateCategoryDto) {
    return this.categories.create(dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.CATEGORY_MANAGE)
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCategoryDto) {
    return this.categories.update(id, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.CATEGORY_MANAGE)
  @HttpCode(204)
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.categories.remove(id);
  }
}
