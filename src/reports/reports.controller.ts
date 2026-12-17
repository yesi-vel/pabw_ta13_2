import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import * as fs from 'fs';
import { diskStorage } from 'multer';
import * as path from 'path';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { ReportsService } from './reports.service';

const buktiUploadOptions = {
  storage: diskStorage({
    destination: './storage/bukti',
    filename: (_req, file, cb) => {
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${uniqueSuffix}${path.extname(file.originalname).toLowerCase()}`);
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req: any, file: Express.Multer.File, cb: any) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowed.includes(file.mimetype)) {
      return cb(
        new BadRequestException('Format foto harus jpg, jpeg, atau png'),
        false,
      );
    }
    cb(null, true);
  },
};

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get()
  findAll() {
    return this.reportsService.findAll();
  }

  @Get(':id/bukti')
  async getBukti(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const report = await this.reportsService.findOne(id);
    if (!report.bukti_path || !fs.existsSync(report.bukti_path)) {
      return res.status(404).json({ message: 'Foto bukti tidak tersedia' });
    }
    return res.sendFile(path.resolve(report.bukti_path));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reportsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(FileInterceptor('bukti', buktiUploadOptions))
  create(
    @Body() dto: CreateReportDto,
    @Req() req: { user: { id: number } },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.reportsService.create(dto, req.user.id, file);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id')
  @UseInterceptors(FileInterceptor('bukti', buktiUploadOptions))
  updateViaPost(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReportDto,
    @Req() req: { user: { id: number; role: string } },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.reportsService.update(
      id,
      dto,
      req.user.id,
      req.user.role,
      file,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  @UseInterceptors(FileInterceptor('bukti', buktiUploadOptions))
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReportDto,
    @Req() req: { user: { id: number; role: string } },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.reportsService.update(
      id,
      dto,
      req.user.id,
      req.user.role,
      file,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number; role: string } },
  ) {
    return this.reportsService.remove(id, req.user.id, req.user.role);
  }
}
