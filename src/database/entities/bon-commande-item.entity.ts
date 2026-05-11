import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity({ schema: 'public', name: 'bon_commande_item' })
@Index('idx_bci_bc', ['bonCommandeId'])
export class BonCommandeItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'bon_commande_id' })
  bonCommandeId: string;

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
