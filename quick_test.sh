#!/bin/bash

# CYBER-SENTINEL-IDS Quick Test Script
# Run this to test all major features

echo "============================================"
echo "🔍 CYBER-SENTINEL-IDS Quick Test"
echo "============================================"
echo ""

API="https://threat-watch.preview.emergentagent.com/api"
PASS=0
FAIL=0

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test function
test() {
  local name=$1
  local command=$2
  echo -n "Testing: $name... "
  
  if eval "$command" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ PASSED${NC}"
    ((PASS++))
  else
    echo -e "${RED}❌ FAILED${NC}"
    ((FAIL++))
  fi
}

# START TESTS

echo "1️⃣  API Health Checks"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test "API responds" "curl -s $API/ | grep -q 'operational'"
test "Dashboard stats" "curl -s $API/dashboard/stats | grep -q 'total_alerts'"
echo ""

echo "2️⃣  Alert Management"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test "Generate sample alerts" "curl -s -X POST $API/simulate/generate-alerts | grep -q 'alerts generated'"
test "List alerts" "curl -s $API/alerts | python3 -c 'import sys,json; exit(0 if len(json.load(sys.stdin)) > 0 else 1)'"

# Create a test alert
ALERT_ID=$(curl -s -X POST $API/alerts -H "Content-Type: application/json" -d '{
  "severity":"high",
  "title":"Quick Test Alert",
  "description":"Testing alert creation",
  "event_type":"test",
  "confidence":0.9,
  "tags":["test"]
}' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null)

test "Create alert" "[ ! -z '$ALERT_ID' ]"
test "Get single alert" "curl -s $API/alerts/$ALERT_ID | grep -q 'Quick Test Alert'"
test "Update alert status" "curl -s -X PATCH $API/alerts/$ALERT_ID -H 'Content-Type: application/json' -d '{\"status\":\"investigating\"}' | grep -q 'investigating'"
echo ""

echo "3️⃣  Detection Rules"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
RULE_ID=$(curl -s -X POST $API/rules -H "Content-Type: application/json" -d '{
  "name":"Quick Test Rule",
  "description":"Test rule",
  "rule_type":"sigma",
  "severity":"medium",
  "rule_content":"test",
  "tags":["test"]
}' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null)

test "Create rule" "[ ! -z '$RULE_ID' ]"
test "List rules" "curl -s $API/rules | python3 -c 'import sys,json; exit(0 if isinstance(json.load(sys.stdin), list) else 1)'"
test "Delete rule" "curl -s -X DELETE $API/rules/$RULE_ID | grep -q 'deleted successfully'"
echo ""

echo "4️⃣  Log Sources"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
SOURCE_ID=$(curl -s -X POST $API/log-sources -H "Content-Type: application/json" -d '{
  "name":"Quick Test Source",
  "source_type":"syslog",
  "config":{}
}' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null)

test "Create log source" "[ ! -z '$SOURCE_ID' ]"
test "List log sources" "curl -s $API/log-sources | python3 -c 'import sys,json; exit(0 if len(json.load(sys.stdin)) > 0 else 1)'"
echo ""

echo "5️⃣  Third-Party Connectors"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
CONN_ID=$(curl -s -X POST $API/connectors -H "Content-Type: application/json" -d '{
  "name":"Quick Test Connector",
  "connector_type":"elasticsearch",
  "config":{"url":"https://test.com"}
}' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null)

test "Create connector" "[ ! -z '$CONN_ID' ]"
test "List connectors" "curl -s $API/connectors | python3 -c 'import sys,json; exit(0 if len(json.load(sys.stdin)) > 0 else 1)'"
echo ""

echo "6️⃣  Assets"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
ASSET_ID=$(curl -s -X POST $API/assets -H "Content-Type: application/json" -d '{
  "name":"Quick Test Server",
  "asset_type":"server",
  "ip_address":"10.0.0.1",
  "criticality":"high",
  "tags":["test"]
}' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null)

test "Create asset" "[ ! -z '$ASSET_ID' ]"
test "List assets" "curl -s $API/assets | python3 -c 'import sys,json; exit(0 if len(json.load(sys.stdin)) > 0 else 1)'"
echo ""

echo "7️⃣  Evidence & Audit"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test "Create evidence" "curl -s -X POST $API/evidence -H 'Content-Type: application/json' -d '{\"alert_id\":\"$ALERT_ID\",\"evidence_type\":\"log_slice\",\"content\":\"test\",\"metadata\":{}}' | grep -q 'id'"
test "Get evidence by alert" "curl -s $API/evidence/alert/$ALERT_ID | python3 -c 'import sys,json; exit(0 if isinstance(json.load(sys.stdin), list) else 1)'"
test "Create audit log" "curl -s -X POST $API/audit -H 'Content-Type: application/json' -d '{\"action\":\"test\",\"user\":\"test@test.com\",\"resource_type\":\"alert\",\"resource_id\":\"$ALERT_ID\",\"details\":{}}' | grep -q 'created'"
test "List audit logs" "curl -s $API/audit | python3 -c 'import sys,json; exit(0 if isinstance(json.load(sys.stdin), list) else 1)'"
echo ""

echo "8️⃣  Playbooks"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
PLAYBOOK_ID=$(curl -s -X POST $API/playbooks -H "Content-Type: application/json" -d '{
  "name":"Quick Test Playbook",
  "description":"Test playbook",
  "trigger_conditions":["test"],
  "actions":[{"action":"test"}],
  "requires_approval":true,
  "auto_execute":false
}' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null)

test "Create playbook" "[ ! -z '$PLAYBOOK_ID' ]"
test "List playbooks" "curl -s $API/playbooks | python3 -c 'import sys,json; exit(0 if len(json.load(sys.stdin)) > 0 else 1)'"
echo ""

# Summary
echo "============================================"
echo "📊 TEST SUMMARY"
echo "============================================"
echo -e "${GREEN}✅ Passed: $PASS${NC}"
echo -e "${RED}❌ Failed: $FAIL${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ $FAIL -eq 0 ]; then
  echo -e "${GREEN}🎉 All tests PASSED! System is working correctly.${NC}"
  echo ""
  echo "✨ Next Steps:"
  echo "  1. Open https://threat-watch.preview.emergentagent.com in browser"
  echo "  2. Click 'Generate Sample Alerts' to see the system in action"
  echo "  3. Explore all tabs: Dashboard, Alerts, Rules, Playbooks, Architecture"
  echo "  4. Read detailed docs: /app/DETAILED_USE_CASES.md"
  echo "  5. See testing guide: /app/TESTING_GUIDE.md"
  exit 0
else
  echo -e "${YELLOW}⚠️  Some tests failed. Check logs:${NC}"
  echo "  - Backend logs: tail /var/log/supervisor/backend.err.log"
  echo "  - Frontend logs: tail /var/log/supervisor/frontend.err.log"
  echo "  - MongoDB: sudo systemctl status mongod"
  exit 1
fi
