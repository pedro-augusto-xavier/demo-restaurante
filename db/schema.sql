-- Banco do demo de restaurante. Rodar UMA vez, como dono do banco (no SQL Editor do Neon),
-- num projeto Neon SÓ de demos — nunca no banco de um cliente de verdade.
-- Foi assim que o projeto "demos" (região aws-sa-east-1, banco "demos") foi montado.

CREATE SCHEMA restaurante;
COMMENT ON SCHEMA restaurante IS 'Demo Casa Alecrim (dados fictícios, apagados após 24 h)';

CREATE TABLE restaurante.reservas (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo text NOT NULL UNIQUE CHECK (codigo ~ '^R-[A-Z2-9]{5}$'),
  nome text NOT NULL CHECK (char_length(nome) BETWEEN 2 AND 60),
  telefone text NOT NULL CHECK (telefone ~ '^[0-9]{8,15}$'),
  dia date NOT NULL,
  horario time NOT NULL,
  pessoas smallint NOT NULL CHECK (pessoas BETWEEN 1 AND 20),
  comemoracao boolean NOT NULL DEFAULT false,
  idioma text NOT NULL CHECK (idioma IN ('pt', 'en')),
  ip_hash text NOT NULL CHECK (ip_hash ~ '^[0-9a-f]{64}$'), -- HMAC do IP; o IP puro nunca é gravado
  criado_em timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE restaurante.pedidos (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo text NOT NULL UNIQUE CHECK (codigo ~ '^P-[A-Z2-9]{5}$'),
  nome text NOT NULL CHECK (char_length(nome) BETWEEN 2 AND 60),
  telefone text NOT NULL CHECK (telefone ~ '^[0-9]{8,15}$'),
  observacao text CHECK (char_length(observacao) <= 200),
  itens jsonb NOT NULL CHECK (jsonb_typeof(itens) = 'array' AND jsonb_array_length(itens) BETWEEN 1 AND 15),
  total_centavos integer NOT NULL CHECK (total_centavos > 0 AND total_centavos <= 500000),
  pronto_em timestamptz NOT NULL,
  idioma text NOT NULL CHECK (idioma IN ('pt', 'en')),
  ip_hash text NOT NULL CHECK (ip_hash ~ '^[0-9a-f]{64}$'),
  criado_em timestamptz NOT NULL DEFAULT now()
);

-- limites por IP e limpeza diária consultam por (ip_hash, criado_em) e por criado_em
CREATE INDEX reservas_ip_criado ON restaurante.reservas (ip_hash, criado_em);
CREATE INDEX reservas_criado ON restaurante.reservas (criado_em);
CREATE INDEX pedidos_ip_criado ON restaurante.pedidos (ip_hash, criado_em);
CREATE INDEX pedidos_criado ON restaurante.pedidos (criado_em);

-- Papel do site: só lê, grava e apaga nessas duas tabelas. Sem UPDATE, sem criar nada, sem ser admin.
-- No Neon: crie o papel "restaurante_app" pelo painel (Roles) ou pela API, com acesso de leitura e
-- escrita ao schema "restaurante" do banco "demos"; depois rode o resto abaixo para tirar o que sobra.
REVOKE UPDATE, TRUNCATE, REFERENCES, TRIGGER ON ALL TABLES IN SCHEMA restaurante FROM restaurante_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA restaurante REVOKE UPDATE, TRUNCATE, REFERENCES, TRIGGER ON TABLES FROM restaurante_app;
REVOKE CREATE ON SCHEMA restaurante FROM restaurante_app;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON SCHEMA public FROM restaurante_app;

-- Conferência (deve mostrar só DELETE, INSERT, SELECT em cada tabela):
-- SELECT table_name, string_agg(privilege_type, ', ' ORDER BY privilege_type)
-- FROM information_schema.role_table_grants WHERE grantee = 'restaurante_app' GROUP BY table_name;
