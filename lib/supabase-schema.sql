-- ====================================================
-- Schema SQL para a base de dados da Caixilhoaqui no Supabase
-- Execute este SQL no SQL Editor do Supabase
-- ====================================================

-- ────────────────────────────────────────────────────
-- PASSO 0: Criar utilizador admin no Supabase Auth
-- ────────────────────────────────────────────────────
-- O login da dashboard é verificado via Supabase Auth.
-- Cria o utilizador admin em:
--   Supabase Dashboard → Authentication → Users → Add user
--
-- Preenche:
--   Email:    o.teu@email.com
--   Password: (password forte)
--   Auto Confirm User: ✓ (marcar)
--
-- Guarda essas credenciais — são as que usarás em /login.
-- Não é necessário qualquer SQL para criar utilizadores Auth.
-- ────────────────────────────────────────────────────

-- Tabela de contactos
CREATE TABLE IF NOT EXISTS contacts (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  phone       TEXT,
  service     TEXT,
  message     TEXT NOT NULL,
  status      TEXT DEFAULT 'novo' CHECK (status IN ('novo', 'em_contacto', 'orcamento_enviado', 'fechado', 'cancelado')),
  notes       TEXT,
  quote_sent  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER contacts_updated_at
  BEFORE UPDATE ON contacts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS contacts_status_idx ON contacts(status);
CREATE INDEX IF NOT EXISTS contacts_created_at_idx ON contacts(created_at DESC);
CREATE INDEX IF NOT EXISTS contacts_email_idx ON contacts(email);
CREATE INDEX IF NOT EXISTS contacts_quote_sent_idx ON contacts(quote_sent);

-- Row Level Security (RLS) - desactivado por defeito para uso com service role key
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- Policy para service role (backend API)
CREATE POLICY "Service role full access" ON contacts
  FOR ALL
  USING ((select auth.role()) = 'service_role');

-- Dados de exemplo para testar
INSERT INTO contacts (name, email, phone, service, message, status, quote_sent) VALUES
  ('Maria Silva',    'maria.silva@email.com',  '+351 912 345 678', 'Substituição de vidro',              'Tenho um vidro partido na janela da sala. Pode fazer orçamento?', 'novo', false),
  ('João Ferreira',  'joao.f@email.com',       '+351 963 456 789', 'Reparação de estores',               'O estore do quarto está preso, não sobe nem desce.', 'em_contacto', false),
  ('Ana Costa',      'ana.costa@gmail.com',    '+351 935 678 901', 'Montagem e manutenção de estruturas em alumínio e PVC','Janelas a deixar entrar água nas chuvas. Preciso de uma vistoria.', 'orcamento_enviado', true),
  ('Carlos Nunes',   'cnunes@empresa.pt',      '+351 916 789 012', 'Montagem de estores',                'Quero instalar estores em 3 divisões novas.', 'fechado', true);
