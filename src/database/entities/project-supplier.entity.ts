import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity({ schema: 'public', name: 'project_supplier' })
@Index('idx_ps_project', ['projectId'])
@Index('idx_ps_supplier', ['supplierId'])
@Index('idx_ps_org', ['organizationId'])
export class ProjectSupplier {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'organization_id' })
  organizationId: string;

  @Column({ name: 'project_id' })
  projectId: string;

  @Column({ name: 'supplier_id' })
  supplierId: string;

  @Column({ length: 100, nullable: true })
  role: string;

  @Column({ name: 'contract_reference', length: 100, nullable: true })
  contractReference: string;

  @Column({ name: 'start_date', type: 'date', nullable: true })
  startDate: string;

  @Column({ name: 'end_date', type: 'date', nullable: true })
  endDate: string;

  @Column({ name: 'estimated_cost', type: 'numeric', precision: 14, scale: 2, nullable: true })
  estimatedCost: number;

  @Column({ length: 10, default: 'MAD' })
  currency: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'enum', enum: ['active', 'inactive', 'archived', 'blocked'], default: 'active' })
  status: string;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy: string;

  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
