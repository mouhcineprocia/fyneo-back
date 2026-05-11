import { IsOptional, IsString, IsNumber, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryProjectDto {
  @IsOptional() @Type(() => Number) page?: number = 0;
  @IsOptional() @Type(() => Number) limit?: number = 10;
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() type?: string;
  @IsOptional() @IsString() priority?: string;
}

export class CreateProjectDto {
  @IsOptional() @IsString() projectCode?: string;
  @IsString() name: string;
  @IsString() type: string;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsNumber() @Type(() => Number) budget?: number;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsString() startDate?: string;
  @IsOptional() @IsString() endDate?: string;
  @IsOptional() @IsNumber() @Type(() => Number) estimatedHours?: number;
  @IsOptional() @IsNumber() @Type(() => Number) progress?: number;
  @IsOptional() @IsString() priority?: string;
  @IsOptional() @IsString() projectManagerId?: string;
  @IsOptional() @IsString() color?: string;
  @IsOptional() tags?: any;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsArray() customerIds?: string[];
}

export class UpdateProjectDto {
  @IsOptional() @IsString() projectCode?: string;
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() type?: string;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsNumber() @Type(() => Number) budget?: number;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsString() startDate?: string;
  @IsOptional() @IsString() endDate?: string;
  @IsOptional() @IsNumber() @Type(() => Number) estimatedHours?: number;
  @IsOptional() @IsNumber() @Type(() => Number) progress?: number;
  @IsOptional() @IsString() priority?: string;
  @IsOptional() @IsString() projectManagerId?: string;
  @IsOptional() @IsString() color?: string;
  @IsOptional() tags?: any;
  @IsOptional() @IsString() notes?: string;
}

export class LinkCustomersDto {
  @IsArray() customerIds: string[];
  @IsOptional() @IsString() role?: string;
}

export class SearchCustomerQueryDto {
  @IsOptional() @IsString() search?: string;
  @IsOptional() @Type(() => Number) limit?: number = 20;
}

export class QueryProjectSupplierDto {
  @IsOptional() @Type(() => Number) page?: number = 0;
  @IsOptional() @Type(() => Number) limit?: number = 10;
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() category?: string;
}

export class LinkSupplierDto {
  @IsString() supplierId: string;
  @IsOptional() @IsString() role?: string;
  @IsOptional() @IsString() contractReference?: string;
  @IsOptional() @IsString() startDate?: string;
  @IsOptional() @IsString() endDate?: string;
  @IsOptional() @IsNumber() @Type(() => Number) estimatedCost?: number;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsString() notes?: string;
}

export class UpdateProjectSupplierDto {
  @IsOptional() @IsString() role?: string;
  @IsOptional() @IsString() contractReference?: string;
  @IsOptional() @IsString() startDate?: string;
  @IsOptional() @IsString() endDate?: string;
  @IsOptional() @IsNumber() @Type(() => Number) estimatedCost?: number;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsString() status?: string;
}

export class CreateSupplierAndLinkDto {
  @IsOptional() @IsString() supplierCode?: string;
  @IsOptional() @IsString() type?: string;
  @IsOptional() @IsString() companyName?: string;
  @IsOptional() @IsString() ice?: string;
  @IsOptional() @IsString() rc?: string;
  @IsOptional() @IsString() taxId?: string;
  @IsOptional() @IsString() firstName?: string;
  @IsOptional() @IsString() lastName?: string;
  @IsOptional() @IsString() email?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() mobile?: string;
  @IsOptional() @IsString() website?: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() country?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsString() currency?: string;
  // link fields
  @IsOptional() @IsString() role?: string;
  @IsOptional() @IsString() contractReference?: string;
  @IsOptional() @IsString() startDate?: string;
  @IsOptional() @IsString() endDate?: string;
  @IsOptional() @IsNumber() @Type(() => Number) estimatedCost?: number;
  @IsOptional() @IsString() linkCurrency?: string;
  @IsOptional() @IsString() linkNotes?: string;
}

export class SearchSupplierQueryDto {
  @IsOptional() @IsString() search?: string;
  @IsOptional() @Type(() => Number) limit?: number = 20;
}

// ─── Devis ───────────────────────────────────────────────────────────────────

export class QueryDevisDto {
  @IsOptional() @Type(() => Number) page?: number = 0;
  @IsOptional() @Type(() => Number) limit?: number = 10;
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsString() type?: string;
  @IsOptional() @IsString() status?: string;
}

export class DevisItemDto {
  @IsOptional() @IsString() prestationId?: string;
  @IsOptional() @IsString() label?: string;
  @IsOptional() @IsNumber() @Type(() => Number) quantity?: number;
  @IsOptional() @IsNumber() @Type(() => Number) unitPrice?: number;
  @IsOptional() @IsNumber() @Type(() => Number) totalPrice?: number;
}

export class CreateDevisDto {
  @IsOptional() @IsString() devisNumber?: string;
  @IsString() type: string;
  @IsOptional() @IsString() customerId?: string;
  @IsOptional() @IsString() supplierId?: string;
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsNumber() @Type(() => Number) amount?: number;
  @IsOptional() @IsNumber() @Type(() => Number) paidAmount?: number;
  @IsOptional() @IsString() currency?: string;
  @IsString() devisDate: string;
  @IsOptional() @IsString() validationDate?: string;
  @IsOptional() @IsString() expirationDate?: string;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => DevisItemDto) items?: DevisItemDto[];
}

export class UpdateDevisDto {
  @IsOptional() @IsString() type?: string;
  @IsOptional() @IsString() customerId?: string;
  @IsOptional() @IsString() supplierId?: string;
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsNumber() @Type(() => Number) amount?: number;
  @IsOptional() @IsNumber() @Type(() => Number) paidAmount?: number;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsString() devisDate?: string;
  @IsOptional() @IsString() validationDate?: string;
  @IsOptional() @IsString() expirationDate?: string;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => DevisItemDto) items?: DevisItemDto[];
}

// ─── Bon de Commande ─────────────────────────────────────────────────────────

export class QueryBonCommandeDto {
  @IsOptional() @Type(() => Number) page?: number = 0;
  @IsOptional() @Type(() => Number) limit?: number = 10;
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsString() type?: string;
  @IsOptional() @IsString() status?: string;
}

export class BonCommandeItemDto {
  @IsOptional() @IsString() prestationId?: string;
  @IsOptional() @IsString() label?: string;
  @IsOptional() @IsNumber() @Type(() => Number) quantity?: number;
  @IsOptional() @IsNumber() @Type(() => Number) unitPrice?: number;
  @IsOptional() @IsNumber() @Type(() => Number) totalPrice?: number;
}

export class CreateBonCommandeDto {
  @IsOptional() @IsString() bonCommandeNumber?: string;
  @IsOptional() @IsString() devisId?: string;
  @IsString() type: string;
  @IsOptional() @IsString() customerId?: string;
  @IsOptional() @IsString() supplierId?: string;
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsNumber() @Type(() => Number) amount?: number;
  @IsOptional() @IsNumber() @Type(() => Number) paidAmount?: number;
  @IsOptional() @IsString() currency?: string;
  @IsString() orderDate: string;
  @IsOptional() @IsString() validationDate?: string;
  @IsOptional() @IsString() deliveryDate?: string;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => BonCommandeItemDto) items?: BonCommandeItemDto[];
}

export class UpdateBonCommandeDto {
  @IsOptional() @IsString() devisId?: string;
  @IsOptional() @IsString() type?: string;
  @IsOptional() @IsString() customerId?: string;
  @IsOptional() @IsString() supplierId?: string;
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsNumber() @Type(() => Number) amount?: number;
  @IsOptional() @IsNumber() @Type(() => Number) paidAmount?: number;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsString() orderDate?: string;
  @IsOptional() @IsString() validationDate?: string;
  @IsOptional() @IsString() deliveryDate?: string;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => BonCommandeItemDto) items?: BonCommandeItemDto[];
}

// ─── Prestation ──────────────────────────────────────────────────────────────

export class QueryPrestationDto {
  @IsOptional() @Type(() => Number) page?: number = 0;
  @IsOptional() @Type(() => Number) limit?: number = 10;
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsString() type?: string;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() category?: string;
}

export class PrestationConsultantDto {
  @IsString() contactId: string;
  @IsOptional() @IsString() role?: string;
  @IsOptional() @IsNumber() @Type(() => Number) dailyRate?: number;
  @IsOptional() @IsNumber() @Type(() => Number) estimatedDays?: number;
  @IsOptional() @IsString() startDate?: string;
  @IsOptional() @IsString() endDate?: string;
  @IsOptional() @IsString() notes?: string;
}

export class CreatePrestationDto {
  @IsOptional() @IsString() prestationCode?: string;
  @IsString() name: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() category?: string;
  @IsString() type: string;
  @IsOptional() @IsString() customerId?: string;
  @IsOptional() @IsString() supplierId?: string;
  @IsOptional() @IsNumber() @Type(() => Number) amount?: number;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsString() startDate?: string;
  @IsOptional() @IsString() endDate?: string;
  @IsOptional() @IsNumber() @Type(() => Number) estimatedDays?: number;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => PrestationConsultantDto) consultants?: PrestationConsultantDto[];
}

export class UpdatePrestationDto {
  @IsOptional() @IsString() prestationCode?: string;
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() type?: string;
  @IsOptional() @IsString() customerId?: string;
  @IsOptional() @IsString() supplierId?: string;
  @IsOptional() @IsNumber() @Type(() => Number) amount?: number;
  @IsOptional() @IsString() currency?: string;
  @IsOptional() @IsString() startDate?: string;
  @IsOptional() @IsString() endDate?: string;
  @IsOptional() @IsNumber() @Type(() => Number) estimatedDays?: number;
  @IsOptional() @IsNumber() @Type(() => Number) consumedDays?: number;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => PrestationConsultantDto) consultants?: PrestationConsultantDto[];
}

export class SearchContactQueryDto {
  @IsOptional() @IsString() search?: string;
  @IsOptional() @Type(() => Number) limit?: number = 20;
}

export class CreateCustomerInlineDto {
  @IsOptional() @IsString() customerCode?: string;
  @IsOptional() @IsString() type?: string;
  @IsOptional() @IsString() companyName?: string;
  @IsOptional() @IsString() ice?: string;
  @IsOptional() @IsString() rc?: string;
  @IsOptional() @IsString() taxId?: string;
  @IsOptional() @IsString() firstName?: string;
  @IsOptional() @IsString() lastName?: string;
  @IsOptional() @IsString() email?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() mobile?: string;
  @IsOptional() @IsString() website?: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() country?: string;
  @IsOptional() @IsString() sector?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsString() currency?: string;
}
