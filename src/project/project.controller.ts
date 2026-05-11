import { Controller, Get, Post, Patch, Delete, Param, Query, Body, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ProjectService } from './project.service';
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

@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectController {
  constructor(private readonly service: ProjectService) {}

  @Get()
  findAll(@Req() req: any, @Query() query: QueryProjectDto) {
    return this.service.findAll(req.user.organizationId, query);
  }

  // Static routes MUST be before /:id
  @Get('search-customers')
  searchCustomers(@Req() req: any, @Query() query: SearchCustomerQueryDto) {
    return this.service.searchCustomers(req.user.organizationId, query);
  }

  @Get('search-suppliers')
  searchSuppliers(@Req() req: any, @Query() query: SearchSupplierQueryDto) {
    return this.service.searchSuppliers(req.user.organizationId, query);
  }

  @Get('search-contacts')
  searchContacts(@Req() req: any, @Query() query: SearchContactQueryDto) {
    return this.service.searchContacts(req.user.organizationId, query);
  }

  @Get(':id')
  findOne(@Req() req: any, @Param('id') id: string) {
    return this.service.findOne(id, req.user.organizationId);
  }

  @Post()
  create(@Req() req: any, @Body() dto: CreateProjectDto) {
    const byAgent = req.headers['x-created-by'] === 'agent';
    return this.service.create(req.user.organizationId, dto, req.user.sub, byAgent);
  }

  @Post('customers')
  createCustomer(@Req() req: any, @Body() dto: CreateCustomerInlineDto) {
    return this.service.createCustomer(req.user.organizationId, dto, req.user.sub);
  }

  @Patch(':id')
  update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.service.update(id, req.user.organizationId, dto, req.user.sub);
  }

  @Post(':id/customers')
  linkCustomers(@Req() req: any, @Param('id') id: string, @Body() dto: LinkCustomersDto) {
    return this.service.linkCustomers(id, req.user.organizationId, dto, req.user.sub);
  }

  @Delete(':id/customers/:customerId')
  unlinkCustomer(@Req() req: any, @Param('id') id: string, @Param('customerId') customerId: string) {
    return this.service.unlinkCustomer(id, customerId, req.user.organizationId);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    return this.service.remove(id, req.user.organizationId);
  }

  // ─── Project Suppliers ───────────────────────────────────────────────────────

  @Get(':projectId/suppliers')
  listSuppliers(@Req() req: any, @Param('projectId') projectId: string, @Query() query: QueryProjectSupplierDto) {
    return this.service.findAllProjectSuppliers(projectId, req.user.organizationId, query);
  }

  @Post(':projectId/suppliers/link')
  linkSupplier(@Req() req: any, @Param('projectId') projectId: string, @Body() dto: LinkSupplierDto) {
    return this.service.linkSupplier(projectId, req.user.organizationId, dto, req.user.sub);
  }

  @Post(':projectId/suppliers/new')
  createAndLinkSupplier(@Req() req: any, @Param('projectId') projectId: string, @Body() dto: CreateSupplierAndLinkDto) {
    return this.service.createAndLinkSupplier(projectId, req.user.organizationId, dto, req.user.sub);
  }

  @Patch(':projectId/suppliers/:psId')
  updateProjectSupplier(@Req() req: any, @Param('projectId') projectId: string, @Param('psId') psId: string, @Body() dto: UpdateProjectSupplierDto) {
    return this.service.updateProjectSupplier(psId, projectId, req.user.organizationId, dto, req.user.sub);
  }

  @Delete(':projectId/suppliers/:psId')
  removeProjectSupplier(@Req() req: any, @Param('projectId') projectId: string, @Param('psId') psId: string) {
    return this.service.removeProjectSupplier(psId, projectId, req.user.organizationId);
  }

  // ─── Devis ────────────────────────────────────────────────────────────────────

  @Get(':projectId/devis')
  listDevis(@Req() req: any, @Param('projectId') projectId: string, @Query() query: QueryDevisDto) {
    return this.service.findAllDevis(projectId, req.user.organizationId, query);
  }

  @Get(':projectId/devis/:devisId')
  getOneDevis(@Req() req: any, @Param('projectId') projectId: string, @Param('devisId') devisId: string) {
    return this.service.findOneDevis(devisId, projectId, req.user.organizationId);
  }

  @Post(':projectId/devis')
  createDevis(@Req() req: any, @Param('projectId') projectId: string, @Body() dto: CreateDevisDto) {
    return this.service.createDevis(projectId, req.user.organizationId, dto, req.user.sub);
  }

  @Patch(':projectId/devis/:devisId')
  updateDevis(@Req() req: any, @Param('projectId') projectId: string, @Param('devisId') devisId: string, @Body() dto: UpdateDevisDto) {
    return this.service.updateDevis(devisId, projectId, req.user.organizationId, dto, req.user.sub);
  }

  @Delete(':projectId/devis/:devisId')
  deleteDevis(@Req() req: any, @Param('projectId') projectId: string, @Param('devisId') devisId: string) {
    return this.service.deleteDevis(devisId, projectId, req.user.organizationId);
  }

  // ─── Bon de Commande ────────────────────────────────────────────────────────

  @Get(':projectId/commandes')
  listBonCommandes(@Req() req: any, @Param('projectId') projectId: string, @Query() query: QueryBonCommandeDto) {
    return this.service.findAllBonCommandes(projectId, req.user.organizationId, query);
  }

  @Get(':projectId/commandes/:bcId')
  getOneBonCommande(@Req() req: any, @Param('projectId') projectId: string, @Param('bcId') bcId: string) {
    return this.service.findOneBonCommande(bcId, projectId, req.user.organizationId);
  }

  @Post(':projectId/commandes')
  createBonCommande(@Req() req: any, @Param('projectId') projectId: string, @Body() dto: CreateBonCommandeDto) {
    return this.service.createBonCommande(projectId, req.user.organizationId, dto, req.user.sub);
  }

  @Patch(':projectId/commandes/:bcId')
  updateBonCommande(@Req() req: any, @Param('projectId') projectId: string, @Param('bcId') bcId: string, @Body() dto: UpdateBonCommandeDto) {
    return this.service.updateBonCommande(bcId, projectId, req.user.organizationId, dto, req.user.sub);
  }

  @Delete(':projectId/commandes/:bcId')
  deleteBonCommande(@Req() req: any, @Param('projectId') projectId: string, @Param('bcId') bcId: string) {
    return this.service.deleteBonCommande(bcId, projectId, req.user.organizationId);
  }

  // ─── Prestation ──────────────────────────────────────────────────────────────

  @Get(':projectId/prestations')
  listPrestations(@Req() req: any, @Param('projectId') projectId: string, @Query() query: QueryPrestationDto) {
    return this.service.findAllPrestations(projectId, req.user.organizationId, query);
  }

  @Get(':projectId/prestations/:prestationId')
  getOnePrestation(@Req() req: any, @Param('projectId') projectId: string, @Param('prestationId') prestationId: string) {
    return this.service.findOnePrestation(prestationId, projectId, req.user.organizationId);
  }

  @Post(':projectId/prestations')
  createPrestation(@Req() req: any, @Param('projectId') projectId: string, @Body() dto: CreatePrestationDto) {
    return this.service.createPrestation(projectId, req.user.organizationId, dto, req.user.sub);
  }

  @Patch(':projectId/prestations/:prestationId')
  updatePrestation(@Req() req: any, @Param('projectId') projectId: string, @Param('prestationId') prestationId: string, @Body() dto: UpdatePrestationDto) {
    return this.service.updatePrestation(prestationId, projectId, req.user.organizationId, dto, req.user.sub);
  }

  @Delete(':projectId/prestations/:prestationId')
  deletePrestation(@Req() req: any, @Param('projectId') projectId: string, @Param('prestationId') prestationId: string) {
    return this.service.deletePrestation(prestationId, projectId, req.user.organizationId);
  }
}
