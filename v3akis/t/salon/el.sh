cd "$(dirname "$0")/../.."; ID=$1 AD=${2:-eller} KOL=${3:-9} U=${U:-60} node t/salon/eller_n.js "$4" 2>&1 | grep -v "^$" | cut -c1-${CUT:-160} | tail -${T:-3}
