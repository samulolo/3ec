-- ====================================================
-- Caixilhoaqui — Migração 002: módulos de gestão
-- Clientes, fornecedores, equipa, artigos/stock, orçamentos,
-- obras, agenda, faturação (registo interno), pagamentos,
-- despesas, definições da empresa e vistas de relatórios.
--
-- Pré-requisito: lib/supabase-schema.sql (tabela contacts e
-- função update_updated_at) já executado.
-- Executar no SQL Editor do Supabase. É idempotente onde possível.
-- ====================================================

-- ────────────────────────────────────────────────────
-- Numeração de documentos (ORC-2027-0001, OBR-2027-0001, ...)
-- ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS doc_counters (
  prefix TEXT NOT NULL,
  year   INT  NOT NULL,
  last   INT  NOT NULL DEFAULT 0,
  PRIMARY KEY (prefix, year)
);

CREATE OR REPLACE FUNCTION next_doc_number(p_prefix TEXT)
RETURNS TEXT AS $$
DECLARE
  y INT := EXTRACT(YEAR FROM NOW())::INT;
  n INT;
BEGIN
  INSERT INTO doc_counters (prefix, year, last) VALUES (p_prefix, y, 1)
  ON CONFLICT (prefix, year) DO UPDATE SET last = doc_counters.last + 1
  RETURNING last INTO n;
  RETURN p_prefix || '-' || y || '-' || LPAD(n::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- ────────────────────────────────────────────────────
-- Definições da empresa (linha única, id = 1)
-- ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS settings (
  id                  INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  company_name        TEXT NOT NULL DEFAULT 'Caixilhoaqui',
  tagline             TEXT DEFAULT 'Alumínio, Vidro e Estores',
  nif                 TEXT,
  address             TEXT,
  postal_code         TEXT,
  city                TEXT,
  phone               TEXT DEFAULT '+351 922 245 834',
  email               TEXT DEFAULT 'geral@caixilhoaqui.pt',
  website             TEXT,
  iban                TEXT,
  default_vat_rate    NUMERIC(5,2) NOT NULL DEFAULT 23,
  quote_validity_days INT NOT NULL DEFAULT 30,
  invoice_due_days    INT NOT NULL DEFAULT 30,
  quote_terms         TEXT DEFAULT 'Proposta válida pelo prazo indicado. Garantia de 2 anos em mão de obra. Prazo de execução a combinar após adjudicação.',
  payment_terms       TEXT DEFAULT '50% na adjudicação e 50% na conclusão. MB Way ou transferência bancária.',
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);
INSERT INTO settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- ────────────────────────────────────────────────────
-- Clientes
-- ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS clients (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type        TEXT NOT NULL DEFAULT 'particular' CHECK (type IN ('particular', 'empresa')),
  name        TEXT NOT NULL,
  nif         TEXT,
  email       TEXT,
  phone       TEXT,
  address     TEXT,
  postal_code TEXT,
  city        TEXT,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS clients_name_idx  ON clients(name);
CREATE INDEX IF NOT EXISTS clients_email_idx ON clients(email);

-- Pedidos de contacto passam a poder ligar-se a um cliente
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS client_id UUID REFERENCES clients(id) ON DELETE SET NULL;

-- ────────────────────────────────────────────────────
-- Fornecedores e equipa
-- ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS suppliers (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name       TEXT NOT NULL,
  nif        TEXT,
  email      TEXT,
  phone      TEXT,
  contact_person TEXT,
  category   TEXT,
  notes      TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS team_members (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name        TEXT NOT NULL,
  role        TEXT,
  phone       TEXT,
  email       TEXT,
  hourly_cost NUMERIC(10,2),
  active      BOOLEAN NOT NULL DEFAULT TRUE,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────────
-- Artigos (serviços e materiais) + stock
-- ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sku         TEXT,
  name        TEXT NOT NULL,
  type        TEXT NOT NULL DEFAULT 'material' CHECK (type IN ('material', 'servico')),
  category    TEXT,
  unit        TEXT NOT NULL DEFAULT 'un',
  unit_price  NUMERIC(12,2) NOT NULL DEFAULT 0,   -- preço de venda (sem IVA)
  cost_price  NUMERIC(12,2) NOT NULL DEFAULT 0,   -- custo de compra
  vat_rate    NUMERIC(5,2)  NOT NULL DEFAULT 23,
  stock_qty   NUMERIC(12,2) NOT NULL DEFAULT 0,
  min_stock   NUMERIC(12,2) NOT NULL DEFAULT 0,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  active      BOOLEAN NOT NULL DEFAULT TRUE,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS products_name_idx ON products(name);

-- ────────────────────────────────────────────────────
-- Orçamentos
-- ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS quotes (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  number       TEXT UNIQUE,
  client_id    UUID REFERENCES clients(id) ON DELETE RESTRICT,
  contact_id   UUID REFERENCES contacts(id) ON DELETE SET NULL,
  title        TEXT,
  status       TEXT NOT NULL DEFAULT 'rascunho'
               CHECK (status IN ('rascunho', 'enviado', 'aceite', 'recusado', 'expirado')),
  issue_date   DATE NOT NULL DEFAULT CURRENT_DATE,
  valid_until  DATE,
  discount_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
  subtotal     NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  vat_total    NUMERIC(12,2) NOT NULL DEFAULT 0,
  total        NUMERIC(12,2) NOT NULL DEFAULT 0,
  notes        TEXT,
  terms        TEXT,
  sent_at      TIMESTAMPTZ,
  decided_at   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS quotes_client_idx ON quotes(client_id);
CREATE INDEX IF NOT EXISTS quotes_status_idx ON quotes(status);

CREATE TABLE IF NOT EXISTS quote_items (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  quote_id    UUID NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
  product_id  UUID REFERENCES products(id) ON DELETE SET NULL,
  position    INT NOT NULL DEFAULT 0,
  description TEXT NOT NULL,
  quantity    NUMERIC(12,2) NOT NULL DEFAULT 1,
  unit        TEXT NOT NULL DEFAULT 'un',
  unit_price  NUMERIC(12,2) NOT NULL DEFAULT 0,
  vat_rate    NUMERIC(5,2)  NOT NULL DEFAULT 23,
  line_total  NUMERIC(12,2) NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS quote_items_quote_idx ON quote_items(quote_id);

-- ────────────────────────────────────────────────────
-- Obras
-- ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS jobs (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  number      TEXT UNIQUE,
  client_id   UUID REFERENCES clients(id) ON DELETE RESTRICT,
  quote_id    UUID REFERENCES quotes(id) ON DELETE SET NULL,
  title       TEXT NOT NULL,
  address     TEXT,
  status      TEXT NOT NULL DEFAULT 'por_agendar'
              CHECK (status IN ('por_agendar', 'agendada', 'em_producao', 'em_montagem', 'concluida', 'cancelada')),
  priority    TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('baixa', 'normal', 'alta', 'urgente')),
  start_date  DATE,
  due_date    DATE,
  completed_at DATE,
  value       NUMERIC(12,2) NOT NULL DEFAULT 0,  -- valor da obra sem IVA
  lead_id     UUID REFERENCES team_members(id) ON DELETE SET NULL,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS jobs_status_idx ON jobs(status);
CREATE INDEX IF NOT EXISTS jobs_client_idx ON jobs(client_id);

-- ────────────────────────────────────────────────────
-- Agenda (medições, montagens, visitas, ...)
-- ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS events (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title       TEXT NOT NULL,
  type        TEXT NOT NULL DEFAULT 'visita'
              CHECK (type IN ('medicao', 'montagem', 'visita', 'entrega', 'reuniao', 'outro')),
  starts_at   TIMESTAMPTZ NOT NULL,
  ends_at     TIMESTAMPTZ,
  job_id      UUID REFERENCES jobs(id) ON DELETE CASCADE,
  client_id   UUID REFERENCES clients(id) ON DELETE SET NULL,
  member_id   UUID REFERENCES team_members(id) ON DELETE SET NULL,
  location    TEXT,
  done        BOOLEAN NOT NULL DEFAULT FALSE,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS events_starts_idx ON events(starts_at);

-- ────────────────────────────────────────────────────
-- Faturação (registo interno — a fatura legal é emitida em
-- software certificado pela AT; guarda-se a referência em external_ref)
-- ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS invoices (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  number       TEXT UNIQUE,
  external_ref TEXT,
  client_id    UUID REFERENCES clients(id) ON DELETE RESTRICT,
  job_id       UUID REFERENCES jobs(id) ON DELETE SET NULL,
  quote_id     UUID REFERENCES quotes(id) ON DELETE SET NULL,
  kind         TEXT NOT NULL DEFAULT 'fatura' CHECK (kind IN ('adiantamento', 'fatura')),
  description  TEXT,
  issue_date   DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date     DATE,
  subtotal     NUMERIC(12,2) NOT NULL DEFAULT 0,
  vat_total    NUMERIC(12,2) NOT NULL DEFAULT 0,
  total        NUMERIC(12,2) NOT NULL DEFAULT 0,
  amount_paid  NUMERIC(12,2) NOT NULL DEFAULT 0,
  status       TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'parcial', 'paga', 'anulada')),
  notes        TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS invoices_client_idx ON invoices(client_id);
CREATE INDEX IF NOT EXISTS invoices_status_idx ON invoices(status);

CREATE TABLE IF NOT EXISTS payments (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_id  UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  paid_at     DATE NOT NULL DEFAULT CURRENT_DATE,
  amount      NUMERIC(12,2) NOT NULL CHECK (amount <> 0),
  method      TEXT NOT NULL DEFAULT 'transferencia'
              CHECK (method IN ('transferencia', 'mbway', 'multibanco', 'numerario', 'cheque', 'outro')),
  reference   TEXT,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS payments_invoice_idx ON payments(invoice_id);
CREATE INDEX IF NOT EXISTS payments_paid_at_idx ON payments(paid_at);

-- ────────────────────────────────────────────────────
-- Despesas
-- ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS expenses (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  spent_at     DATE NOT NULL DEFAULT CURRENT_DATE,
  category     TEXT NOT NULL DEFAULT 'material'
               CHECK (category IN ('material', 'subcontratacao', 'combustivel', 'viatura', 'ferramentas', 'salarios', 'renda', 'seguros', 'marketing', 'impostos', 'outros')),
  description  TEXT NOT NULL,
  supplier_id  UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  job_id       UUID REFERENCES jobs(id) ON DELETE SET NULL,
  amount       NUMERIC(12,2) NOT NULL DEFAULT 0,  -- sem IVA
  vat_amount   NUMERIC(12,2) NOT NULL DEFAULT 0,
  document_ref TEXT,
  paid         BOOLEAN NOT NULL DEFAULT TRUE,
  notes        TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS expenses_spent_idx ON expenses(spent_at);
CREATE INDEX IF NOT EXISTS expenses_job_idx ON expenses(job_id);

-- ────────────────────────────────────────────────────
-- Movimentos de stock (entradas, saídas para obra, ajustes)
-- ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stock_movements (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id  UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  type        TEXT NOT NULL CHECK (type IN ('entrada', 'saida', 'ajuste')),
  quantity    NUMERIC(12,2) NOT NULL,             -- positivo; em 'ajuste' pode ser negativo
  unit_cost   NUMERIC(12,2) NOT NULL DEFAULT 0,
  job_id      UUID REFERENCES jobs(id) ON DELETE SET NULL,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  moved_at    DATE NOT NULL DEFAULT CURRENT_DATE,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS stock_movements_product_idx ON stock_movements(product_id);
CREATE INDEX IF NOT EXISTS stock_movements_job_idx ON stock_movements(job_id);

-- ────────────────────────────────────────────────────
-- Triggers
-- ────────────────────────────────────────────────────

-- updated_at
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['clients','suppliers','team_members','products','quotes','jobs','events','invoices','expenses','settings']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I_updated_at ON %I', t, t);
    EXECUTE format('CREATE TRIGGER %I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at()', t, t);
  END LOOP;
END $$;

-- Numeração automática
CREATE OR REPLACE FUNCTION assign_doc_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.number IS NULL OR NEW.number = '' THEN
    NEW.number := next_doc_number(TG_ARGV[0]);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS quotes_number ON quotes;
CREATE TRIGGER quotes_number BEFORE INSERT ON quotes FOR EACH ROW EXECUTE FUNCTION assign_doc_number('ORC');
DROP TRIGGER IF EXISTS jobs_number ON jobs;
CREATE TRIGGER jobs_number BEFORE INSERT ON jobs FOR EACH ROW EXECUTE FUNCTION assign_doc_number('OBR');
DROP TRIGGER IF EXISTS invoices_number ON invoices;
CREATE TRIGGER invoices_number BEFORE INSERT ON invoices FOR EACH ROW EXECUTE FUNCTION assign_doc_number('REG');

-- Pagamentos → valor pago e estado da fatura
CREATE OR REPLACE FUNCTION refresh_invoice_paid()
RETURNS TRIGGER AS $$
DECLARE
  inv UUID := COALESCE(NEW.invoice_id, OLD.invoice_id);
  paid NUMERIC(12,2);
BEGIN
  SELECT COALESCE(SUM(amount), 0) INTO paid FROM payments WHERE invoice_id = inv;
  UPDATE invoices SET
    amount_paid = paid,
    status = CASE
      WHEN status = 'anulada' THEN 'anulada'
      WHEN paid >= total AND total > 0 THEN 'paga'
      WHEN paid > 0 THEN 'parcial'
      ELSE 'pendente'
    END
  WHERE id = inv;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS payments_refresh_invoice ON payments;
CREATE TRIGGER payments_refresh_invoice
  AFTER INSERT OR UPDATE OR DELETE ON payments
  FOR EACH ROW EXECUTE FUNCTION refresh_invoice_paid();

-- Se o total da fatura mudar, recalcula o estado
CREATE OR REPLACE FUNCTION invoice_status_on_total()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status <> 'anulada' THEN
    NEW.status := CASE
      WHEN NEW.amount_paid >= NEW.total AND NEW.total > 0 THEN 'paga'
      WHEN NEW.amount_paid > 0 THEN 'parcial'
      ELSE 'pendente'
    END;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS invoices_status ON invoices;
CREATE TRIGGER invoices_status BEFORE INSERT OR UPDATE OF total, amount_paid, status ON invoices
  FOR EACH ROW EXECUTE FUNCTION invoice_status_on_total();

-- Movimentos de stock → quantidade em stock do artigo
CREATE OR REPLACE FUNCTION apply_stock_movement()
RETURNS TRIGGER AS $$
DECLARE
  delta NUMERIC(12,2);
BEGIN
  IF TG_OP = 'INSERT' THEN
    delta := CASE NEW.type WHEN 'saida' THEN -ABS(NEW.quantity) WHEN 'entrada' THEN ABS(NEW.quantity) ELSE NEW.quantity END;
    UPDATE products SET stock_qty = stock_qty + delta WHERE id = NEW.product_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    delta := CASE OLD.type WHEN 'saida' THEN -ABS(OLD.quantity) WHEN 'entrada' THEN ABS(OLD.quantity) ELSE OLD.quantity END;
    UPDATE products SET stock_qty = stock_qty - delta WHERE id = OLD.product_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS stock_movements_apply ON stock_movements;
CREATE TRIGGER stock_movements_apply
  AFTER INSERT OR DELETE ON stock_movements
  FOR EACH ROW EXECUTE FUNCTION apply_stock_movement();

-- ────────────────────────────────────────────────────
-- Vistas para relatórios
-- ────────────────────────────────────────────────────

-- Resultado por obra: valor (s/ IVA), faturado e recebido (c/ IVA), custos (s/ IVA) e margem
CREATE OR REPLACE VIEW job_financials
WITH (security_invoker = true) AS
SELECT
  j.id,
  j.number,
  j.title,
  j.status,
  j.client_id,
  j.value,
  COALESCE(inv.invoiced, 0)  AS invoiced,
  COALESCE(inv.received, 0)  AS received,
  COALESCE(ex.expenses, 0)   AS expenses,
  COALESCE(mat.materials, 0) AS materials,
  j.value - COALESCE(ex.expenses, 0) - COALESCE(mat.materials, 0) AS margin
FROM jobs j
LEFT JOIN (
  SELECT job_id, SUM(total) AS invoiced, SUM(amount_paid) AS received
  FROM invoices WHERE status <> 'anulada' GROUP BY job_id
) inv ON inv.job_id = j.id
LEFT JOIN (
  SELECT job_id, SUM(amount) AS expenses FROM expenses GROUP BY job_id
) ex ON ex.job_id = j.id
LEFT JOIN (
  SELECT job_id, ROUND(SUM(ABS(quantity) * unit_cost), 2) AS materials
  FROM stock_movements WHERE type = 'saida' GROUP BY job_id
) mat ON mat.job_id = j.id;

-- ────────────────────────────────────────────────────
-- Row Level Security: só o backend (service role) acede
-- ────────────────────────────────────────────────────
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['doc_counters','settings','clients','suppliers','team_members','products','quotes','quote_items','jobs','events','invoices','payments','expenses','stock_movements']
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS "Service role full access" ON %I', t);
    EXECUTE format('CREATE POLICY "Service role full access" ON %I FOR ALL USING ((select auth.role()) = ''service_role'')', t);
  END LOOP;
END $$;
