-- Comandos SQL para configurar o Supabase para o FitManager

-- 1. Criar a tabela de alunos
CREATE TABLE IF NOT EXISTS public.students (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL,
    registration_number text NOT NULL UNIQUE,
    course text NOT NULL, -- Usado como Objetivo Principal
    status text DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Habilitar segurança em nível de linha (RLS)
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- 3. Criar política de acesso (Permitir tudo para fins de teste)
-- Obs: Em produção, mude para políticas baseadas em autenticação
CREATE POLICY "Acesso Total" ON public.students FOR ALL USING (true);

-- 4. Inserir dados de exemplo (Opcional)
INSERT INTO public.students (name, email, registration_number, course, status)
VALUES 
('Beatriz Santos', 'beatriz@fitness.com', 'CPF-001', 'Hipertrofia', 'active'),
('Carlos Silva', 'carlos@gym.com', 'CPF-002', 'Emagrecimento', 'active'),
('Daniele Lima', 'dani@runner.com', 'CPF-003', 'Performance', 'suspended')
ON CONFLICT DO NOTHING;
