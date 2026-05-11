import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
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
import {
  QueryProjectDto,
  CreateProjectDto,
  UpdateProjectDto,
  LinkCustomersDto,
  SearchCustomerQueryDto,
  CreateCustomerInlineDto,
  QueryProjectSupplierDto,
  LinkSupplierDto,
  UpdateProjectSupplierDto,
  CreateSupplierAndLinkDto,
  SearchSupplierQueryDto,
  QueryDevisDto,
  CreateDevisDto,
  UpdateDevisDto,
  QueryBonCommandeDto,
  CreateBonCommandeDto,
  UpdateBonCommandeDto,
  QueryPrestationDto,
  CreatePrestationDto,
  UpdatePrestationDto,
  SearchContactQueryDto,
} from './project.dto';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepo: Repository<Project>,
    @InjectRepository(ProjectCustomer)
    private readonly pcRepo: Repository<ProjectCustomer>,
    @InjectRepository(ProjectSupplier)
    private readonly psRepo: Repository<ProjectSupplier>,
    @InjectRepository(Customer)
    private readonly customerRepo: Repository<Customer>,
    @InjectRepository(Supplier)
    private readonly supplierRepo: Repository<Supplier>,
    @InjectRepository(Devis)
    private readonly devisRepo: Repository<Devis>,
    @InjectRepository(DevisItem)
    private readonly devisItemRepo: Repository<DevisItem>,
    @InjectRepository(BonCommande)
    private readonly bcRepo: Repository<BonCommande>,
    @InjectRepository(BonCommandeItem)
    private readonly bcItemRepo: Repository<BonCommandeItem>,
    @InjectRepository(Prestation)
    private readonly prestationRepo: Repository<Prestation>,
    @InjectRepository(PrestationConsultant)
    private readonly pconsultantRepo: Repository<PrestationConsultant>,
    @InjectRepository(Contact)
    private readonly contactRepo: Repository<Contact>,
  ) {}

  async findAll(organizationId: string, query: QueryProjectDto) {
    const { page = 0, limit = 10, search, status, type, priority } = query;

    const qb = this.projectRepo.createQueryBuilder('p')
      .where('p.organization_id = :organizationId', { organizationId });

    if (status)   qb.andWhere('p.status = :status', { status });
    if (type)     qb.andWhere('p.type = :type', { type });
    if (priority) qb.andWhere('p.priority = :priority', { priority });
    if (search) {
      const q = `%${search}%`;
      qb.andWhere('(p.name ILIKE :q OR p.project_code ILIKE :q OR p.description ILIKE :q)', { q });
    }

    const [data, total] = await qb
      .orderBy('p.created_at', 'DESC')
      .skip(page * limit)
      .take(limit)
      .getManyAndCount();

    if (data.length === 0) return { data: [], total, page, limit, totalPages: 0 };

    // Batch-fetch customers for all projects in one query
    const projectIds = data.map(p => p.id);
    const links = await this.pcRepo.find({ where: { projectId: In(projectIds) } });
    const customerIds = [...new Set(links.map(l => l.customerId))];
    const customers = customerIds.length
      ? await this.customerRepo.find({ where: { id: In(customerIds) } })
      : [];

    const customerMap = new Map(customers.map(c => [c.id, c]));
    const linksMap = new Map<string, Customer[]>();
    for (const link of links) {
      if (!linksMap.has(link.projectId)) linksMap.set(link.projectId, []);
      const c = customerMap.get(link.customerId);
      if (c) linksMap.get(link.projectId)!.push(c);
    }

    const enriched = data.map(p => ({ ...p, customers: linksMap.get(p.id) ?? [] }));
    return { data: enriched, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string, organizationId: string) {
    const project = await this.projectRepo.findOne({ where: { id, organizationId } });
    if (!project) throw new NotFoundException('Project not found');

    const links = await this.pcRepo.find({ where: { projectId: id } });
    const customerIds = links.map(l => l.customerId);
    const customers = customerIds.length
      ? await this.customerRepo.find({ where: { id: In(customerIds) } })
      : [];

    return { ...project, customers };
  }

  async create(organizationId: string, dto: CreateProjectDto, userId: string, createdByAgent = false) {
    const { customerIds, ...projectData } = dto;

    const project = this.projectRepo.create({
      ...projectData,
      organizationId,
      createdBy: createdByAgent ? 'agent' : userId,
      updatedBy: userId,
    });
    const saved = await this.projectRepo.save(project);

    if (customerIds?.length) {
      await this.linkCustomers(saved.id, organizationId, { customerIds }, userId);
    }

    return this.findOne(saved.id, organizationId);
  }

  async update(id: string, organizationId: string, dto: UpdateProjectDto, userId: string) {
    const project = await this.projectRepo.findOne({ where: { id, organizationId } });
    if (!project) throw new NotFoundException('Project not found');
    Object.assign(project, dto, { updatedBy: userId });
    await this.projectRepo.save(project);
    return this.findOne(id, organizationId);
  }

  async remove(id: string, organizationId: string) {
    const project = await this.projectRepo.findOne({ where: { id, organizationId } });
    if (!project) throw new NotFoundException('Project not found');
    await this.projectRepo.remove(project);
    return { id };
  }

  async linkCustomers(projectId: string, organizationId: string, dto: LinkCustomersDto, _userId: string) {
    const project = await this.projectRepo.findOne({ where: { id: projectId, organizationId } });
    if (!project) throw new NotFoundException('Project not found');

    const existing = await this.pcRepo.find({ where: { projectId } });
    const existingIds = new Set(existing.map(e => e.customerId));

    const toAdd = dto.customerIds.filter(id => !existingIds.has(id));
    if (toAdd.length) {
      const records = toAdd.map(customerId =>
        this.pcRepo.create({ projectId, customerId, organizationId, role: dto.role }),
      );
      await this.pcRepo.save(records);
    }

    return this.findOne(projectId, organizationId);
  }

  async unlinkCustomer(projectId: string, customerId: string, organizationId: string) {
    const link = await this.pcRepo.findOne({ where: { projectId, customerId, organizationId } });
    if (!link) throw new NotFoundException('Link not found');
    await this.pcRepo.remove(link);
    return { projectId, customerId };
  }

  async searchCustomers(organizationId: string, query: SearchCustomerQueryDto) {
    const { search, limit = 20 } = query;
    const qb = this.customerRepo.createQueryBuilder('c')
      .where('c.organization_id = :organizationId', { organizationId })
      .andWhere('c.status = :status', { status: 'active' });

    if (search) {
      const q = `%${search}%`;
      qb.andWhere(
        '(c.company_name ILIKE :q OR c.first_name ILIKE :q OR c.last_name ILIKE :q OR c.email ILIKE :q)',
        { q },
      );
    }

    return qb.orderBy('c.company_name', 'ASC').take(limit).getMany();
  }

  async createCustomer(organizationId: string, dto: CreateCustomerInlineDto, userId: string) {
    const customer = this.customerRepo.create({ ...dto, organizationId, createdBy: userId });
    return this.customerRepo.save(customer);
  }

  // ─── Project Suppliers ──────────────────────────────────────────────────────

  async findAllProjectSuppliers(projectId: string, organizationId: string, query: QueryProjectSupplierDto) {
    const { page = 0, limit = 10, search, status, category } = query;

    const project = await this.projectRepo.findOne({ where: { id: projectId, organizationId } });
    if (!project) throw new NotFoundException('Project not found');

    const qb = this.psRepo.createQueryBuilder('ps')
      .where('ps.project_id = :projectId', { projectId })
      .andWhere('ps.organization_id = :organizationId', { organizationId });

    if (status) qb.andWhere('ps.status = :status', { status });

    const [links, total] = await qb
      .orderBy('ps.created_at', 'DESC')
      .skip(page * limit)
      .take(limit)
      .getManyAndCount();

    if (links.length === 0) return { data: [], total, page, limit, totalPages: 0 };

    const supplierIds = links.map(l => l.supplierId);
    let suppliers = await this.supplierRepo.find({ where: { id: In(supplierIds) } });

    if (search) {
      const q = search.toLowerCase();
      suppliers = suppliers.filter(s =>
        (s.companyName || '').toLowerCase().includes(q) ||
        (s.firstName || '').toLowerCase().includes(q) ||
        (s.lastName || '').toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q) ||
        (s.category || '').toLowerCase().includes(q),
      );
    }
    if (category) suppliers = suppliers.filter(s => s.category === category);

    const supplierMap = new Map(suppliers.map(s => [s.id, s]));
    const data = links
      .filter(l => supplierMap.has(l.supplierId))
      .map(l => ({ ...l, supplier: supplierMap.get(l.supplierId)! }));

    return { data, total: data.length, page, limit, totalPages: Math.ceil(data.length / limit) };
  }

  async linkSupplier(projectId: string, organizationId: string, dto: LinkSupplierDto, userId: string) {
    const project = await this.projectRepo.findOne({ where: { id: projectId, organizationId } });
    if (!project) throw new NotFoundException('Project not found');

    const existing = await this.psRepo.findOne({ where: { projectId, supplierId: dto.supplierId } });
    if (existing) return this.enrichProjectSupplier(existing);

    const link = this.psRepo.create({
      projectId, supplierId: dto.supplierId, organizationId,
      role: dto.role, contractReference: dto.contractReference,
      startDate: dto.startDate, endDate: dto.endDate,
      estimatedCost: dto.estimatedCost, currency: dto.currency || 'MAD',
      notes: dto.notes, createdBy: userId,
    });
    const saved = await this.psRepo.save(link);
    return this.enrichProjectSupplier(saved);
  }

  async createAndLinkSupplier(projectId: string, organizationId: string, dto: CreateSupplierAndLinkDto, userId: string) {
    const project = await this.projectRepo.findOne({ where: { id: projectId, organizationId } });
    if (!project) throw new NotFoundException('Project not found');

    const supplier = await this.supplierRepo.save(
      this.supplierRepo.create({
        companyName: dto.companyName, type: dto.type || 'company',
        ice: dto.ice, rc: dto.rc, taxId: dto.taxId,
        firstName: dto.firstName, lastName: dto.lastName,
        email: dto.email, phone: dto.phone, mobile: dto.mobile,
        website: dto.website, address: dto.address, city: dto.city,
        country: dto.country, category: dto.category,
        notes: dto.notes, currency: dto.currency,
        supplierCode: dto.supplierCode,
        organizationId, createdBy: userId,
      }),
    );

    const link = this.psRepo.create({
      projectId, supplierId: supplier.id, organizationId,
      role: dto.role, contractReference: dto.contractReference,
      startDate: dto.startDate, endDate: dto.endDate,
      estimatedCost: dto.estimatedCost, currency: dto.linkCurrency || 'MAD',
      notes: dto.linkNotes, createdBy: userId,
    });
    const saved = await this.psRepo.save(link);
    return this.enrichProjectSupplier(saved);
  }

  async updateProjectSupplier(psId: string, projectId: string, organizationId: string, dto: UpdateProjectSupplierDto, userId: string) {
    const link = await this.psRepo.findOne({ where: { id: psId, projectId, organizationId } });
    if (!link) throw new NotFoundException('Project supplier link not found');
    Object.assign(link, dto, { updatedBy: userId });
    const saved = await this.psRepo.save(link);
    return this.enrichProjectSupplier(saved);
  }

  async removeProjectSupplier(psId: string, projectId: string, organizationId: string) {
    const link = await this.psRepo.findOne({ where: { id: psId, projectId, organizationId } });
    if (!link) throw new NotFoundException('Project supplier link not found');
    await this.psRepo.remove(link);
    return { id: psId };
  }

  async searchSuppliers(organizationId: string, query: SearchSupplierQueryDto) {
    const { search, limit = 20 } = query;
    const qb = this.supplierRepo.createQueryBuilder('s')
      .where('s.organization_id = :organizationId', { organizationId });

    if (search) {
      const q = `%${search}%`;
      qb.andWhere(
        '(s.company_name ILIKE :q OR s.first_name ILIKE :q OR s.last_name ILIKE :q OR s.email ILIKE :q OR s.category ILIKE :q)',
        { q },
      );
    }
    return qb.orderBy('s.company_name', 'ASC').take(limit).getMany();
  }

  private async enrichProjectSupplier(link: ProjectSupplier) {
    const supplier = await this.supplierRepo.findOne({ where: { id: link.supplierId } });
    return { ...link, supplier };
  }

  // ─── Devis ────────────────────────────────────────────────────────────────────

  async findAllDevis(projectId: string, organizationId: string, query: QueryDevisDto) {
    const { page = 0, limit = 10, search, type, status } = query;

    const project = await this.projectRepo.findOne({ where: { id: projectId, organizationId } });
    if (!project) throw new NotFoundException('Project not found');

    const qb = this.devisRepo.createQueryBuilder('d')
      .where('d.project_id = :projectId', { projectId })
      .andWhere('d.organization_id = :organizationId', { organizationId });

    if (type)   qb.andWhere('d.type = :type', { type });
    if (status) qb.andWhere('d.status = :status', { status });
    if (search) {
      const q = `%${search}%`;
      qb.andWhere('(d.devis_number ILIKE :q OR d.title ILIKE :q)', { q });
    }

    const [data, total] = await qb
      .orderBy('d.created_at', 'DESC')
      .skip(page * limit)
      .take(limit)
      .getManyAndCount();

    const enriched = await this.enrichDevisList(data);
    return { data: enriched, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOneDevis(id: string, projectId: string, organizationId: string) {
    const devis = await this.devisRepo.findOne({ where: { id, projectId, organizationId } });
    if (!devis) throw new NotFoundException('Devis not found');
    const items = await this.devisItemRepo.find({ where: { devisId: id } });
    const enriched = await this.enrichDevisSingle(devis);
    return { ...enriched, items };
  }

  async createDevis(projectId: string, organizationId: string, dto: CreateDevisDto, userId: string) {
    const project = await this.projectRepo.findOne({ where: { id: projectId, organizationId } });
    if (!project) throw new NotFoundException('Project not found');

    const devisNumber = dto.devisNumber || `DEV-${Date.now().toString(36).toUpperCase()}`;

    let amount = dto.amount ?? 0;
    if (dto.items?.length) {
      amount = dto.items.reduce((sum, item) => {
        const tp = item.totalPrice ?? (item.quantity ?? 0) * (item.unitPrice ?? 0);
        return sum + tp;
      }, 0);
    }

    const devis = this.devisRepo.create({
      projectId, organizationId, devisNumber,
      type: dto.type,
      customerId: dto.customerId,
      supplierId: dto.supplierId,
      title: dto.title,
      description: dto.description,
      amount,
      paidAmount: dto.paidAmount ?? 0,
      currency: dto.currency ?? 'MAD',
      devisDate: dto.devisDate,
      validationDate: dto.validationDate,
      expirationDate: dto.expirationDate,
      status: dto.status ?? 'draft',
      notes: dto.notes,
      createdBy: userId,
      updatedBy: userId,
    });
    const saved = await this.devisRepo.save(devis);

    if (dto.items?.length) {
      const itemEntities = dto.items.map(item =>
        this.devisItemRepo.create({
          devisId: saved.id,
          prestationId: item.prestationId,
          label: item.label,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice ?? (item.quantity ?? 0) * (item.unitPrice ?? 0),
        }),
      );
      await this.devisItemRepo.save(itemEntities);
    }

    return this.findOneDevis(saved.id, projectId, organizationId);
  }

  async updateDevis(id: string, projectId: string, organizationId: string, dto: UpdateDevisDto, userId: string) {
    const devis = await this.devisRepo.findOne({ where: { id, projectId, organizationId } });
    if (!devis) throw new NotFoundException('Devis not found');

    let amount = dto.amount;
    if (dto.items?.length) {
      amount = dto.items.reduce((sum, item) => {
        const tp = item.totalPrice ?? (item.quantity ?? 0) * (item.unitPrice ?? 0);
        return sum + tp;
      }, 0);
    }

    const { items, ...devisFields } = dto;
    Object.assign(devis, devisFields, amount !== undefined ? { amount } : {}, { updatedBy: userId });
    await this.devisRepo.save(devis);

    if (items !== undefined) {
      await this.devisItemRepo.delete({ devisId: id });
      if (items.length) {
        const itemEntities = items.map(item =>
          this.devisItemRepo.create({
            devisId: id,
            prestationId: item.prestationId,
            label: item.label,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice ?? (item.quantity ?? 0) * (item.unitPrice ?? 0),
          }),
        );
        await this.devisItemRepo.save(itemEntities);
      }
    }

    return this.findOneDevis(id, projectId, organizationId);
  }

  async deleteDevis(id: string, projectId: string, organizationId: string) {
    const devis = await this.devisRepo.findOne({ where: { id, projectId, organizationId } });
    if (!devis) throw new NotFoundException('Devis not found');
    await this.devisRepo.remove(devis);
    return { id };
  }

  private async enrichDevisSingle(devis: Devis) {
    const [customer, supplier] = await Promise.all([
      devis.customerId ? this.customerRepo.findOne({ where: { id: devis.customerId } }) : null,
      devis.supplierId ? this.supplierRepo.findOne({ where: { id: devis.supplierId } }) : null,
    ]);
    return { ...devis, customer, supplier };
  }

  // ─── Bon de Commande ────────────────────────────────────────────────────────

  async findAllBonCommandes(projectId: string, organizationId: string, query: QueryBonCommandeDto) {
    const { page = 0, limit = 10, search, type, status } = query;

    const project = await this.projectRepo.findOne({ where: { id: projectId, organizationId } });
    if (!project) throw new NotFoundException('Project not found');

    const qb = this.bcRepo.createQueryBuilder('bc')
      .where('bc.project_id = :projectId', { projectId })
      .andWhere('bc.organization_id = :organizationId', { organizationId });

    if (type)   qb.andWhere('bc.type = :type', { type });
    if (status) qb.andWhere('bc.status = :status', { status });
    if (search) {
      const q = `%${search}%`;
      qb.andWhere('(bc.bon_commande_number ILIKE :q OR bc.title ILIKE :q)', { q });
    }

    const [data, total] = await qb
      .orderBy('bc.created_at', 'DESC')
      .skip(page * limit)
      .take(limit)
      .getManyAndCount();

    const enriched = await this.enrichBCList(data);
    return { data: enriched, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOneBonCommande(id: string, projectId: string, organizationId: string) {
    const bc = await this.bcRepo.findOne({ where: { id, projectId, organizationId } });
    if (!bc) throw new NotFoundException('Bon de commande not found');
    const items = await this.bcItemRepo.find({ where: { bonCommandeId: id } });
    const enriched = await this.enrichBCSingle(bc);
    return { ...enriched, items };
  }

  async createBonCommande(projectId: string, organizationId: string, dto: CreateBonCommandeDto, userId: string) {
    const project = await this.projectRepo.findOne({ where: { id: projectId, organizationId } });
    if (!project) throw new NotFoundException('Project not found');

    const bcNumber = dto.bonCommandeNumber || `BC-${Date.now().toString(36).toUpperCase()}`;

    let amount = dto.amount ?? 0;
    if (dto.items?.length) {
      amount = dto.items.reduce((sum, item) => {
        return sum + (item.totalPrice ?? (item.quantity ?? 0) * (item.unitPrice ?? 0));
      }, 0);
    }

    const bc = this.bcRepo.create({
      projectId, organizationId,
      bonCommandeNumber: bcNumber,
      devisId: dto.devisId,
      type: dto.type,
      customerId: dto.customerId,
      supplierId: dto.supplierId,
      title: dto.title,
      description: dto.description,
      amount,
      paidAmount: dto.paidAmount ?? 0,
      currency: dto.currency ?? 'MAD',
      orderDate: dto.orderDate,
      validationDate: dto.validationDate,
      deliveryDate: dto.deliveryDate,
      status: dto.status ?? 'draft',
      notes: dto.notes,
      createdBy: userId,
      updatedBy: userId,
    });
    const saved = await this.bcRepo.save(bc);

    if (dto.items?.length) {
      const itemEntities = dto.items.map(item =>
        this.bcItemRepo.create({
          bonCommandeId: saved.id,
          prestationId: item.prestationId,
          label: item.label,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice ?? (item.quantity ?? 0) * (item.unitPrice ?? 0),
        }),
      );
      await this.bcItemRepo.save(itemEntities);
    }

    return this.findOneBonCommande(saved.id, projectId, organizationId);
  }

  async updateBonCommande(id: string, projectId: string, organizationId: string, dto: UpdateBonCommandeDto, userId: string) {
    const bc = await this.bcRepo.findOne({ where: { id, projectId, organizationId } });
    if (!bc) throw new NotFoundException('Bon de commande not found');

    let amount = dto.amount;
    if (dto.items?.length) {
      amount = dto.items.reduce((sum, item) => {
        return sum + (item.totalPrice ?? (item.quantity ?? 0) * (item.unitPrice ?? 0));
      }, 0);
    }

    const { items, ...bcFields } = dto;
    Object.assign(bc, bcFields, amount !== undefined ? { amount } : {}, { updatedBy: userId });
    await this.bcRepo.save(bc);

    if (items !== undefined) {
      await this.bcItemRepo.delete({ bonCommandeId: id });
      if (items.length) {
        const itemEntities = items.map(item =>
          this.bcItemRepo.create({
            bonCommandeId: id,
            prestationId: item.prestationId,
            label: item.label,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice ?? (item.quantity ?? 0) * (item.unitPrice ?? 0),
          }),
        );
        await this.bcItemRepo.save(itemEntities);
      }
    }

    return this.findOneBonCommande(id, projectId, organizationId);
  }

  async deleteBonCommande(id: string, projectId: string, organizationId: string) {
    const bc = await this.bcRepo.findOne({ where: { id, projectId, organizationId } });
    if (!bc) throw new NotFoundException('Bon de commande not found');
    await this.bcRepo.remove(bc);
    return { id };
  }

  private async enrichBCSingle(bc: BonCommande) {
    const [customer, supplier] = await Promise.all([
      bc.customerId ? this.customerRepo.findOne({ where: { id: bc.customerId } }) : null,
      bc.supplierId ? this.supplierRepo.findOne({ where: { id: bc.supplierId } }) : null,
    ]);
    return { ...bc, customer, supplier };
  }

  private async enrichBCList(bcList: BonCommande[]) {
    if (!bcList.length) return [];
    const customerIds = [...new Set(bcList.filter(d => d.customerId).map(d => d.customerId))];
    const supplierIds = [...new Set(bcList.filter(d => d.supplierId).map(d => d.supplierId))];
    const [customers, suppliers] = await Promise.all([
      customerIds.length ? this.customerRepo.find({ where: { id: In(customerIds) } }) : [],
      supplierIds.length ? this.supplierRepo.find({ where: { id: In(supplierIds) } }) : [],
    ]);
    const cMap = new Map(customers.map(c => [c.id, c] as [string, Customer]));
    const sMap = new Map(suppliers.map(s => [s.id, s] as [string, Supplier]));
    return bcList.map(bc => ({
      ...bc,
      customer: bc.customerId ? cMap.get(bc.customerId) ?? null : null,
      supplier: bc.supplierId ? sMap.get(bc.supplierId) ?? null : null,
    }));
  }

  private async enrichDevisList(devisList: Devis[]) {
    if (!devisList.length) return [];
    const customerIds = [...new Set(devisList.filter(d => d.customerId).map(d => d.customerId))];
    const supplierIds = [...new Set(devisList.filter(d => d.supplierId).map(d => d.supplierId))];
    const [customers, suppliers] = await Promise.all([
      customerIds.length ? this.customerRepo.find({ where: { id: In(customerIds) } }) : [],
      supplierIds.length ? this.supplierRepo.find({ where: { id: In(supplierIds) } }) : [],
    ]);
    const cMap = new Map(customers.map(c => [c.id, c] as [string, Customer]));
    const sMap = new Map(suppliers.map(s => [s.id, s] as [string, Supplier]));
    return devisList.map(d => ({
      ...d,
      customer: d.customerId ? cMap.get(d.customerId) ?? null : null,
      supplier: d.supplierId ? sMap.get(d.supplierId) ?? null : null,
    }));
  }

  // ─── Prestation ───────────────────────────────────────────────────────────────

  async findAllPrestations(projectId: string, organizationId: string, query: QueryPrestationDto) {
    const { page = 0, limit = 10, search, type, status, category } = query;

    const project = await this.projectRepo.findOne({ where: { id: projectId, organizationId } });
    if (!project) throw new NotFoundException('Project not found');

    const qb = this.prestationRepo.createQueryBuilder('p')
      .where('p.project_id = :projectId', { projectId })
      .andWhere('p.organization_id = :organizationId', { organizationId });

    if (type)     qb.andWhere('p.type = :type', { type });
    if (status)   qb.andWhere('p.status = :status', { status });
    if (category) qb.andWhere('p.category = :category', { category });
    if (search) {
      const q = `%${search}%`;
      qb.andWhere('(p.name ILIKE :q OR p.prestation_code ILIKE :q OR p.description ILIKE :q)', { q });
    }

    const [data, total] = await qb
      .orderBy('p.created_at', 'DESC')
      .skip(page * limit)
      .take(limit)
      .getManyAndCount();

    const enriched = await this.enrichPrestationList(data);
    return { data: enriched, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOnePrestation(id: string, projectId: string, organizationId: string) {
    const p = await this.prestationRepo.findOne({ where: { id, projectId, organizationId } });
    if (!p) throw new NotFoundException('Prestation not found');
    const consultants = await this.pconsultantRepo.find({ where: { prestationId: id } });
    const enriched = await this.enrichPrestationSingle(p);
    const enrichedConsultants = await this.enrichConsultants(consultants);
    return { ...enriched, consultants: enrichedConsultants };
  }

  async createPrestation(projectId: string, organizationId: string, dto: CreatePrestationDto, userId: string) {
    const project = await this.projectRepo.findOne({ where: { id: projectId, organizationId } });
    if (!project) throw new NotFoundException('Project not found');

    const prestationCode = dto.prestationCode || `PREST-${Date.now().toString(36).toUpperCase()}`;

    const prestation = this.prestationRepo.create({
      projectId, organizationId, prestationCode,
      name: dto.name,
      description: dto.description,
      category: dto.category ?? 'service',
      type: dto.type,
      customerId: dto.customerId,
      supplierId: dto.supplierId,
      amount: dto.amount ?? 0,
      currency: dto.currency ?? 'MAD',
      startDate: dto.startDate,
      endDate: dto.endDate,
      estimatedDays: dto.estimatedDays,
      status: dto.status ?? 'created',
      notes: dto.notes,
      createdBy: userId,
      updatedBy: userId,
    });
    const saved = await this.prestationRepo.save(prestation);

    if (dto.consultants?.length) {
      const entries = dto.consultants.map(c =>
        this.pconsultantRepo.create({
          prestationId: saved.id,
          organizationId,
          contactId: c.contactId,
          role: c.role,
          dailyRate: c.dailyRate,
          estimatedDays: c.estimatedDays,
          startDate: c.startDate,
          endDate: c.endDate,
          notes: c.notes,
        }),
      );
      await this.pconsultantRepo.save(entries);
    }

    return this.findOnePrestation(saved.id, projectId, organizationId);
  }

  async updatePrestation(id: string, projectId: string, organizationId: string, dto: UpdatePrestationDto, userId: string) {
    const prestation = await this.prestationRepo.findOne({ where: { id, projectId, organizationId } });
    if (!prestation) throw new NotFoundException('Prestation not found');

    const { consultants, ...fields } = dto;
    Object.assign(prestation, fields, { updatedBy: userId });
    await this.prestationRepo.save(prestation);

    if (consultants !== undefined) {
      await this.pconsultantRepo.delete({ prestationId: id });
      if (consultants.length) {
        const entries = consultants.map(c =>
          this.pconsultantRepo.create({
            prestationId: id,
            organizationId,
            contactId: c.contactId,
            role: c.role,
            dailyRate: c.dailyRate,
            estimatedDays: c.estimatedDays,
            startDate: c.startDate,
            endDate: c.endDate,
            notes: c.notes,
          }),
        );
        await this.pconsultantRepo.save(entries);
      }
    }

    return this.findOnePrestation(id, projectId, organizationId);
  }

  async deletePrestation(id: string, projectId: string, organizationId: string) {
    const prestation = await this.prestationRepo.findOne({ where: { id, projectId, organizationId } });
    if (!prestation) throw new NotFoundException('Prestation not found');
    await this.prestationRepo.remove(prestation);
    return { id };
  }

  async searchContacts(organizationId: string, query: SearchContactQueryDto) {
    const { search, limit = 20 } = query;
    const qb = this.contactRepo.createQueryBuilder('c')
      .where('c.organization_id = :organizationId', { organizationId })
      .andWhere('c.type IN (:...types)', { types: ['consultant_interne', 'consultant_externe'] })
      .andWhere('c.status = :status', { status: 'active' });

    if (search) {
      const q = `%${search}%`;
      qb.andWhere('(c.first_name ILIKE :q OR c.last_name ILIKE :q OR c.company_name ILIKE :q OR c.email ILIKE :q)', { q });
    }
    return qb.orderBy('c.last_name', 'ASC').take(limit).getMany();
  }

  private async enrichPrestationSingle(p: Prestation) {
    const [customer, supplier] = await Promise.all([
      p.customerId ? this.customerRepo.findOne({ where: { id: p.customerId } }) : null,
      p.supplierId ? this.supplierRepo.findOne({ where: { id: p.supplierId } }) : null,
    ]);
    return { ...p, customer, supplier };
  }

  private async enrichPrestationList(list: Prestation[]) {
    if (!list.length) return [];
    const customerIds = [...new Set(list.filter(p => p.customerId).map(p => p.customerId))];
    const supplierIds = [...new Set(list.filter(p => p.supplierId).map(p => p.supplierId))];
    const [customers, suppliers] = await Promise.all([
      customerIds.length ? this.customerRepo.find({ where: { id: In(customerIds) } }) : [],
      supplierIds.length ? this.supplierRepo.find({ where: { id: In(supplierIds) } }) : [],
    ]);
    const cMap = new Map(customers.map(c => [c.id, c] as [string, Customer]));
    const sMap = new Map(suppliers.map(s => [s.id, s] as [string, Supplier]));
    return list.map(p => ({
      ...p,
      customer: p.customerId ? cMap.get(p.customerId) ?? null : null,
      supplier: p.supplierId ? sMap.get(p.supplierId) ?? null : null,
    }));
  }

  private async enrichConsultants(consultants: PrestationConsultant[]) {
    if (!consultants.length) return [];
    const contactIds = [...new Set(consultants.map(c => c.contactId))];
    const contacts = contactIds.length
      ? await this.contactRepo.find({ where: { id: In(contactIds) } })
      : [];
    const contactMap = new Map(contacts.map(c => [c.id, c] as [string, Contact]));
    return consultants.map(c => ({ ...c, contact: contactMap.get(c.contactId) ?? null }));
  }
}
