import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity({ schema: 'public', name: 'project_customer' })
@Index('idx_pc_project', ['projectId'])
@Index('idx_pc_customer', ['customerId'])
export class ProjectCustomer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'organization_id' })
  organizationId: string;

  @Column({ name: 'project_id' })
  projectId: string;

  @Column({ name: 'customer_id' })
  customerId: string;

  @Column({ length: 50, nullable: true })
  role: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
