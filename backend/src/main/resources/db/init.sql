-- Enable UUID extension for PostgreSQL
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Quaisquer outros scripts DDL que voce quiser forçar antes do Spring rodar vão vir aqui.
-- O hibernate.ddl-auto=update do Spring Boot já criará as tables.
