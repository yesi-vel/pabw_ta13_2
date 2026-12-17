import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'fs';
import { Repository } from 'typeorm';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { Report } from './entities/report.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report)
    private readonly reportRepository: Repository<Report>,
  ) {}

  async findAll() {
    return this.reportRepository.find({
      relations: { user: true },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const report = await this.reportRepository.findOne({
      where: { id },
      relations: { user: true },
    });
    if (!report) {
      throw new NotFoundException('Laporan tidak ditemukan');
    }
    return report;
  }

  async create(
    dto: CreateReportDto,
    userId: number,
    file?: Express.Multer.File,
  ) {
    const report = this.reportRepository.create({
      lokasi_sungai: dto.lokasi_sungai,
      waktu_laporan: dto.waktu_laporan || new Date().toISOString().slice(0, 19).replace('T', ' '),
      kategori_pencemaran: dto.kategori_pencemaran,
      status_penanganan: dto.status_penanganan || 'Perlu Penanganan',
      deskripsi: dto.deskripsi,
      user_id: userId,
      bukti_path: file ? file.path : null,
      bukti_name: file ? file.originalname : null,
    });
    return this.reportRepository.save(report);
  }

  async update(
    id: number,
    dto: UpdateReportDto,
    userId: number,
    role: string,
    file?: Express.Multer.File,
  ) {
    const report = await this.findOne(id);
    if (report.user_id !== userId && role !== 'admin' && role !== 'petugas') {
      throw new ForbiddenException('Anda tidak berhak mengubah laporan ini');
    }

    const shouldRemoveBukti = dto.remove_bukti === '1' || dto.remove_file === '1';

    if (file) {
      if (report.bukti_path && fs.existsSync(report.bukti_path)) {
        fs.unlinkSync(report.bukti_path);
      }
      report.bukti_path = file.path;
      report.bukti_name = file.originalname;
    } else if (shouldRemoveBukti) {
      if (report.bukti_path && fs.existsSync(report.bukti_path)) {
        fs.unlinkSync(report.bukti_path);
      }
      report.bukti_path = null;
      report.bukti_name = null;
    }

    if (dto.lokasi_sungai !== undefined) report.lokasi_sungai = dto.lokasi_sungai;
    if (dto.waktu_laporan !== undefined) report.waktu_laporan = dto.waktu_laporan;
    if (dto.kategori_pencemaran !== undefined) report.kategori_pencemaran = dto.kategori_pencemaran;
    if (dto.status_penanganan !== undefined) report.status_penanganan = dto.status_penanganan;
    if (dto.deskripsi !== undefined) report.deskripsi = dto.deskripsi;

    return this.reportRepository.save(report);
  }

  async remove(id: number, userId: number, role: string) {
    const report = await this.findOne(id);
    if (report.user_id !== userId && role !== 'admin' && role !== 'petugas') {
      throw new ForbiddenException('Anda tidak berhak menghapus laporan ini');
    }

    if (report.bukti_path && fs.existsSync(report.bukti_path)) {
      fs.unlinkSync(report.bukti_path);
    }

    await this.reportRepository.remove(report);
    return { message: 'Laporan berhasil dihapus' };
  }
}
