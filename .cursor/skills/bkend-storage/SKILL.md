---
name: bkend-storage
description: >
  bkend.ai file storage — presigned URL upload, CDN download, visibility.
  Triggers: bkend file, upload, download, presigned URL, storage, 파일, 스토리지.
---

# bkend.ai Storage

**Patterns**: [bkend-quickstart/reference.md](../bkend-quickstart/reference.md)

Use with **`bkend-expert`** subagent for file upload flows.

## Upload Flow (Single File)

```
1. POST /v1/files/presigned-url → { url, fileId }
2. PUT {url} + Content-Type + binary
3. POST /v1/files → register metadata
```

Presigned URL valid **15 minutes**.

## Visibility

| Level | Access |
|-------|--------|
| public | CDN, no expiry |
| private | Owner, presigned 1h |
| protected | Authenticated users |
| shared | Specified targets |

## Size Limits

Images 10MB, videos 100MB, documents 20MB

## MCP Workflow

No dedicated storage MCP tools — use `search_docs`:

- Query: `"file upload presigned url"`
- Doc ID: `7_code_examples_data`

## REST Endpoints

| Method | Endpoint |
|--------|----------|
| POST | /v1/files/presigned-url |
| POST | /v1/files |
| GET | /v1/files / /v1/files/:fileId |
| PATCH | /v1/files/:fileId |
| DELETE | /v1/files/:fileId |
| POST | /v1/files/:fileId/download-url |

Multipart: `/v1/files/multipart/*` for large files.

## Docs

- Storage: https://raw.githubusercontent.com/popup-studio-ai/bkend-docs/main/en/storage/01-overview.md
- MCP Storage: https://raw.githubusercontent.com/popup-studio-ai/bkend-docs/main/en/mcp/07-storage-tools.md
