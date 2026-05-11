import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity({ schema: 'public', name: 'prestation' })
@Index('idx_prestation_project', ['projectId'])
@Index('idx_prestation_org', ['organizationId'])
export class Prestation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'organization_id' })
  organizationId: string;

  @Column({ name: 'project_id' })
  projectId: string;

  @Column({ name: 'prestation_code', length: 100, unique: true, nullable: true })
  prestationCode: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: ['service', 'autre'], default: 'service' })
  category: string;

  @Column({ type: 'enum', enum: ['client', 'supplier'] })
  type: string;

  @Column({ name: 'customer_id', type: 'uuid', nullable: true })
  customerId: string;

  @Column({ name: 'supplier_id', type: 'uuid', nullable: true })
  supplierId: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  amount: number;

  @Column({ length: 10, default: 'MAD' })
  currency: string;

  @Column({ name: 'start_date', type: 'date', nullable: true })
  startDate: string;

  @Column({ name: 'end_date', type: 'date', nullable: true })
  endDate: string;

  @Column({ name: 'estimated_days', type: 'numeric', precision: 10, scale: 2, nullable: true })
  estimatedDays: number;

  @Column({ name: 'consumed_days', type: 'numeric', precision: 10, scale: 2, default: 0 })
  consumedDays: number;

  @Column({ type: 'enum', enum: ['created', 'pending', 'validated', 'in_progress', 'completed', 'cancelled'], default: 'created' })
  status: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy: string;

  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
