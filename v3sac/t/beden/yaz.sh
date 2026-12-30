#!/bin/bash
# commit with the usual lines: t/beden/yaz.sh "text"
cd "$(dirname "$0")/../.." && git add -A . && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_018xasW5RyFcLL6d9G1bkSZt" && git log --oneline | head -1
