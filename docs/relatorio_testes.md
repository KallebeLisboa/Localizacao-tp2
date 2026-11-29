# Relatório de Testes, Qualidade e Cobertura de Código

**Projeto:** Sistema de Registro e Acompanhamento de Ocorrências Urbanas (UrbanReport TP2)  
**Disciplina:** Técnicas de Programação 2 (CIC0417 — UnB)  
**Ambiente de Execução:** Linux (WSL2 / Ubuntu), Python 3.14.4, PostgreSQL 16 + PostGIS  
**Ferramentas:** `pytest`, `pytest-cov`, `black`, `flake8`, `bandit`

---

## 1. Resumo Executivo da Cobertura

A suíte automatizada de testes unitários e de integração atingiu **100% de cobertura de instruções** em todo o código-fonte do backend (`backend/app`), superando a meta mínima de **80%** exigida no planejamento e no pipeline de Integração Contínua (CI).

| Métrica | Resultado Obtido | Meta do Projeto | Status |
|---|---|---|---|
| **Testes Executados** | 533 aprovados (`533 passed`) | 100% aprovados | Aprovado |
| **Total de Instruções (`Stmts`)** | 1.441 | — | — |
| **Instruções Não Cobertas (`Miss`)** | 0 | — | — |
| **Cobertura Global (`Cover`)** | **100%** | $\ge 80\%$ | **Aprovado** |

---

## 2. Detalhamento de Cobertura por Módulo

| Módulo (`backend/app/...`) | Instruções (`Stmts`) | Não Cobertas (`Miss`) | Cobertura (`Cover`) |
|---|---|---|---|
| `app/main.py` | 37 | 0 | 100% |
| `app/database.py` | 12 | 0 | 100% |
| `app/models.py` | 70 | 0 | 100% |
| `app/criar_admin.py` | 18 | 0 | 100% |
| `app/api/deps.py` | 36 | 0 | 100% |
| `app/api/routes/auth.py` | 24 | 0 | 100% |
| `app/api/routes/categorias.py` | 31 | 0 | 100% |
| `app/api/routes/usuarios.py` | 25 | 0 | 100% |
| `app/core/config.py` | 7 | 0 | 100% |
| `app/core/exceptions.py` | 13 | 0 | 100% |
| `app/core/security.py` | 25 | 0 | 100% |
| `app/schemas/` (`categoria`, `comum`, `usuario`) | 49 | 0 | 100% |
| `app/services/` (`categoria_service`, `usuario_service`) | 119 | 0 | 100% |
| `app/ocorrencias/` (`erros`, `filtros`, `geo`, `portas`, `repositorio_sql`, `rotas`, `schemas`, `servico`) | 301 | 0 | 100% |
| `app/notificacoes/` (`erros`, `portas`, `repositorio_sql`, `rotas`, `schemas`, `servico`) | 246 | 0 | 100% |
| `app/estatisticas/` (`repositorio_sql`, `rotas`, `schemas`, `servico`) | 256 | 0 | 100% |
| `app/relatorios/` (`exportacao`, `repositorio_sql`, `rotas`, `schemas`, `servico`) | 142 | 0 | 100% |
| **TOTAL** | **1.441** | **0** | **100%** |

---

## 3. Estratégia de Testes e Refatoração

* **Isolamento Arquitetural (Portas e Adaptadores):** Os domínios de `ocorrencias`, `notificacoes`, `estatisticas` e `relatorios` separam regras de negócio puras (`servico.py`) de adaptadores de persistência (`repositorio_sql.py`), permitindo testes rápidos com dublês em memória (`fakes.py`) e testes de integração completos contra PostgreSQL/PostGIS real.
* **Validação de Regras de Negócio e Casos de Borda:** Cobertura integral de autenticação JWT, hash bcrypt, inativação lógica de usuários/categorias, restrição de perímetros geográficos no PostGIS, filtros combinados por *bounding box* e intervalo temporal, além de geração e exportação de relatórios gerenciais.
* **Análise Estática e Segurança:** Conformidade verificada com `black` (formatação), `flake8` (PEP 8 com limite de 88 caracteres) e `bandit` (ausência de vulnerabilidades estáticas).

---

## 4. Como Reproduzir Localmente

```bash
docker compose up -d
source venv/bin/activate
cd backend
pytest --cov=app --cov-report=term-missing --cov-report=html --cov-fail-under=80
