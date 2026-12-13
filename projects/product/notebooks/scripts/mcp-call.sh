#!/bin/bash
# usage: mcp.sh '<json-rpc body>'
curl -s -X POST http://127.0.0.1:28731/mcp -H "authorization: Bearer $GITHOST_TOKEN" -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' -H 'MCP-Protocol-Version: 2025-11-25' -d "$1"
