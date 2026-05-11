import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity({ schema: 'public', name: 'bon_commande' })
@Index('idx_bc_project', ['projectId'])
@Index('idx_bc_org', ['organizationId'])
export class BonCommande {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'organization_id' })
  organizationId: string;

  @Column({ name: 'project_id' })
  projectId: string;

  @Column({ name: 'devis_id', type: 'uuid', nullable: true })
  devisId: string;

  @Column({ name: 'bon_commande_number', length: 100, unique: true })
  bonCommandeNumber: string;

  @Column({ type: 'enum', enum: ['vente', 'achat'] })
  type: string;

  @Column({ name: 'customer_id', type: 'uuid', nullable: true })
  customerId: string;

  @Column({ name: 'supplier_id', type: 'uuid', nullable: true })
  supplierId: string;

  @Column({ length: 255, nullable: true })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: 0 })
  amount: number;

  @Column({ name: 'paid_amount', type: 'numeric', precision: 14, scale: 2, default: 0 })
  paidAmount: number;

  @Column({ name: 'remaining_amount', type: 'numeric', precision: 14, scale: 2, nullable: true, insert: false, update: false })
  remainingAmount: number;

  @Column({ length: 10, default: 'MAD' })
  currency: string;

  @Column({ name: 'order_date', type: 'date' })
  orderDate: string;

  @Column({ name: 'validation_date', type: 'date', nullable: true })
  validationDate: string;

  @Column({ name: 'delivery_date', type: 'date', nullable: true })
  deliveryDate: string;

  @Column({
    type: 'enum',
    enum: ['draft', 'sent', 'validated', 'rejected', 'cancelled', 'completed'],
    default: 'draft',
  })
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
