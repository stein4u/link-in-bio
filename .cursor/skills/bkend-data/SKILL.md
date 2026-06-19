---
name: bkend-data
description: >
  bkend.ai database — tables, CRUD, filters, indexes, schema versions.
  Triggers: bkend table, CRUD, schema, filter, index, relation, 테이블, 데이터.
---

# bkend.ai Database

**Patterns**: [bkend-quickstart/reference.md](../bkend-quickstart/reference.md)

Use with **`bkend-expert`** subagent for MCP table/data operations.

## Column Types

String, Number, Boolean, Date, Array, Object, Mixed

## System Fields

| Field | Description |
|-------|-------------|
| id | Unique ID (use `id`, not `_id`) |
| createdBy | Creator user ID |
| createdAt / updatedAt | Timestamps |

## MCP Table Tools

| Tool | Purpose |
|------|---------|
| `backend_table_create` | Create table |
| `backend_table_list` / `backend_table_get` | List / detail + schema |
| `backend_field_manage` | Add/modify/delete fields |
| `backend_index_manage` | Indexes |
| `backend_schema_version_*` | Version history / rollback |

## MCP Data CRUD

| Tool | Purpose |
|------|---------|
| `backend_data_list` | Filter, sort, paginate |
| `backend_data_get` | Single record |
| `backend_data_create` / `_update` / `_delete` | Write ops |

All data tools need org/project/env from `get_context`.

### Filter Operators

`$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`, `$in`, `$nin`

## REST Data API

```
GET    /v1/data/{table}
POST   /v1/data/{table}
GET    /v1/data/{table}/{id}
PATCH  /v1/data/{table}/{id}
DELETE /v1/data/{table}/{id}
```

Query: `?filter[field]=value`, `?search=keyword`, `?sort=field:desc`, `?page=1&limit=20`

## search_docs IDs

| Doc ID | Content |
|--------|---------|
| `4_howto_implement_data_crud` | CRUD patterns |
| `7_code_examples_data` | Code examples |

## Work Rules

1. Update `docs/02-design/data-model.md` before schema changes
2. Add indexes for filtered/sorted fields
3. Run `gap-detector` after implementing data layer

## Docs

- MCP Table Tools: https://raw.githubusercontent.com/popup-studio-ai/bkend-docs/main/en/mcp/04-table-tools.md
- MCP Data Tools: https://raw.githubusercontent.com/popup-studio-ai/bkend-docs/main/en/mcp/05-data-tools.md
