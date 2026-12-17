import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateReportDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  lokasi_sungai?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  waktu_laporan?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  kategori_pencemaran?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  status_penanganan?: string;

  @IsOptional()
  @IsString()
  deskripsi?: string;

  @IsOptional()
  @IsString()
  _method?: string;

  @IsOptional()
  @IsString()
  remove_bukti?: string;

  @IsOptional()
  @IsString()
  remove_file?: string;
}
