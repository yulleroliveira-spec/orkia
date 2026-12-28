-- BeautyOS Cloud schema: business tables, account membership, roles and legacy identity mapping.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text,
  email text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  referral_commission_percent integer NOT NULL DEFAULT 0,
  staff_consumption_percent integer NOT NULL DEFAULT 30,
  card_debit_percent integer NOT NULL DEFAULT 0,
  card_credit_percent integer NOT NULL DEFAULT 0,
  staff_service_discount_percent integer NOT NULL DEFAULT 0,
  modules jsonb NOT NULL DEFAULT '{}'::jsonb,
  extras_ladder boolean NOT NULL DEFAULT true,
  card_fee_share_percent integer NOT NULL DEFAULT 50,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.account_members (
  account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (account_id, profile_id)
);
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('balcao', 'administrador', 'profissional', 'cliente')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (account_id, user_id, role)
);
CREATE TABLE public.legacy_user_map (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  original_user_id text NOT NULL,
  original_email text,
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (account_id, original_user_id)
);

CREATE TABLE public.services (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      name text NOT NULL,
      notes text,
      active boolean NOT NULL DEFAULT true,
      bookable boolean NOT NULL DEFAULT true,
      duration_min integer NOT NULL,
      price_cents integer NOT NULL,
      commission_percent integer NOT NULL DEFAULT 0,
      return_days integer,
      extras_goal boolean NOT NULL DEFAULT false,
      menu_group text,
      next_price_cents integer,
      next_price_on date,
      price_changed_on date,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.price_notices (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      service_id uuid REFERENCES public.services(id) ON DELETE CASCADE,
      service_name text NOT NULL,
      before_cents integer NOT NULL,
      after_cents integer NOT NULL,
      changed_on date NOT NULL,
      seen_at timestamptz
    );

CREATE TABLE public.professionals (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      user_id uuid UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
      name text NOT NULL,
      nickname text,
      phone text,
      email text,
      notes text,
      active boolean NOT NULL DEFAULT true,
      bookable boolean NOT NULL DEFAULT true,
      column_color text NOT NULL DEFAULT '#1f6f78',
      birth_date date,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.professional_services (
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      professional_id uuid NOT NULL REFERENCES public.professionals(id) ON DELETE CASCADE,
      service_id uuid NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
      price_cents integer,
      duration_min integer,
      commission_percent integer,
      PRIMARY KEY (professional_id, service_id)
    );

CREATE TABLE public.professional_hours (
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      professional_id uuid NOT NULL REFERENCES public.professionals(id) ON DELETE CASCADE,
      weekday smallint NOT NULL CHECK (weekday BETWEEN 0 AND 6),
      period smallint NOT NULL CHECK (period IN (1, 2)),
      start_time text NOT NULL,
      end_time text NOT NULL,
      valid_from date,
      valid_until date
    );

CREATE TABLE public.suppliers (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      name text NOT NULL,
      phone text,
      cnpj text,
      city text,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.products (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      name text NOT NULL,
      brand text,
      category text,
      notes text,
      barcode text,
      active boolean NOT NULL DEFAULT true,
      sells_to_client boolean NOT NULL DEFAULT true,
      is_supply boolean NOT NULL DEFAULT false,
      sale_price_cents integer NOT NULL,
      commission_percent integer NOT NULL DEFAULT 0,
      cost_cents integer NOT NULL DEFAULT 0,
      min_qty integer NOT NULL DEFAULT 0,
      supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL,
      staff_price_cents integer,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.professional_products (
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      professional_id uuid NOT NULL REFERENCES public.professionals(id) ON DELETE CASCADE,
      product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
      commission_percent integer,
      PRIMARY KEY (professional_id, product_id)
    );

CREATE TABLE public.stock_movements (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
      qty integer NOT NULL CHECK (qty <> 0),
      reason text NOT NULL CHECK (reason IN ('venda', 'uso', 'consumo', 'compra', 'ajuste', 'conferencia')),
      note text,
      created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.purchases (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      supplier_id uuid NOT NULL REFERENCES public.suppliers(id),
      document text NOT NULL,
      purchased_on date NOT NULL,
      created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.purchase_lines (
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      purchase_id uuid NOT NULL REFERENCES public.purchases(id) ON DELETE CASCADE,
      product_id uuid NOT NULL REFERENCES public.products(id),
      qty integer NOT NULL CHECK (qty > 0),
      cost_cents integer NOT NULL CHECK (cost_cents >= 0)
    );

CREATE TABLE public.supplier_labels (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      supplier_id uuid NOT NULL REFERENCES public.suppliers(id) ON DELETE CASCADE,
      label text NOT NULL,
      product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
      UNIQUE (supplier_id, label)
    );

CREATE TABLE public.payables (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      purchase_id uuid REFERENCES public.purchases(id) ON DELETE CASCADE,
      supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL,
      description text NOT NULL,
      party_name text NOT NULL,
      amount_cents integer NOT NULL CHECK (amount_cents >= 0),
      due_on date NOT NULL,
      installment_index integer NOT NULL CHECK (installment_index >= 1),
      installment_total integer NOT NULL CHECK (installment_total >= 1),
      method text CHECK (method IS NULL OR method IN ('dinheiro', 'pix', 'debito', 'credito', 'outros')),
      card_brand text,
      paid_on date,
      created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      CHECK (installment_index <= installment_total),
      CHECK (paid_on IS NULL OR method IS NOT NULL),
      CHECK (card_brand IS NULL OR method IN ('debito', 'credito'))
    );

CREATE TABLE public.bank_accounts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      name text NOT NULL,
      institution text,
      kind text NOT NULL CHECK (kind IN ('corrente', 'poupanca', 'outro')),
      code text,
      opening_cents integer NOT NULL DEFAULT 0,
      opening_on date,
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.credit_cards (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      name text NOT NULL,
      institution text,
      limit_cents integer NOT NULL DEFAULT 0 CHECK (limit_cents >= 0),
      closing_day integer NOT NULL CHECK (closing_day BETWEEN 1 AND 31),
      due_day integer NOT NULL CHECK (due_day BETWEEN 1 AND 31),
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.card_settlements (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      credit_card_id uuid NOT NULL REFERENCES public.credit_cards(id),
      bank_account_id uuid NOT NULL REFERENCES public.bank_accounts(id),
      paid_on date NOT NULL,
      amount_cents integer NOT NULL CHECK (amount_cents > 0),
      created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.chart_accounts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      code text NOT NULL,
      name text NOT NULL,
      synthetic_name text,
      dfc_group_1 text,
      dfc_group_2 text,
      dre_group_1 text,
      dre_group_2 text,
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.payable_recurrences (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      description text NOT NULL,
      party_name text NOT NULL,
      amount_cents integer NOT NULL CHECK (amount_cents > 0),
      anchor_on date NOT NULL,
      chart_account_id uuid REFERENCES public.chart_accounts(id),
      active boolean NOT NULL DEFAULT true,
      created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.product_components (
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
      component_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
      qty integer NOT NULL CHECK (qty > 0),
      PRIMARY KEY (product_id, component_id),
      CHECK (product_id <> component_id)
    );

CREATE TABLE public.service_discounts (
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      service_id uuid NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
      weekday smallint NOT NULL CHECK (weekday BETWEEN 0 AND 6),
      start_time text,
      end_time text,
      mode text NOT NULL CHECK (mode IN ('valor', 'percentual')),
      amount integer NOT NULL CHECK (amount >= 0)
    );

CREATE TABLE public.service_supplies (
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      service_id uuid NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
      product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
      qty integer NOT NULL CHECK (qty > 0),
      PRIMARY KEY (service_id, product_id)
    );

CREATE TABLE public.clients (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      name text NOT NULL,
      phone text NOT NULL,
      email text,
      birth_date date,
      notes text,
      channel text NOT NULL DEFAULT 'nao_informado'
        CHECK (channel IN ('instagram', 'whatsapp', 'indicacao', 'porta', 'google', 'nao_informado')),
      from_outside boolean NOT NULL DEFAULT false,
      incomplete boolean NOT NULL DEFAULT false,
      landline text,
      cpf text,
      rg text,
      sex text,
      address text,
      referrer_professional_id uuid REFERENCES public.professionals(id) ON DELETE SET NULL,
      referrer_client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
      referral_commission_percent integer,
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.packages (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      name text NOT NULL,
      notes text,
      for_sale boolean NOT NULL DEFAULT true,
      validity_days integer NOT NULL CHECK (validity_days > 0),
      sale_commission_percent integer,
      price_cents integer NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.package_items (
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      package_id uuid NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
      position integer NOT NULL,
      kind text NOT NULL CHECK (kind IN ('service', 'product')),
      service_id uuid REFERENCES public.services(id),
      product_id uuid REFERENCES public.products(id),
      qty integer NOT NULL DEFAULT 1 CHECK (qty > 0),
      internal_price_cents integer NOT NULL CHECK (internal_price_cents >= 0)
    );

CREATE TABLE public.orders (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
      professional_id uuid REFERENCES public.professionals(id) ON DELETE SET NULL,
      day date NOT NULL,
      kind text NOT NULL CHECK (kind IN ('cliente', 'consumo')),
      status text NOT NULL CHECK (status IN ('aberta', 'fechada')),
      incomplete boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.appointments (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      professional_id uuid NOT NULL REFERENCES public.professionals(id) ON DELETE CASCADE,
      client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
      service_id uuid REFERENCES public.services(id) ON DELETE SET NULL,
      order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
      starts_at timestamptz NOT NULL,
      ends_at timestamptz NOT NULL,
      status text NOT NULL CHECK (status IN (
        'agendado', 'confirmado', 'chegou', 'em_atendimento', 'realizado',
        'ausente', 'cancelado', 'bloqueado'
      )),
      encaixe boolean NOT NULL DEFAULT false,
      kind text NOT NULL CHECK (kind IN ('horario', 'bloqueio')),
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.visit_notes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
      body text NOT NULL,
      created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.order_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
      appointment_id uuid REFERENCES public.appointments(id) ON DELETE SET NULL,
      kind text NOT NULL CHECK (kind IN ('servico', 'produto', 'pacote')),
      service_id uuid REFERENCES public.services(id),
      product_id uuid REFERENCES public.products(id),
      professional_id uuid REFERENCES public.professionals(id),
      description text NOT NULL,
      qty integer NOT NULL CHECK (qty > 0),
      price_cents integer NOT NULL,
      list_price_cents integer NOT NULL,
      commission_percent integer NOT NULL DEFAULT 0,
      commission_cents integer NOT NULL DEFAULT 0,
      abatement_cents integer NOT NULL DEFAULT 0,
      courtesy boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.payments (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
      method text NOT NULL CHECK (method IN ('dinheiro', 'pix', 'debito', 'credito', 'outros', 'conta')),
      amount_cents integer NOT NULL CHECK (amount_cents > 0),
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.cash_movements (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      day date NOT NULL,
      amount_cents integer NOT NULL,
      origin text NOT NULL,
      label text NOT NULL,
      payment_id uuid REFERENCES public.payments(id) ON DELETE SET NULL,
      order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.card_fee_shares (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      payment_id uuid NOT NULL REFERENCES public.payments(id) ON DELETE CASCADE,
      line_id uuid NOT NULL REFERENCES public.order_lines(id) ON DELETE CASCADE,
      abatement_cents integer NOT NULL CHECK (abatement_cents > 0)
    );

CREATE TABLE public.order_events (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
      line_id uuid,
      appointment_id uuid,
      actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
      kind text NOT NULL CHECK (kind IN ('valor', 'cancelamento', 'cliente', 'reabertura')),
      summary text NOT NULL,
      before_cents integer,
      after_cents integer,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.client_packages (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      client_id uuid NOT NULL REFERENCES public.clients(id),
      package_id uuid REFERENCES public.packages(id) ON DELETE SET NULL,
      order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
      order_line_id uuid,
      name text NOT NULL,
      validity_days integer NOT NULL,
      sale_commission_percent integer,
      price_cents integer NOT NULL,
      sold_on date NOT NULL,
      first_used_on date,
      valid_until date,
      status text NOT NULL CHECK (status IN ('ativo', 'concluido', 'cancelado', 'encerrado')),
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.package_credits (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      client_package_id uuid NOT NULL REFERENCES public.client_packages(id) ON DELETE CASCADE,
      service_id uuid NOT NULL REFERENCES public.services(id),
      position integer NOT NULL,
      internal_price_cents integer NOT NULL,
      status text NOT NULL CHECK (status IN ('falta_agendar', 'agendado', 'usado')),
      order_line_id uuid,
      used_on date
    );

CREATE TABLE public.package_pardons (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      client_package_id uuid NOT NULL REFERENCES public.client_packages(id) ON DELETE CASCADE,
      client_id uuid NOT NULL REFERENCES public.clients(id),
      order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
      credit_id uuid,
      actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
      expired_on date NOT NULL,
      late_on date NOT NULL,
      renewed_until date NOT NULL,
      sequence integer NOT NULL CHECK (sequence > 0),
      weeks_lost integer NOT NULL CHECK (weeks_lost >= 0),
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.agent_channels (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      provider text NOT NULL DEFAULT 'simulador'
        CHECK (provider IN ('simulador', 'evolution')),
      phone_e164 text,
      webhook_token text NOT NULL,
      instance_name text,
      connection_status text NOT NULL DEFAULT 'disconnected',
      display_name text NOT NULL DEFAULT 'Agente',
      business_name text,
      greeting text,
      handoff_phone text,
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE (account_id)
    );

CREATE TABLE public.agent_conversations (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
      external_key text NOT NULL,
      mode text NOT NULL DEFAULT 'ai' CHECK (mode IN ('ai', 'human')),
      status text NOT NULL DEFAULT 'aberta' CHECK (status IN ('aberta', 'fechada')),
      last_message_at timestamptz NOT NULL DEFAULT now(),
      created_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE (account_id, external_key)
    );

CREATE TABLE public.agent_messages (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      conversation_id uuid NOT NULL REFERENCES public.agent_conversations(id) ON DELETE CASCADE,
      direction text NOT NULL CHECK (direction IN ('in', 'out', 'system')),
      body text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.waitlist (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
      service_id uuid NOT NULL REFERENCES public.services(id),
      professional_id uuid REFERENCES public.professionals(id) ON DELETE SET NULL,
      day date NOT NULL,
      note text,
      status text NOT NULL DEFAULT 'aberta'
        CHECK (status IN ('aberta', 'avisada', 'cancelada', 'expirada')),
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.reminders (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      kind text NOT NULL CHECK (kind IN ('agendamento', 'aniversario')),
      client_id uuid REFERENCES public.clients(id) ON DELETE CASCADE,
      appointment_id uuid REFERENCES public.appointments(id) ON DELETE CASCADE,
      day date NOT NULL,
      body text NOT NULL,
      status text NOT NULL DEFAULT 'pendente'
        CHECK (status IN ('pendente', 'feito', 'cancelado')),
      created_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE (account_id, kind, appointment_id),
      UNIQUE (account_id, kind, client_id, day)
    );

CREATE TABLE public.card_acquirers (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      name text NOT NULL,
      debit_bps integer NOT NULL DEFAULT 0 CHECK (debit_bps >= 0 AND debit_bps <= 10000),
      credit_bps integer NOT NULL DEFAULT 0 CHECK (credit_bps >= 0 AND credit_bps <= 10000),
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.card_brands (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      acquirer_id uuid NOT NULL REFERENCES public.card_acquirers(id) ON DELETE CASCADE,
      name text NOT NULL,
      debit_bps integer NOT NULL DEFAULT 0 CHECK (debit_bps >= 0 AND debit_bps <= 10000),
      credit_bps integer NOT NULL DEFAULT 0 CHECK (credit_bps >= 0 AND credit_bps <= 10000),
      active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    );

CREATE TABLE public.coupon_drops (
      token text PRIMARY KEY,
      account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
      photo bytea,
      qr text,
      created_at timestamptz NOT NULL DEFAULT now(),
      expires_at timestamptz NOT NULL
    );

ALTER TABLE public.stock_movements
  ADD COLUMN appointment_id uuid REFERENCES public.appointments(id) ON DELETE CASCADE,
  ADD COLUMN line_id uuid REFERENCES public.order_lines(id) ON DELETE CASCADE;
ALTER TABLE public.order_lines
  ADD COLUMN package_credit_id uuid,
  ADD COLUMN referral_cents integer NOT NULL DEFAULT 0,
  ADD COLUMN referrer_professional_id uuid REFERENCES public.professionals(id) ON DELETE SET NULL,
  ADD COLUMN referrer_client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL;
ALTER TABLE public.payables
  ADD COLUMN bank_account_id uuid REFERENCES public.bank_accounts(id),
  ADD COLUMN credit_card_id uuid REFERENCES public.credit_cards(id),
  ADD COLUMN card_settlement_id uuid REFERENCES public.card_settlements(id),
  ADD COLUMN chart_account_id uuid REFERENCES public.chart_accounts(id),
  ADD COLUMN recurrence_id uuid REFERENCES public.payable_recurrences(id);
ALTER TABLE public.payments
  ADD COLUMN bank_account_id uuid REFERENCES public.bank_accounts(id),
  ADD COLUMN paid_on date,
  ADD COLUMN fee_cents integer NOT NULL DEFAULT 0,
  ADD COLUMN acquirer_id uuid REFERENCES public.card_acquirers(id) ON DELETE SET NULL,
  ADD COLUMN brand_id uuid REFERENCES public.card_brands(id) ON DELETE SET NULL;
ALTER TABLE public.package_credits
  ADD COLUMN appointment_id uuid REFERENCES public.appointments(id) ON DELETE SET NULL;
ALTER TABLE public.client_packages ADD COLUMN cancel_reason text;
ALTER TABLE public.coupon_drops ADD COLUMN ocr text, ADD COLUMN html text;

CREATE INDEX services_account_idx ON public.services (account_id);
CREATE INDEX price_notices_open_idx ON public.price_notices (account_id) WHERE seen_at IS NULL;
CREATE INDEX professionals_account_idx ON public.professionals (account_id);
CREATE INDEX professional_hours_pro_idx ON public.professional_hours (professional_id);
CREATE INDEX suppliers_account_idx ON public.suppliers (account_id);
CREATE INDEX products_account_idx ON public.products (account_id);
CREATE UNIQUE INDEX products_barcode_uidx ON public.products (account_id, barcode) WHERE barcode IS NOT NULL;
CREATE INDEX stock_movements_product_idx ON public.stock_movements (product_id);
CREATE UNIQUE INDEX purchases_document_uidx ON public.purchases (account_id, supplier_id, document);
CREATE INDEX supplier_labels_account_idx ON public.supplier_labels (account_id, supplier_id);
CREATE UNIQUE INDEX payables_purchase_installment_uidx ON public.payables (purchase_id, installment_index);
CREATE UNIQUE INDEX bank_accounts_name_uidx ON public.bank_accounts (account_id, lower(name));
CREATE UNIQUE INDEX credit_cards_name_uidx ON public.credit_cards (account_id, lower(name));
CREATE UNIQUE INDEX chart_accounts_code_uidx ON public.chart_accounts (account_id, lower(code));
CREATE UNIQUE INDEX payables_recurrence_due_uidx ON public.payables (recurrence_id, due_on) WHERE recurrence_id IS NOT NULL;
CREATE INDEX clients_account_idx ON public.clients (account_id);
CREATE INDEX packages_account_idx ON public.packages (account_id);
CREATE INDEX package_items_package_idx ON public.package_items (package_id);
CREATE INDEX orders_account_day_idx ON public.orders (account_id, day);
CREATE UNIQUE INDEX orders_client_day_uidx ON public.orders (account_id, client_id, day) WHERE kind = 'cliente' AND client_id IS NOT NULL;
CREATE UNIQUE INDEX orders_consumo_day_uidx ON public.orders (account_id, professional_id, day) WHERE kind = 'consumo' AND professional_id IS NOT NULL;
CREATE INDEX appointments_pro_start_idx ON public.appointments (professional_id, starts_at);
CREATE INDEX visit_notes_appointment_idx ON public.visit_notes (appointment_id);
CREATE INDEX order_lines_order_idx ON public.order_lines (order_id);
CREATE INDEX cash_movements_day_idx ON public.cash_movements (account_id, day);
CREATE INDEX card_fee_shares_payment_idx ON public.card_fee_shares (payment_id);
CREATE INDEX order_events_order_idx ON public.order_events (order_id, created_at);
CREATE INDEX client_packages_client_idx ON public.client_packages (account_id, client_id);
CREATE INDEX package_credits_package_idx ON public.package_credits (client_package_id, status);
CREATE INDEX package_pardons_package_idx ON public.package_pardons (client_package_id, sequence);
CREATE INDEX agent_conversations_account_idx ON public.agent_conversations (account_id, last_message_at DESC);
CREATE INDEX agent_messages_conversation_idx ON public.agent_messages (conversation_id, created_at);
CREATE INDEX waitlist_account_day_idx ON public.waitlist (account_id, day, status);
CREATE INDEX reminders_account_day_idx ON public.reminders (account_id, day, status);
CREATE INDEX card_acquirers_account_idx ON public.card_acquirers (account_id, active, name);
CREATE INDEX card_brands_acquirer_idx ON public.card_brands (acquirer_id, active, name);
CREATE INDEX account_members_profile_idx ON public.account_members (profile_id, account_id);
CREATE INDEX user_roles_user_idx ON public.user_roles (user_id, account_id);
CREATE INDEX legacy_user_map_profile_idx ON public.legacy_user_map (profile_id);

CREATE OR REPLACE FUNCTION public.is_account_member(_account_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.account_members WHERE account_id = _account_id AND profile_id = auth.uid() AND active)
$$;
CREATE OR REPLACE FUNCTION public.has_account_role(_account_id uuid, _role text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE account_id = _account_id AND user_id = auth.uid() AND role = _role)
$$;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
CREATE OR REPLACE FUNCTION public.can_manage_account(_account_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_account_role(_account_id, 'administrador') OR public.has_account_role(_account_id, 'balcao')
$$;
REVOKE EXECUTE ON FUNCTION public.is_account_member(uuid) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.has_account_role(uuid, text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.can_manage_account(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_account_member(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_account_role(uuid, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.can_manage_account(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (new.id, COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)), new.email)
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;
  RETURN new;
END;
$$;
CREATE TRIGGER on_auth_user_created_beautyos
AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_own_read ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY profiles_own_update ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.accounts TO authenticated;
GRANT ALL ON public.accounts TO service_role;
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.accounts TO anon;
CREATE POLICY demo_read_accounts ON public.accounts FOR SELECT TO anon USING (id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY accounts_member_read ON public.accounts FOR SELECT TO authenticated USING (public.is_account_member(id));
CREATE POLICY accounts_manager_update ON public.accounts FOR UPDATE TO authenticated USING (public.can_manage_account(id)) WITH CHECK (public.can_manage_account(id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.account_members TO authenticated;
GRANT ALL ON public.account_members TO service_role;
ALTER TABLE public.account_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY members_own_read ON public.account_members FOR SELECT TO authenticated USING (profile_id = auth.uid() OR public.can_manage_account(account_id));
CREATE POLICY members_admin_write ON public.account_members FOR ALL TO authenticated USING (public.has_account_role(account_id, 'administrador')) WITH CHECK (public.has_account_role(account_id, 'administrador'));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY roles_own_read ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.can_manage_account(account_id));
CREATE POLICY roles_admin_write ON public.user_roles FOR ALL TO authenticated USING (public.has_account_role(account_id, 'administrador')) WITH CHECK (public.has_account_role(account_id, 'administrador'));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.legacy_user_map TO authenticated;
GRANT ALL ON public.legacy_user_map TO service_role;
ALTER TABLE public.legacy_user_map ENABLE ROW LEVEL SECURITY;

CREATE POLICY legacy_admin_read ON public.legacy_user_map FOR SELECT TO authenticated USING (public.has_account_role(account_id, 'administrador'));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.services TO authenticated;
GRANT ALL ON public.services TO service_role;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.services TO anon;
CREATE POLICY demo_read_services ON public.services FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_services ON public.services FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_services ON public.services FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_services ON public.services FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_services ON public.services FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.price_notices TO authenticated;
GRANT ALL ON public.price_notices TO service_role;
ALTER TABLE public.price_notices ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_price_notices ON public.price_notices FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_price_notices ON public.price_notices FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_price_notices ON public.price_notices FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_price_notices ON public.price_notices FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.professionals TO authenticated;
GRANT ALL ON public.professionals TO service_role;
ALTER TABLE public.professionals ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.professionals TO anon;
CREATE POLICY demo_read_professionals ON public.professionals FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_professionals ON public.professionals FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_professionals ON public.professionals FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_professionals ON public.professionals FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_professionals ON public.professionals FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.professional_services TO authenticated;
GRANT ALL ON public.professional_services TO service_role;
ALTER TABLE public.professional_services ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.professional_services TO anon;
CREATE POLICY demo_read_professional_services ON public.professional_services FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_professional_services ON public.professional_services FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_professional_services ON public.professional_services FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_professional_services ON public.professional_services FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_professional_services ON public.professional_services FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.professional_hours TO authenticated;
GRANT ALL ON public.professional_hours TO service_role;
ALTER TABLE public.professional_hours ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.professional_hours TO anon;
CREATE POLICY demo_read_professional_hours ON public.professional_hours FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_professional_hours ON public.professional_hours FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_professional_hours ON public.professional_hours FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_professional_hours ON public.professional_hours FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_professional_hours ON public.professional_hours FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.suppliers TO authenticated;
GRANT ALL ON public.suppliers TO service_role;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.suppliers TO anon;
CREATE POLICY demo_read_suppliers ON public.suppliers FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_suppliers ON public.suppliers FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_suppliers ON public.suppliers FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_suppliers ON public.suppliers FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_suppliers ON public.suppliers FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.products TO anon;
CREATE POLICY demo_read_products ON public.products FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_products ON public.products FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_products ON public.products FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_products ON public.products FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_products ON public.products FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.professional_products TO authenticated;
GRANT ALL ON public.professional_products TO service_role;
ALTER TABLE public.professional_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_professional_products ON public.professional_products FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_professional_products ON public.professional_products FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_professional_products ON public.professional_products FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_professional_products ON public.professional_products FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.stock_movements TO authenticated;
GRANT ALL ON public.stock_movements TO service_role;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.stock_movements TO anon;
CREATE POLICY demo_read_stock_movements ON public.stock_movements FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_stock_movements ON public.stock_movements FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_stock_movements ON public.stock_movements FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_stock_movements ON public.stock_movements FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_stock_movements ON public.stock_movements FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.purchases TO authenticated;
GRANT ALL ON public.purchases TO service_role;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_purchases ON public.purchases FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_purchases ON public.purchases FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_purchases ON public.purchases FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_purchases ON public.purchases FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.purchase_lines TO authenticated;
GRANT ALL ON public.purchase_lines TO service_role;
ALTER TABLE public.purchase_lines ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_purchase_lines ON public.purchase_lines FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_purchase_lines ON public.purchase_lines FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_purchase_lines ON public.purchase_lines FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_purchase_lines ON public.purchase_lines FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.supplier_labels TO authenticated;
GRANT ALL ON public.supplier_labels TO service_role;
ALTER TABLE public.supplier_labels ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_supplier_labels ON public.supplier_labels FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_supplier_labels ON public.supplier_labels FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_supplier_labels ON public.supplier_labels FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_supplier_labels ON public.supplier_labels FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.payables TO authenticated;
GRANT ALL ON public.payables TO service_role;
ALTER TABLE public.payables ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.payables TO anon;
CREATE POLICY demo_read_payables ON public.payables FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_payables ON public.payables FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_payables ON public.payables FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_payables ON public.payables FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_payables ON public.payables FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.bank_accounts TO authenticated;
GRANT ALL ON public.bank_accounts TO service_role;
ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_bank_accounts ON public.bank_accounts FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_bank_accounts ON public.bank_accounts FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_bank_accounts ON public.bank_accounts FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_bank_accounts ON public.bank_accounts FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.credit_cards TO authenticated;
GRANT ALL ON public.credit_cards TO service_role;
ALTER TABLE public.credit_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_credit_cards ON public.credit_cards FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_credit_cards ON public.credit_cards FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_credit_cards ON public.credit_cards FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_credit_cards ON public.credit_cards FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.card_settlements TO authenticated;
GRANT ALL ON public.card_settlements TO service_role;
ALTER TABLE public.card_settlements ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_card_settlements ON public.card_settlements FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_card_settlements ON public.card_settlements FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_card_settlements ON public.card_settlements FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_card_settlements ON public.card_settlements FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.chart_accounts TO authenticated;
GRANT ALL ON public.chart_accounts TO service_role;
ALTER TABLE public.chart_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_chart_accounts ON public.chart_accounts FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_chart_accounts ON public.chart_accounts FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_chart_accounts ON public.chart_accounts FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_chart_accounts ON public.chart_accounts FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.payable_recurrences TO authenticated;
GRANT ALL ON public.payable_recurrences TO service_role;
ALTER TABLE public.payable_recurrences ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_payable_recurrences ON public.payable_recurrences FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_payable_recurrences ON public.payable_recurrences FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_payable_recurrences ON public.payable_recurrences FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_payable_recurrences ON public.payable_recurrences FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_components TO authenticated;
GRANT ALL ON public.product_components TO service_role;
ALTER TABLE public.product_components ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_product_components ON public.product_components FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_product_components ON public.product_components FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_product_components ON public.product_components FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_product_components ON public.product_components FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_discounts TO authenticated;
GRANT ALL ON public.service_discounts TO service_role;
ALTER TABLE public.service_discounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_service_discounts ON public.service_discounts FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_service_discounts ON public.service_discounts FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_service_discounts ON public.service_discounts FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_service_discounts ON public.service_discounts FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_supplies TO authenticated;
GRANT ALL ON public.service_supplies TO service_role;
ALTER TABLE public.service_supplies ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_service_supplies ON public.service_supplies FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_service_supplies ON public.service_supplies FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_service_supplies ON public.service_supplies FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_service_supplies ON public.service_supplies FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.clients TO authenticated;
GRANT ALL ON public.clients TO service_role;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.clients TO anon;
CREATE POLICY demo_read_clients ON public.clients FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_clients ON public.clients FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_clients ON public.clients FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_clients ON public.clients FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_clients ON public.clients FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.packages TO authenticated;
GRANT ALL ON public.packages TO service_role;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.packages TO anon;
CREATE POLICY demo_read_packages ON public.packages FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_packages ON public.packages FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_packages ON public.packages FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_packages ON public.packages FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_packages ON public.packages FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.package_items TO authenticated;
GRANT ALL ON public.package_items TO service_role;
ALTER TABLE public.package_items ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.package_items TO anon;
CREATE POLICY demo_read_package_items ON public.package_items FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_package_items ON public.package_items FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_package_items ON public.package_items FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_package_items ON public.package_items FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_package_items ON public.package_items FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.orders TO anon;
CREATE POLICY demo_read_orders ON public.orders FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_orders ON public.orders FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_orders ON public.orders FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_orders ON public.orders FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_orders ON public.orders FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.appointments TO authenticated;
GRANT ALL ON public.appointments TO service_role;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.appointments TO anon;
CREATE POLICY demo_read_appointments ON public.appointments FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_appointments ON public.appointments FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_appointments ON public.appointments FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_appointments ON public.appointments FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_appointments ON public.appointments FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.visit_notes TO authenticated;
GRANT ALL ON public.visit_notes TO service_role;
ALTER TABLE public.visit_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_visit_notes ON public.visit_notes FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_visit_notes ON public.visit_notes FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_visit_notes ON public.visit_notes FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_visit_notes ON public.visit_notes FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.order_lines TO authenticated;
GRANT ALL ON public.order_lines TO service_role;
ALTER TABLE public.order_lines ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.order_lines TO anon;
CREATE POLICY demo_read_order_lines ON public.order_lines FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_order_lines ON public.order_lines FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_order_lines ON public.order_lines FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_order_lines ON public.order_lines FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_order_lines ON public.order_lines FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.payments TO anon;
CREATE POLICY demo_read_payments ON public.payments FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_payments ON public.payments FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_payments ON public.payments FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_payments ON public.payments FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_payments ON public.payments FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.cash_movements TO authenticated;
GRANT ALL ON public.cash_movements TO service_role;
ALTER TABLE public.cash_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_cash_movements ON public.cash_movements FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_cash_movements ON public.cash_movements FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_cash_movements ON public.cash_movements FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_cash_movements ON public.cash_movements FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.card_fee_shares TO authenticated;
GRANT ALL ON public.card_fee_shares TO service_role;
ALTER TABLE public.card_fee_shares ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_card_fee_shares ON public.card_fee_shares FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_card_fee_shares ON public.card_fee_shares FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_card_fee_shares ON public.card_fee_shares FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_card_fee_shares ON public.card_fee_shares FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.order_events TO authenticated;
GRANT ALL ON public.order_events TO service_role;
ALTER TABLE public.order_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_order_events ON public.order_events FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_order_events ON public.order_events FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_order_events ON public.order_events FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_order_events ON public.order_events FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_packages TO authenticated;
GRANT ALL ON public.client_packages TO service_role;
ALTER TABLE public.client_packages ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.client_packages TO anon;
CREATE POLICY demo_read_client_packages ON public.client_packages FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_client_packages ON public.client_packages FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_client_packages ON public.client_packages FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_client_packages ON public.client_packages FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_client_packages ON public.client_packages FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.package_credits TO authenticated;
GRANT ALL ON public.package_credits TO service_role;
ALTER TABLE public.package_credits ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.package_credits TO anon;
CREATE POLICY demo_read_package_credits ON public.package_credits FOR SELECT TO anon USING (account_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY member_read_package_credits ON public.package_credits FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_package_credits ON public.package_credits FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_package_credits ON public.package_credits FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_package_credits ON public.package_credits FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.package_pardons TO authenticated;
GRANT ALL ON public.package_pardons TO service_role;
ALTER TABLE public.package_pardons ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_package_pardons ON public.package_pardons FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_package_pardons ON public.package_pardons FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_package_pardons ON public.package_pardons FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_package_pardons ON public.package_pardons FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.agent_channels TO authenticated;
GRANT ALL ON public.agent_channels TO service_role;
ALTER TABLE public.agent_channels ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_agent_channels ON public.agent_channels FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_agent_channels ON public.agent_channels FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_agent_channels ON public.agent_channels FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_agent_channels ON public.agent_channels FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.agent_conversations TO authenticated;
GRANT ALL ON public.agent_conversations TO service_role;
ALTER TABLE public.agent_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_agent_conversations ON public.agent_conversations FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_agent_conversations ON public.agent_conversations FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_agent_conversations ON public.agent_conversations FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_agent_conversations ON public.agent_conversations FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.agent_messages TO authenticated;
GRANT ALL ON public.agent_messages TO service_role;
ALTER TABLE public.agent_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_agent_messages ON public.agent_messages FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_agent_messages ON public.agent_messages FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_agent_messages ON public.agent_messages FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_agent_messages ON public.agent_messages FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.waitlist TO authenticated;
GRANT ALL ON public.waitlist TO service_role;
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_waitlist ON public.waitlist FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_waitlist ON public.waitlist FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_waitlist ON public.waitlist FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_waitlist ON public.waitlist FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.reminders TO authenticated;
GRANT ALL ON public.reminders TO service_role;
ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_reminders ON public.reminders FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_reminders ON public.reminders FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_reminders ON public.reminders FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_reminders ON public.reminders FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.card_acquirers TO authenticated;
GRANT ALL ON public.card_acquirers TO service_role;
ALTER TABLE public.card_acquirers ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_card_acquirers ON public.card_acquirers FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_card_acquirers ON public.card_acquirers FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_card_acquirers ON public.card_acquirers FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_card_acquirers ON public.card_acquirers FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.card_brands TO authenticated;
GRANT ALL ON public.card_brands TO service_role;
ALTER TABLE public.card_brands ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_card_brands ON public.card_brands FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_card_brands ON public.card_brands FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_card_brands ON public.card_brands FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_card_brands ON public.card_brands FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.coupon_drops TO authenticated;
GRANT ALL ON public.coupon_drops TO service_role;
ALTER TABLE public.coupon_drops ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_read_coupon_drops ON public.coupon_drops FOR SELECT TO authenticated USING (public.is_account_member(account_id));
CREATE POLICY manager_insert_coupon_drops ON public.coupon_drops FOR INSERT TO authenticated WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_update_coupon_drops ON public.coupon_drops FOR UPDATE TO authenticated USING (public.can_manage_account(account_id)) WITH CHECK (public.can_manage_account(account_id));
CREATE POLICY manager_delete_coupon_drops ON public.coupon_drops FOR DELETE TO authenticated USING (public.can_manage_account(account_id));

INSERT INTO public.accounts (id, name, referral_commission_percent, staff_consumption_percent, staff_service_discount_percent, card_fee_share_percent)
VALUES ('00000000-0000-0000-0000-000000000001', 'Studio Aurora', 10, 30, 20, 50);
INSERT INTO public.services (id, account_id, name, duration_min, price_cents, commission_percent, return_days, menu_group) VALUES
('00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000001', 'Corte', 45, 9000, 40, 30, 'Cabelo'),
('00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000001', 'Barba', 30, 6000, 40, 20, 'Barba'),
('00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000001', 'Corte + Barba', 75, 13000, 40, 30, 'Combos'),
('00000000-0000-0000-0000-000000000104', '00000000-0000-0000-0000-000000000001', 'Coloração', 120, 22000, 35, 45, 'Cabelo'),
('00000000-0000-0000-0000-000000000105', '00000000-0000-0000-0000-000000000001', 'Manicure', 50, 7000, 45, 25, 'Unhas');
INSERT INTO public.professionals (id, account_id, name, nickname, phone, column_color) VALUES
('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000001', 'Ana Ribeiro', 'Ana', '11911111111', '#0ea5e9'),
('00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000001', 'Bruno Lima', 'Bruno', '11922222222', '#0f766e'),
('00000000-0000-0000-0000-000000000203', '00000000-0000-0000-0000-000000000001', 'Carla Mendes', 'Carla', '11933333333', '#8b5cf6');
INSERT INTO public.professional_services (account_id, professional_id, service_id) VALUES
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000101'), ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000105'),
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000101'), ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000102'), ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000103'),
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000203', '00000000-0000-0000-0000-000000000104'), ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000203', '00000000-0000-0000-0000-000000000105');
INSERT INTO public.professional_hours (id, account_id, professional_id, weekday, period, start_time, end_time)
SELECT gen_random_uuid(), '00000000-0000-0000-0000-000000000001', p.id, w, 1, '09:00', '12:00' FROM public.professionals p CROSS JOIN generate_series(1,6) w WHERE p.account_id = '00000000-0000-0000-0000-000000000001';
INSERT INTO public.professional_hours (id, account_id, professional_id, weekday, period, start_time, end_time)
SELECT gen_random_uuid(), '00000000-0000-0000-0000-000000000001', p.id, w, 2, '13:00', '19:00' FROM public.professionals p CROSS JOIN generate_series(1,5) w WHERE p.account_id = '00000000-0000-0000-0000-000000000001';
INSERT INTO public.suppliers (id, account_id, name, city) VALUES ('00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000001', 'Distribuidora Central', 'São Paulo'), ('00000000-0000-0000-0000-000000000302', '00000000-0000-0000-0000-000000000001', 'Barber Supply', 'São Paulo');
INSERT INTO public.products (id, account_id, name, brand, category, sale_price_cents, cost_cents, min_qty, supplier_id) VALUES
('00000000-0000-0000-0000-000000000401', '00000000-0000-0000-0000-000000000001', 'Pomada modeladora', 'Aurora', 'Finalização', 6500, 2800, 4, '00000000-0000-0000-0000-000000000301'),
('00000000-0000-0000-0000-000000000402', '00000000-0000-0000-0000-000000000001', 'Shampoo neutro', 'Aurora', 'Lavagem', 4200, 1700, 3, '00000000-0000-0000-0000-000000000301'),
('00000000-0000-0000-0000-000000000403', '00000000-0000-0000-0000-000000000001', 'Óleo de barba', 'Barber', 'Barba', 5500, 2200, 2, '00000000-0000-0000-0000-000000000302'),
('00000000-0000-0000-0000-000000000404', '00000000-0000-0000-0000-000000000001', 'Cera matte', 'Aurora', 'Finalização', 4800, 1900, 3, '00000000-0000-0000-0000-000000000301'),
('00000000-0000-0000-0000-000000000405', '00000000-0000-0000-0000-000000000001', 'Esmalte nude', 'Luna', 'Unhas', 2500, 900, 5, '00000000-0000-0000-0000-000000000301');
INSERT INTO public.clients (id, account_id, name, phone, email, birth_date, channel, from_outside) VALUES
('00000000-0000-0000-0000-000000000501', '00000000-0000-0000-0000-000000000001', 'Rafael Almeida', '11987654321', 'rafael@example.com', CURRENT_DATE, 'indicacao', false),
('00000000-0000-0000-0000-000000000502', '00000000-0000-0000-0000-000000000001', 'Marina Souza', '11976543210', 'marina@example.com', CURRENT_DATE - 2, 'instagram', false),
('00000000-0000-0000-0000-000000000503', '00000000-0000-0000-0000-000000000001', 'Diego Martins', '11965432109', NULL, CURRENT_DATE - 8, 'whatsapp', false),
('00000000-0000-0000-0000-000000000504', '00000000-0000-0000-0000-000000000001', 'Camila Ribeiro', '11954321098', NULL, CURRENT_DATE + 3, 'google', false),
('00000000-0000-0000-0000-000000000505', '00000000-0000-0000-0000-000000000001', 'Lucas Ferreira', '11943210987', NULL, CURRENT_DATE + 20, 'porta', true);
INSERT INTO public.packages (id, account_id, name, validity_days, price_cents, sale_commission_percent) VALUES
('00000000-0000-0000-0000-000000000601', '00000000-0000-0000-0000-000000000001', '3 Cortes', 90, 24000, 10), ('00000000-0000-0000-0000-000000000602', '00000000-0000-0000-0000-000000000001', '5 Barbas', 120, 26000, 10), ('00000000-0000-0000-0000-000000000603', '00000000-0000-0000-0000-000000000001', 'Noivo', 30, 35000, 15);
INSERT INTO public.package_items (id, account_id, package_id, position, kind, service_id, qty, internal_price_cents) VALUES
('00000000-0000-0000-0000-000000000611', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000601', 1, 'service', '00000000-0000-0000-0000-000000000101', 3, 8000),
('00000000-0000-0000-0000-000000000612', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000602', 1, 'service', '00000000-0000-0000-0000-000000000102', 5, 5200),
('00000000-0000-0000-0000-000000000613', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000603', 1, 'service', '00000000-0000-0000-0000-000000000103', 1, 20000);
INSERT INTO public.orders (id, account_id, client_id, professional_id, day, kind, status) VALUES
('00000000-0000-0000-0000-000000000701', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000501', '00000000-0000-0000-0000-000000000201', CURRENT_DATE, 'cliente', 'aberta'),
('00000000-0000-0000-0000-000000000702', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000502', '00000000-0000-0000-0000-000000000202', CURRENT_DATE, 'cliente', 'aberta'),
('00000000-0000-0000-0000-000000000703', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000503', '00000000-0000-0000-0000-000000000202', CURRENT_DATE, 'cliente', 'aberta'),
('00000000-0000-0000-0000-000000000704', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000504', '00000000-0000-0000-0000-000000000203', CURRENT_DATE, 'cliente', 'aberta'),
('00000000-0000-0000-0000-000000000705', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000505', '00000000-0000-0000-0000-000000000202', CURRENT_DATE, 'cliente', 'aberta');
INSERT INTO public.appointments (id, account_id, professional_id, client_id, service_id, order_id, starts_at, ends_at, status, kind) VALUES
('00000000-0000-0000-0000-000000000801', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000501', '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000701', CURRENT_DATE + time '09:00', CURRENT_DATE + time '09:45', 'realizado', 'horario'),
('00000000-0000-0000-0000-000000000802', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000502', '00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000702', CURRENT_DATE + time '09:30', CURRENT_DATE + time '10:00', 'em_atendimento', 'horario'),
('00000000-0000-0000-0000-000000000803', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000503', '00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000703', CURRENT_DATE + time '10:00', CURRENT_DATE + time '11:15', 'chegou', 'horario'),
('00000000-0000-0000-0000-000000000804', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000203', '00000000-0000-0000-0000-000000000504', '00000000-0000-0000-0000-000000000104', '00000000-0000-0000-0000-000000000704', CURRENT_DATE + time '10:30', CURRENT_DATE + time '12:30', 'confirmado', 'horario'),
('00000000-0000-0000-0000-000000000805', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000502', '00000000-0000-0000-0000-000000000105', '00000000-0000-0000-0000-000000000702', CURRENT_DATE + time '11:00', CURRENT_DATE + time '11:50', 'confirmado', 'horario'),
('00000000-0000-0000-0000-000000000806', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000505', '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000705', CURRENT_DATE + time '13:00', CURRENT_DATE + time '13:45', 'agendado', 'horario'),
('00000000-0000-0000-0000-000000000807', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000203', '00000000-0000-0000-0000-000000000502', '00000000-0000-0000-0000-000000000105', '00000000-0000-0000-0000-000000000702', CURRENT_DATE + time '14:00', CURRENT_DATE + time '14:50', 'agendado', 'horario'),
('00000000-0000-0000-0000-000000000808', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000201', NULL, NULL, NULL, CURRENT_DATE + time '12:00', CURRENT_DATE + time '13:00', 'bloqueado', 'bloqueio');
INSERT INTO public.order_lines (id, account_id, order_id, appointment_id, kind, service_id, professional_id, description, qty, price_cents, list_price_cents, commission_percent) VALUES
('00000000-0000-0000-0000-000000000901', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000701', '00000000-0000-0000-0000-000000000801', 'servico', '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000201', 'Corte', 1, 9000, 9000, 40),
('00000000-0000-0000-0000-000000000902', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000702', '00000000-0000-0000-0000-000000000802', 'servico', '00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000202', 'Barba', 1, 6000, 6000, 40),
('00000000-0000-0000-0000-000000000903', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000702', '00000000-0000-0000-0000-000000000805', 'servico', '00000000-0000-0000-0000-000000000105', '00000000-0000-0000-0000-000000000201', 'Manicure', 1, 7000, 7000, 45),
('00000000-0000-0000-0000-000000000904', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000703', '00000000-0000-0000-0000-000000000803', 'servico', '00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000202', 'Corte + Barba', 1, 13000, 13000, 40),
('00000000-0000-0000-0000-000000000905', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000704', '00000000-0000-0000-0000-000000000804', 'servico', '00000000-0000-0000-0000-000000000104', '00000000-0000-0000-0000-000000000203', 'Coloração', 1, 22000, 22000, 35),
('00000000-0000-0000-0000-000000000906', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000705', '00000000-0000-0000-0000-000000000806', 'servico', '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000202', 'Corte', 1, 9000, 9000, 40);
INSERT INTO public.payments (id, account_id, order_id, method, amount_cents, paid_on) VALUES
('00000000-0000-0000-0000-000000001001', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000701', 'pix', 4500, CURRENT_DATE), ('00000000-0000-0000-0000-000000001002', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000702', 'dinheiro', 6000, CURRENT_DATE), ('00000000-0000-0000-0000-000000001003', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000703', 'credito', 5000, CURRENT_DATE);
INSERT INTO public.stock_movements (id, account_id, product_id, qty, reason, note) VALUES
('00000000-0000-0000-0000-000000001101', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000401', -1, 'venda', 'Comanda de Rafael Almeida'), ('00000000-0000-0000-0000-000000001102', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000402', 12, 'compra', 'Distribuidora Central');
INSERT INTO public.client_packages (id, account_id, client_id, package_id, name, validity_days, sale_commission_percent, price_cents, sold_on, status) VALUES
('00000000-0000-0000-0000-000000001201', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000502', '00000000-0000-0000-0000-000000000601', '3 Cortes', 90, 10, 24000, CURRENT_DATE - 20, 'ativo'), ('00000000-0000-0000-0000-000000001202', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000503', '00000000-0000-0000-0000-000000000602', '5 Barbas', 120, 10, 26000, CURRENT_DATE - 10, 'ativo');
INSERT INTO public.package_credits (id, account_id, client_package_id, service_id, position, internal_price_cents, status)
SELECT gen_random_uuid(), '00000000-0000-0000-0000-000000000001', cp.id, pi.service_id, gs.n, pi.internal_price_cents, 'falta_agendar' FROM public.client_packages cp JOIN public.package_items pi ON pi.package_id = cp.package_id CROSS JOIN generate_series(1, pi.qty) gs(n) WHERE cp.account_id = '00000000-0000-0000-0000-000000000001';
INSERT INTO public.payables (id, account_id, description, party_name, amount_cents, due_on, installment_index, installment_total) VALUES
('00000000-0000-0000-0000-000000001301', '00000000-0000-0000-0000-000000000001', 'Aluguel do salão', 'Imobiliária Aurora', 350000, CURRENT_DATE + 5, 1, 1),
('00000000-0000-0000-0000-000000001302', '00000000-0000-0000-0000-000000000001', 'Reposição de produtos', 'Distribuidora Central', 68000, CURRENT_DATE - 2, 1, 2),
('00000000-0000-0000-0000-000000001303', '00000000-0000-0000-0000-000000000001', 'Energia elétrica', 'Concessionária', 42000, CURRENT_DATE + 12, 1, 1),
('00000000-0000-0000-0000-000000001304', '00000000-0000-0000-0000-000000000001', 'Internet', 'Provedor', 12000, CURRENT_DATE - 30, 1, 1);
