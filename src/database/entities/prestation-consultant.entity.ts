import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity({ schema: 'public', name: 'prestation_consultant' })
@Index('idx_pc2_prestation', ['prestationId'])
@Index('idx_pc2_contact', ['contactId'])
export class PrestationConsultant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'organization_id' })
  organizationId: string;

  @Column({ name: 'prestation_id' })
  prestationId: string;

  @Column({ name: 'contact_id' })
  contactId: string;

  @Column({ length: 100, nullable: true })
  role: string;

  @Column({ name: 'daily_rate', type: 'numeric', precision: 14, scale: 2, nullable: true })
  dailyRate: number;

  @Column({ name: 'estimated_days', type: 'numeric', precision: 10, scale: 2, nullable: true })
  estimatedDays: number;

  @Column({ name: 'consumed_days', type: 'numeric', precision: 10, scale: 2, default: 0 })
  consumedDays: number;

  @Column({ name: 'start_date', type: 'date', nullable: true })
  startDate: string;

  @Column({ name: 'end_date', type: 'date', nullable: true })
  endDate: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
