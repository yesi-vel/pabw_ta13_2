import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('reports')
export class Report {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  user_id: number;

  @Column({ name: 'lokasi_sungai', length: 200 })
  lokasi_sungai: string;

  @Column({ name: 'waktu_laporan', type: 'varchar', length: 60, nullable: true })
  waktu_laporan: string | null;

  @Column({ name: 'kategori_pencemaran', length: 120 })
  kategori_pencemaran: string;

  @Column({ name: 'status_penanganan', length: 80, default: 'Perlu Penanganan' })
  status_penanganan: string;

  @Column({ type: 'text' })
  deskripsi: string;

  @Column({ name: 'bukti_path', type: 'varchar', nullable: true })
  bukti_path: string | null;

  @Column({ name: 'bukti_name', type: 'varchar', nullable: true })
  bukti_name: string | null;

  @ManyToOne(() => User, (user: User) => user.reports, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  get bukti_url(): string | null {
    if (!this.bukti_path) {
      return null;
    }
    const baseUrl = process.env.APP_URL || 'http://localhost:3000';
    return `${baseUrl}/api/reports/${this.id}/bukti`;
  }
}
