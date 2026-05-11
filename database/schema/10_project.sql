CREATE TYPE public.project_type_enum AS ENUM (
  'regie',
  'negoce'
);

CREATE TYPE public.project_status_enum AS ENUM (
  'draft',
  'pending',
  'active',
  'completed',
  'cancelled',
  'on_hold'
);

CREATE TABLE public.project (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id UUID NOT NULL,

  project_code VARCHAR(50) UNIQUE,

  name VARCHAR(255) NOT NULL,

  type public.project_type_enum NOT NULL,

  status public.project_status_enum DEFAULT 'draft',

  description TEXT,

  budget NUMERIC(14,2),

  currency VARCHAR(10) DEFAULT 'MAD',

  start_date DATE,
  end_date DATE,

  estimated_hours NUMERIC(10,2),
  consumed_hours  NUMERIC(10,2) DEFAULT 0,

  progress INTEGER DEFAULT 0,

  priority VARCHAR(20),

  project_manager_id UUID,

  color VARCHAR(20),

  tags JSONB,

  notes TEXT,

  created_by UUID,
  updated_by UUID,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_project_manager
    FOREIGN KEY (project_manager_id)
    REFERENCES public.employee(id)
);

CREATE INDEX idx_project_org    ON public.project(organization_id);
CREATE INDEX idx_project_status ON public.project(status);

-- ─── Project ↔ Customer  (N:N) ───────────────────────────────────────────────

CREATE TABLE public.project_customer (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id UUID NOT NULL,

  project_id  UUID NOT NULL,
  customer_id UUID NOT NULL,

  role VARCHAR(50),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_pc_project
    FOREIGN KEY (project_id)
    REFERENCES public.project(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_pc_customer
    FOREIGN KEY (customer_id)
    REFERENCES public.customer(id)
    ON DELETE CASCADE
);

CREATE INDEX idx_pc_project  ON public.project_customer(project_id);
CREATE INDEX idx_pc_customer ON public.project_customer(customer_id);

-- ─── Project ↔ Supplier  (N:N) ───────────────────────────────────────────────

CREATE TABLE public.project_supplier (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id UUID NOT NULL,

  project_id  UUID NOT NULL,
  supplier_id UUID NOT NULL,

  role               VARCHAR(100),
  contract_reference VARCHAR(100),

  start_date     DATE,
  end_date       DATE,

  estimated_cost NUMERIC(14,2),
  currency       VARCHAR(10) DEFAULT 'MAD',

  notes TEXT,

  status public.status_enum DEFAULT 'active',

  created_by UUID,
  updated_by UUID,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_ps_project
    FOREIGN KEY (project_id)
    REFERENCES public.project(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_ps_supplier
    FOREIGN KEY (supplier_id)
    REFERENCES public.supplier(id)
    ON DELETE CASCADE
);

CREATE INDEX idx_ps_project  ON public.project_supplier(project_id);
CREATE INDEX idx_ps_supplier ON public.project_supplier(supplier_id);
CREATE INDEX idx_ps_org      ON public.project_supplier(organization_id);

-- ─── Devis ────────────────────────────────────────────────────────────────────

CREATE TYPE public.devis_type_enum AS ENUM (
  'vente',
  'achat'
);

CREATE TYPE public.devis_status_enum AS ENUM (
  'draft',
  'created',
  'pending',
  'validated',
  'rejected',
  'cancelled'
);

CREATE TABLE public.devis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id UUID NOT NULL,

  project_id UUID NOT NULL,

  devis_number VARCHAR(100) UNIQUE NOT NULL,

  type public.devis_type_enum NOT NULL,

  customer_id UUID,
  supplier_id UUID,

  title VARCHAR(255),

  description TEXT,

  amount NUMERIC(14,2) NOT NULL DEFAULT 0,

  paid_amount NUMERIC(14,2) DEFAULT 0,

  remaining_amount NUMERIC(14,2) GENERATED ALWAYS AS (
    amount - paid_amount
  ) STORED,

  currency VARCHAR(10) DEFAULT 'MAD',

  devis_date DATE NOT NULL,

  validation_date DATE,

  expiration_date DATE,

  status public.devis_status_enum DEFAULT 'draft',

  notes TEXT,

  created_by UUID,
  updated_by UUID,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_devis_project
    FOREIGN KEY (project_id)
    REFERENCES public.project(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_devis_customer
    FOREIGN KEY (customer_id)
    REFERENCES public.customer(id),

  CONSTRAINT fk_devis_supplier
    FOREIGN KEY (supplier_id)
    REFERENCES public.supplier(id)
);

CREATE INDEX idx_devis_project ON public.devis(project_id);
CREATE INDEX idx_devis_org     ON public.devis(organization_id);
CREATE INDEX idx_devis_status  ON public.devis(status);

CREATE TABLE public.devis_item (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  devis_id UUID NOT NULL,

  prestation_id UUID,

  label VARCHAR(255),

  quantity NUMERIC(10,2),

  unit_price NUMERIC(14,2),

  total_price NUMERIC(14,2),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_devis_item_devis
    FOREIGN KEY (devis_id)
    REFERENCES public.devis(id)
    ON DELETE CASCADE
);

CREATE INDEX idx_devis_item_devis ON public.devis_item(devis_id);

-- ─── Bon de Commande ──────────────────────────────────────────────────────────

CREATE TYPE public.bon_commande_type_enum AS ENUM (
  'vente',
  'achat'
);

CREATE TYPE public.bon_commande_status_enum AS ENUM (
  'draft',
  'sent',
  'validated',
  'rejected',
  'cancelled',
  'completed'
);

CREATE TABLE public.bon_commande (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id UUID NOT NULL,

  project_id UUID NOT NULL,

  devis_id UUID,

  bon_commande_number VARCHAR(100) UNIQUE NOT NULL,

  type public.bon_commande_type_enum NOT NULL,

  customer_id UUID,
  supplier_id UUID,

  title VARCHAR(255),

  description TEXT,

  amount NUMERIC(14,2) NOT NULL DEFAULT 0,

  paid_amount NUMERIC(14,2) DEFAULT 0,

  remaining_amount NUMERIC(14,2) GENERATED ALWAYS AS (
    amount - paid_amount
  ) STORED,

  currency VARCHAR(10) DEFAULT 'MAD',

  order_date DATE NOT NULL,

  validation_date DATE,

  delivery_date DATE,

  status public.bon_commande_status_enum DEFAULT 'draft',

  notes TEXT,

  created_by UUID,
  updated_by UUID,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_bc_project
    FOREIGN KEY (project_id)
    REFERENCES public.project(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_bc_devis
    FOREIGN KEY (devis_id)
    REFERENCES public.devis(id),

  CONSTRAINT fk_bc_customer
    FOREIGN KEY (customer_id)
    REFERENCES public.customer(id),

  CONSTRAINT fk_bc_supplier
    FOREIGN KEY (supplier_id)
    REFERENCES public.supplier(id)
);

CREATE INDEX idx_bc_project ON public.bon_commande(project_id);
CREATE INDEX idx_bc_org     ON public.bon_commande(organization_id);
CREATE INDEX idx_bc_status  ON public.bon_commande(status);

CREATE TABLE public.bon_commande_item (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  bon_commande_id UUID NOT NULL,

  prestation_id UUID,

  label VARCHAR(255),

  quantity NUMERIC(10,2),

  unit_price NUMERIC(14,2),

  total_price NUMERIC(14,2),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_bci_bc
    FOREIGN KEY (bon_commande_id)
    REFERENCES public.bon_commande(id)
    ON DELETE CASCADE
);

CREATE INDEX idx_bci_bc ON public.bon_commande_item(bon_commande_id);

-- ─── Prestation ───────────────────────────────────────────────────────────────

CREATE TYPE public.prestation_status_enum AS ENUM (
  'created',
  'pending',
  'validated',
  'in_progress',
  'completed',
  'cancelled'
);

CREATE TYPE public.prestation_category_enum AS ENUM (
  'service',
  'autre'
);

CREATE TYPE public.prestation_type_enum AS ENUM (
  'client',
  'supplier'
);

CREATE TABLE public.prestation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id UUID NOT NULL,

  project_id UUID NOT NULL,

  prestation_code VARCHAR(100) UNIQUE,

  name VARCHAR(255) NOT NULL,

  description TEXT,

  category public.prestation_category_enum DEFAULT 'service',

  type public.prestation_type_enum NOT NULL,

  customer_id UUID,
  supplier_id UUID,

  amount NUMERIC(14,2) DEFAULT 0,

  currency VARCHAR(10) DEFAULT 'MAD',

  start_date DATE,
  end_date DATE,

  estimated_days NUMERIC(10,2),
  consumed_days NUMERIC(10,2) DEFAULT 0,

  status public.prestation_status_enum DEFAULT 'created',

  notes TEXT,

  created_by UUID,
  updated_by UUID,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_prestation_project
    FOREIGN KEY (project_id)
    REFERENCES public.project(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_prestation_customer
    FOREIGN KEY (customer_id)
    REFERENCES public.customer(id),

  CONSTRAINT fk_prestation_supplier
    FOREIGN KEY (supplier_id)
    REFERENCES public.supplier(id)
);

CREATE INDEX idx_prestation_project ON public.prestation(project_id);
CREATE INDEX idx_prestation_org     ON public.prestation(organization_id);

-- ─── Prestation Consultants ───────────────────────────────────────────────────

CREATE TABLE public.prestation_consultant (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id UUID NOT NULL,

  prestation_id UUID NOT NULL,

  contact_id UUID NOT NULL,

  role VARCHAR(100),

  daily_rate NUMERIC(14,2),

  estimated_days NUMERIC(10,2),

  consumed_days NUMERIC(10,2) DEFAULT 0,

  start_date DATE,
  end_date DATE,

  notes TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_pc2_prestation
    FOREIGN KEY (prestation_id)
    REFERENCES public.prestation(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_pc2_contact
    FOREIGN KEY (contact_id)
    REFERENCES public.contact(id)
    ON DELETE CASCADE
);

CREATE INDEX idx_pc2_prestation ON public.prestation_consultant(prestation_id);
CREATE INDEX idx_pc2_contact    ON public.prestation_consultant(contact_id);

-- ─── FK: devis_item → prestation ─────────────────────────────────────────────

ALTER TABLE public.devis_item
  ADD CONSTRAINT fk_di_prestation
  FOREIGN KEY (prestation_id)
  REFERENCES public.prestation(id);

CREATE INDEX idx_di_prestation ON public.devis_item(prestation_id);

-- ─── FK: bon_commande_item → prestation ──────────────────────────────────────

ALTER TABLE public.bon_commande_item
  ADD CONSTRAINT fk_bci_prestation
  FOREIGN KEY (prestation_id)
  REFERENCES public.prestation(id);

CREATE INDEX idx_bci_prestation ON public.bon_commande_item(prestation_id);
