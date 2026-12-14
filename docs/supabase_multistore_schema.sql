-- ============================================================================
-- Remote Board SaaS (Montevideo / Uruguay) - Esquema Multi-Comercio Supabase
-- Ejecutar en el SQL Editor de Supabase para habilitar persistencia cloud
-- ============================================================================

-- 1. Tabla única de sorteos oficiales de La Banca (compartida por todos los TVs)
CREATE TABLE IF NOT EXISTS public.rb_global_draws (
    id TEXT PRIMARY KEY DEFAULT 'uy_official',
    fecha_general TEXT NOT NULL DEFAULT '',
    quiniela_vespertina JSONB NOT NULL DEFAULT '{"fecha":"","numeros":[]}'::jsonb,
    tombola_vespertina JSONB NOT NULL DEFAULT '{"fecha":"","numeros":[]}'::jsonb,
    quiniela_nocturna JSONB NOT NULL DEFAULT '{"fecha":"","numeros":[]}'::jsonb,
    tombola_nocturna JSONB NOT NULL DEFAULT '{"fecha":"","numeros":[]}'::jsonb,
    cinco_de_oro JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2. Tabla de comercios / salones suscriptos (aislamiento por slug)
CREATE TABLE IF NOT EXISTS public.rb_stores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(64) UNIQUE NOT NULL,
    store_type VARCHAR(24) NOT NULL DEFAULT 'comercio'
        CHECK (store_type IN ('kiosko', 'comercio')),
    language VARCHAR(8) NOT NULL DEFAULT 'es'
        CHECK (language IN ('es', 'en', 'zh')),
    nombre_comercio VARCHAR(120) NOT NULL,
    pin_hash VARCHAR(64) NOT NULL,
    plan_status VARCHAR(24) NOT NULL DEFAULT 'active'
        CHECK (plan_status IN ('trial', 'active', 'past_due', 'suspended')),
    paid_until DATE,
    is_paused BOOLEAN NOT NULL DEFAULT false,
    rotation_seconds INT NOT NULL DEFAULT 60,
    cinco_de_oro_tema VARCHAR(24) NOT NULL DEFAULT 'blue',
    active_screens JSONB NOT NULL DEFAULT '{
      "quinielaVespertina": true,
      "tombolaVespertina": true,
      "quinielaNocturna": true,
      "tombolaNocturna": true,
      "cincoDeOroSorteo": true,
      "cincoDeOro": true
    }'::jsonb,
    promociones JSONB NOT NULL DEFAULT '[]'::jsonb,
    medios_pago JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_rb_stores_slug ON public.rb_stores(slug);
CREATE INDEX IF NOT EXISTS idx_rb_stores_plan_status ON public.rb_stores(plan_status);

-- Migración rápida para bases existentes (ejecutar en Supabase SQL Editor si la tabla ya existía):
ALTER TABLE public.rb_stores ADD COLUMN IF NOT EXISTS language VARCHAR(8) NOT NULL DEFAULT 'es';
ALTER TABLE public.rb_stores ALTER COLUMN pin_hash TYPE TEXT;

-- ============================================================================
-- HARDENING SUPABASE: Row Level Security (RLS) estricto
-- Bloquea todo acceso directo con anon/authenticated key; solo el backend con
-- service_role (que bypasea RLS) puede leer/escribir rb_stores y rb_global_draws.
-- ============================================================================
ALTER TABLE public.rb_stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rb_stores FORCE ROW LEVEL SECURITY;
ALTER TABLE public.rb_global_draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rb_global_draws FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.rb_stores FROM anon, authenticated;
REVOKE ALL ON TABLE public.rb_global_draws FROM anon, authenticated;
