#!/bin/bash
# commit: t/kas/kayit.sh "text"
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/kas && node --check src/kas.js && git add src/kas.js t/kas && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "kas: $1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_018xasW5RyFcLL6d9G1bkSZt"; git log --oneline | head -1
