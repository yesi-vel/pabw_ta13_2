import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateReportDto {
  @IsString()
  @MaxLength(200)
  lokasi_sungai: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  waktu_laporan?: string;

  @IsString()
  @MaxLength(120)
  kategori_pencemaran: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  status_penanganan?: string;

  @IsString()
  deskripsi: string;
}
