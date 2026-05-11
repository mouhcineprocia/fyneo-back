import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity({ schema: 'public', name: 'devis_item' })
@Index('idx_devis_item_devis', ['devisId'])
export class DevisItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'devis_id' })
  devisId: string;

  @Column({ name: 'prestation_id', type: 'uuid', nullable: true })
  prestationId: string;

  @Column({ length: 255, nullable: true })
  label: string;

  @Column({ type: 'numeric', precision: 10, scale: 2, nullable: true })
  quantity: number;

  @Column({ name: 'unit_price', type: 'numeric', precision: 14, scale: 2, nullable: true })
  unitPrice: number;

  @Column({ name: 'total_price', type: 'numeric', precision: 14, scale: 2, nullable: true })
  totalPrice: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
