import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity({ schema: 'public', name: 'project' })
@Index('idx_project_org', ['organizationId'])
@Index('idx_project_status', ['status'])
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'organization_id' })
  organizationId: string;

  @Column({ name: 'project_code', length: 50, unique: true, nullable: true })
  projectCode: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'enum', enum: ['regie', 'negoce'] })
  type: string;

  @Column({ type: 'enum', enum: ['draft', 'pending', 'active', 'completed', 'cancelled', 'on_hold'], default: 'draft' })
  status: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, nullable: true })
  budget: number;

  @Column({ length: 10, default: 'MAD' })
  currency: string;

  @Column({ name: 'start_date', type: 'date', nullable: true })
  startDate: string;

  @Column({ name: 'end_date', type: 'date', nullable: true })
  endDate: string;

  @Column({ name: 'estimated_hours', type: 'numeric', precision: 10, scale: 2, nullable: true })
  estimatedHours: number;

  @Column({ name: 'consumed_hours', type: 'numeric', precision: 10, scale: 2, default: 0 })
  consumedHours: number;

  @Column({ type: 'integer', default: 0 })
  progress: number;

  @Column({ length: 20, nullable: true })
  priority: string;

  @Column({ name: 'project_manager_id', type: 'uuid', nullable: true })
  projectManagerId: string;

  @Column({ length: 20, nullable: true })
  color: string;

  @Column({ type: 'jsonb', nullable: true })
  tags: any;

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
