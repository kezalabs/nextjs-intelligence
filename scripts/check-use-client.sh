#!/usr/bin/env bash
#
# check-use-client.sh
#
# Checks if a .tsx file uses client-only React APIs but is missing
# the 'use client' directive. Outputs a reminder if so.
#
# Usage: ./scripts/check-use-client.sh <file-path>
#
# This hook runs after editing .tsx files to catch missing 'use client'
# directives early, preventing runtime errors in Next.js App Router.

set -euo pipefail

FILE="${1:-}"

if [ -z "$FILE" ]; then
  echo "Usage: check-use-client.sh <file-path>"
  exit 0
fi

# Skip if file does not exist (may have been deleted)
if [ ! -f "$FILE" ]; then
  exit 0
fi

# Skip files that already have 'use client'
if head -5 "$FILE" | grep -q "'use client'\|\"use client\""; then
  exit 0
fi

# Skip files that have 'use server' (server actions don't need 'use client')
if head -5 "$FILE" | grep -q "'use server'\|\"use server\""; then
  exit 0
fi

# Client-only React hooks
CLIENT_HOOKS="useState\|useEffect\|useReducer\|useCallback\|useMemo\|useRef\|useContext\|useLayoutEffect\|useImperativeHandle\|useDebugValue\|useSyncExternalStore\|useTransition\|useDeferredValue\|useOptimistic\|useActionState"

# Client-only event handlers (as JSX props)
EVENT_HANDLERS="onClick\|onChange\|onSubmit\|onBlur\|onFocus\|onKeyDown\|onKeyUp\|onKeyPress\|onMouseDown\|onMouseUp\|onMouseEnter\|onMouseLeave\|onInput\|onScroll\|onWheel\|onDrag\|onDrop\|onTouchStart\|onTouchEnd"

# Browser-only APIs
BROWSER_APIS="window\.\|document\.\|localStorage\|sessionStorage\|navigator\.\|addEventListener"

NEEDS_CLIENT=false
REASONS=""

# Check for client hooks
if grep -n "\\b\\(${CLIENT_HOOKS}\\)\\s*(" "$FILE" > /dev/null 2>&1; then
  NEEDS_CLIENT=true
  MATCHED_HOOKS=$(grep -on "\\b\\(${CLIENT_HOOKS}\\)\\s*(" "$FILE" | head -3 | sed 's/($//' | tr '\n' ', ' | sed 's/, $//')
  REASONS="${REASONS}  - Client hooks found: ${MATCHED_HOOKS}\n"
fi

# Check for event handlers in JSX
if grep -n "\\(${EVENT_HANDLERS}\\)=" "$FILE" > /dev/null 2>&1; then
  NEEDS_CLIENT=true
  MATCHED_EVENTS=$(grep -on "\\(${EVENT_HANDLERS}\\)=" "$FILE" | head -3 | sed 's/=$//' | tr '\n' ', ' | sed 's/, $//')
  REASONS="${REASONS}  - Event handlers found: ${MATCHED_EVENTS}\n"
fi

# Check for browser APIs (but not in comments or strings -- rough check)
if grep -n "\\(${BROWSER_APIS}\\)" "$FILE" | grep -v "^\s*//" | grep -v "^\s*\*" > /dev/null 2>&1; then
  NEEDS_CLIENT=true
  REASONS="${REASONS}  - Browser APIs referenced (window, document, localStorage, etc.)\n"
fi

if [ "$NEEDS_CLIENT" = true ]; then
  echo ""
  echo "----------------------------------------------------------------------"
  echo "  REMINDER: ${FILE} may need 'use client'"
  echo "----------------------------------------------------------------------"
  echo "  This file uses client-only APIs but does not have a 'use client'"
  echo "  directive at the top. In Next.js App Router, components are server"
  echo "  components by default. Add 'use client' at the top of the file if"
  echo "  this component needs client-side interactivity."
  echo ""
  printf "${REASONS}"
  echo ""
  echo "  To fix, add this as the first line of the file:"
  echo "    'use client'"
  echo "----------------------------------------------------------------------"
  echo ""
fi

exit 0
