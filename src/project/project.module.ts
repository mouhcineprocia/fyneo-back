import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from '../database/entities/project.entity';
import { ProjectCustomer } from '../database/entities/project-customer.entity';
import { ProjectSupplier } from '../database/entities/project-supplier.entity';
import { Customer } from '../database/entities/customer.entity';
import { Supplier } from '../database/entities/supplier.entity';
import { Devis } from '../database/entities/devis.entity';
import { DevisItem } from '../database/entities/devis-item.entity';
import { BonCommande } from '../database/entities/bon-commande.entity';
import { BonCommandeItem } from '../database/entities/bon-commande-item.entity';
import { Prestation } from '../database/entities/prestation.entity';
import { PrestationConsultant } from '../database/entities/prestation-consultant.entity';
import { Contact } from '../database/entities/contact.entity';
import { AuthModule } from '../auth/auth.module';
import { ProjectController } from './project.controller';
import { ProjectService } from './project.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Project, ProjectCustomer, ProjectSupplier, Customer, Supplier, Devis, DevisItem, BonCommande, BonCommandeItem, Prestation, PrestationConsultant, Contact]),
    AuthModule,
  ],
  controllers: [ProjectController],
  providers: [ProjectService],
})
export class ProjectModule {}
