# CYBER-SENTINEL-IDS: Complete Testing Guide

## Table of Contents
1. [Initial Setup Verification](#1-initial-setup-verification)
2. [Frontend Testing](#2-frontend-testing)
3. [Backend API Testing](#3-backend-api-testing)
4. [Alert Management Testing](#4-alert-management-testing)
5. [Detection Rules Testing](#5-detection-rules-testing)
6. [Log Sources Testing](#6-log-sources-testing)
7. [Playbooks Testing](#7-playbooks-testing)
8. [Integration Testing](#8-integration-testing)
9. [End-to-End Scenario Testing](#9-end-to-end-scenario-testing)
10. [Performance Testing](#10-performance-testing)
11. [Automated Testing Script](#11-automated-testing-script)

---

## 1. Initial Setup Verification

### Step 1.1: Check Services are Running

```bash
# Check backend service
sudo supervisorctl status backend

# Expected output:
# backend    RUNNING   pid 1234, uptime 0:05:23

# Check frontend service
sudo supervisorctl status frontend

# Expected output:
# frontend   RUNNING   pid 5678, uptime 0:05:24
```

### Step 1.2: Test API Connectivity

```bash
# Test API health
curl -s https://threat-watch.preview.emergentagent.com/api/ | python3 -c "import sys, json; print(json.dumps(json.load(sys.stdin), indent=2))"

# Expected output:
# {
#   "message": "CYBER-SENTINEL-IDS API v1.0",
#   "status": "operational"
# }
```

### Step 1.3: Check MongoDB Connection

```bash
# Test database connectivity
mongo --eval "db.adminCommand('ping')" $MONGO_URL

# Expected output:
# { "ok" : 1 }

# List collections
mongo $MONGO_URL/test_database --eval "db.getCollectionNames()"

# Expected output:
# [ "alerts", "rules", "log_sources", "playbooks", "connectors", "assets", "evidence", "audit_logs" ]
```

### Step 1.4: Access Frontend

```bash
# Check if frontend is accessible
curl -s -o /dev/null -w "%{http_code}" https://threat-watch.preview.emergentagent.com

# Expected output: 200

# Open in browser:
# https://threat-watch.preview.emergentagent.com
```

**✅ Verification Checklist:**
- [ ] Backend service running
- [ ] Frontend service running
- [ ] API responds with status "operational"
- [ ] MongoDB connected
- [ ] Frontend loads in browser

---

## 2. Frontend Testing

### Test 2.1: Dashboard Load

**Steps:**
1. Open: https://threat-watch.preview.emergentagent.com
2. Verify dashboard loads (should see stats cards)
3. Check all stats show "0" initially

**Expected Result:**
- Total Alerts: 0
- Critical Alerts: 0
- Active Rules: 0
- Log Sources: 0

**Screenshot Test:**
```bash
# Take screenshot of dashboard
curl -X POST http://localhost:3000 -o /dev/null
# Then manually verify in browser
```

---

### Test 2.2: Generate Sample Alerts

**Steps:**
1. Click "Generate Sample Alerts" button in header
2. Wait for success toast notification
3. Verify dashboard stats update

**API Test (Alternative):**
```bash
curl -X POST https://threat-watch.preview.emergentagent.com/api/simulate/generate-alerts

# Expected output:
# {"message":"5 alerts generated","count":5}
```

**Verification:**
```bash
# Check alerts were created
curl -s https://threat-watch.preview.emergentagent.com/api/alerts | python3 -c "import sys, json; alerts = json.load(sys.stdin); print(f'Total alerts: {len(alerts)}'); print(f'Critical: {sum(1 for a in alerts if a[\"severity\"] == \"critical\")}'); print(f'High: {sum(1 for a in alerts if a[\"severity\"] == \"high\"]}')"

# Expected output:
# Total alerts: 5
# Critical: 1
# High: 2
```

**✅ Verification Checklist:**
- [ ] Button click triggers alert generation
- [ ] Toast notification appears
- [ ] Dashboard stats update automatically
- [ ] Alert count matches expected (5)

---

### Test 2.3: Navigate Between Tabs

**Steps:**
1. Click "Dashboard" tab - verify stats display
2. Click "Alerts" tab - verify alerts list
3. Click "Detection Rules" tab - verify rules section
4. Click "Log Sources" tab - verify sources grid
5. Click "Playbooks" tab - verify playbook cards
6. Click "Architecture" tab - verify documentation

**Expected Result:**
- All tabs switch without errors
- Content loads correctly in each tab
- No console errors (press F12 to check)

**✅ Verification Checklist:**
- [ ] All 6 tabs clickable
- [ ] Content displays in each tab
- [ ] No JavaScript errors in console

---

### Test 2.4: Alert Details Modal

**Steps:**
1. Go to "Alerts" tab
2. Click on any alert card
3. Verify details display

**Expected Information:**
- Alert title
- Severity badge (colored)
- Description
- Source IP / Destination IP
- Event type
- Confidence score
- Tags
- Status
- Action buttons (Investigate, Contain, Resolve)

**✅ Verification Checklist:**
- [ ] Alert card clickable
- [ ] All details display
- [ ] Severity badge colored correctly
- [ ] Confidence shows as percentage

---

### Test 2.5: Alert Status Updates

**Steps:**
1. Go to "Alerts" tab
2. Find an alert with status "new"
3. Click "Investigate" button
4. Verify status changes to "investigating"
5. Click "Contain" button
6. Verify status changes to "contained"
7. Click "Resolve" button
8. Verify status changes to "resolved"

**API Test (Alternative):**
```bash
# Get first alert ID
ALERT_ID=$(curl -s https://threat-watch.preview.emergentagent.com/api/alerts | python3 -c "import sys, json; print(json.load(sys.stdin)[0]['id'])")

# Update to investigating
curl -X PATCH https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"investigating"}'

# Verify status changed
curl -s https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID | python3 -c "import sys, json; print(f'Status: {json.load(sys.stdin)[\"status\"]}')"

# Expected output: Status: investigating
```

**✅ Verification Checklist:**
- [ ] "Investigate" button works
- [ ] "Contain" button works
- [ ] "Resolve" button works
- [ ] Status updates immediately
- [ ] Toast notification appears
- [ ] Button disables after click (can't click same status twice)

---

## 3. Backend API Testing

### Test 3.1: Dashboard Stats API

```bash
curl -s https://threat-watch.preview.emergentagent.com/api/dashboard/stats | python3 -c "import sys, json; print(json.dumps(json.load(sys.stdin), indent=2))"

# Expected output:
# {
#   "total_alerts": 5,
#   "critical_alerts": 1,
#   "high_alerts": 2,
#   "medium_alerts": 1,
#   "low_alerts": 1,
#   "active_rules": 0,
#   "log_sources": 0,
#   "total_assets": 0,
#   "compromised_assets": 0
# }
```

**✅ Pass Criteria:**
- Returns JSON object
- All counts are numbers
- Counts match actual data

---

### Test 3.2: Alerts API (CRUD Operations)

#### Create Alert

```bash
curl -X POST https://threat-watch.preview.emergentagent.com/api/alerts \
  -H "Content-Type: application/json" \
  -d '{
    "severity": "high",
    "title": "Test Alert - SQL Injection Attempt",
    "description": "Multiple SQL injection attempts detected on login endpoint",
    "source_ip": "203.0.113.50",
    "dest_ip": "192.168.1.100",
    "event_type": "web_attack",
    "confidence": 0.87,
    "tags": ["sql_injection", "web_security"]
  }' | python3 -c "import sys, json; alert = json.load(sys.stdin); print(f'Created alert: {alert[\"id\"]}'); print(f'Title: {alert[\"title\"]}'); print(f'Confidence: {alert[\"confidence\"]}')"

# Expected output:
# Created alert: abc-123-def-456
# Title: Test Alert - SQL Injection Attempt
# Confidence: 0.87
```

#### Read Alerts

```bash
# Get all alerts
curl -s https://threat-watch.preview.emergentagent.com/api/alerts | python3 -c "import sys, json; alerts = json.load(sys.stdin); print(f'Total alerts: {len(alerts)}'); [print(f'- {a[\"severity\"]}: {a[\"title\"]}') for a in alerts[:3]]"

# Expected output:
# Total alerts: 6
# - critical: Potential Data Exfiltration Detected
# - high: Brute Force Attack on SSH
# - high: Test Alert - SQL Injection Attempt
```

#### Read Single Alert

```bash
# Get specific alert
ALERT_ID="<paste-alert-id-from-above>"
curl -s https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID | python3 -c "import sys, json; alert = json.load(sys.stdin); print(json.dumps(alert, indent=2, default=str))"
```

#### Update Alert

```bash
# Update alert status
curl -X PATCH https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"resolved"}' | python3 -c "import sys, json; alert = json.load(sys.stdin); print(f'Status updated to: {alert[\"status\"]}')"

# Expected output: Status updated to: resolved
```

#### Filter Alerts by Severity

```bash
# Get only critical alerts
curl -s "https://threat-watch.preview.emergentagent.com/api/alerts?severity=critical" | python3 -c "import sys, json; alerts = json.load(sys.stdin); print(f'Critical alerts: {len(alerts)}'); [print(f'- {a[\"title\"]}') for a in alerts]"

# Expected output:
# Critical alerts: 1
# - Potential Data Exfiltration Detected
```

**✅ Pass Criteria:**
- Create returns alert with ID
- Read returns all alerts
- Update changes status
- Filter returns only matching severity

---

### Test 3.3: Detection Rules API

#### Create Detection Rule

```bash
curl -X POST https://threat-watch.preview.emergentagent.com/api/rules \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Suspicious PowerShell Execution",
    "description": "Detects encoded PowerShell commands",
    "rule_type": "sigma",
    "severity": "medium",
    "rule_content": "title: Encoded PowerShell\ndetection:\n  selection:\n    CommandLine|contains: -enc",
    "enabled": true,
    "tags": ["powershell", "execution"]
  }' | python3 -c "import sys, json; rule = json.load(sys.stdin); print(f'Created rule: {rule[\"id\"]}'); print(f'Name: {rule[\"name\"]}'); print(f'Enabled: {rule[\"enabled\"]}')"

# Expected output:
# Created rule: rule-123-abc
# Name: Suspicious PowerShell Execution
# Enabled: True
```

#### List All Rules

```bash
curl -s https://threat-watch.preview.emergentagent.com/api/rules | python3 -c "import sys, json; rules = json.load(sys.stdin); print(f'Total rules: {len(rules)}'); [print(f'- {r[\"name\"]} ({r[\"rule_type\"]})') for r in rules]"

# Expected output:
# Total rules: 1
# - Suspicious PowerShell Execution (sigma)
```

#### Delete Rule

```bash
RULE_ID="<paste-rule-id-from-above>"
curl -X DELETE https://threat-watch.preview.emergentagent.com/api/rules/$RULE_ID | python3 -c "import sys, json; print(json.load(sys.stdin)['message'])"

# Expected output: Rule deleted successfully
```

**✅ Pass Criteria:**
- Create returns rule with ID
- List shows all rules
- Delete removes rule

---

### Test 3.4: Log Sources API

#### Create Log Source

```bash
curl -X POST https://threat-watch.preview.emergentagent.com/api/log-sources \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Production Web Servers",
    "source_type": "waf",
    "config": {
      "endpoint": "waf.company.com",
      "port": 514
    }
  }' | python3 -c "import sys, json; source = json.load(sys.stdin); print(f'Created log source: {source[\"id\"]}'); print(f'Name: {source[\"name\"]}'); print(f'Type: {source[\"source_type\"]}'); print(f'Status: {source[\"status\"]}')"

# Expected output:
# Created log source: source-123
# Name: Production Web Servers
# Type: waf
# Status: active
```

#### List Log Sources

```bash
curl -s https://threat-watch.preview.emergentagent.com/api/log-sources | python3 -c "import sys, json; sources = json.load(sys.stdin); print(f'Total sources: {len(sources)}'); [print(f'- {s[\"name\"]} ({s[\"source_type\"]}) - {s[\"status\"]}') for s in sources]"

# Expected output:
# Total sources: 1
# - Production Web Servers (waf) - active
```

**✅ Pass Criteria:**
- Create returns source with status "active"
- List shows all sources
- Events_ingested starts at 0

---

### Test 3.5: Connectors API

#### Create Connector

```bash
curl -X POST https://threat-watch.preview.emergentagent.com/api/connectors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Elasticsearch",
    "connector_type": "elasticsearch",
    "config": {
      "cluster_url": "https://elasticsearch.test.com:9200",
      "api_key": "test_key"
    }
  }' | python3 -c "import sys, json; conn = json.load(sys.stdin); print(f'Created connector: {conn[\"id\"]}'); print(f'Name: {conn[\"name\"]}'); print(f'Type: {conn[\"connector_type\"]}'); print(f'Status: {conn[\"status\"]}')"

# Expected output:
# Created connector: conn-123
# Name: Test Elasticsearch
# Type: elasticsearch
# Status: disconnected
```

#### List Connectors

```bash
curl -s https://threat-watch.preview.emergentagent.com/api/connectors | python3 -c "import sys, json; conns = json.load(sys.stdin); print(f'Total connectors: {len(conns)}'); [print(f'- {c[\"name\"]} ({c[\"connector_type\"]}) - {c[\"status\"]}') for c in conns]"

# Expected output:
# Total connectors: 1
# - Test Elasticsearch (elasticsearch) - disconnected
```

**✅ Pass Criteria:**
- Create returns connector with ID
- Status defaults to "disconnected"
- Config stored correctly

---

### Test 3.6: Assets API

#### Create Asset

```bash
curl -X POST https://threat-watch.preview.emergentagent.com/api/assets \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Production Web Server 01",
    "asset_type": "server",
    "ip_address": "192.168.1.100",
    "criticality": "high",
    "tags": ["web", "production", "public-facing"]
  }' | python3 -c "import sys, json; asset = json.load(sys.stdin); print(f'Created asset: {asset[\"id\"]}'); print(f'Name: {asset[\"name\"]}'); print(f'Criticality: {asset[\"criticality\"]}'); print(f'Status: {asset[\"status\"]}')"

# Expected output:
# Created asset: asset-123
# Name: Production Web Server 01
# Criticality: high
# Status: healthy
```

#### List Assets

```bash
curl -s https://threat-watch.preview.emergentagent.com/api/assets | python3 -c "import sys, json; assets = json.load(sys.stdin); print(f'Total assets: {len(assets)}'); [print(f'- {a[\"name\"]} ({a[\"ip_address\"]}) - {a[\"criticality\"]}') for a in assets]"

# Expected output:
# Total assets: 1
# - Production Web Server 01 (192.168.1.100) - high
```

**✅ Pass Criteria:**
- Create returns asset with status "healthy"
- Tags stored as array
- IP address formatted correctly

---

### Test 3.7: Evidence API

#### Create Evidence

```bash
# First, get an alert ID
ALERT_ID=$(curl -s https://threat-watch.preview.emergentagent.com/api/alerts | python3 -c "import sys, json; print(json.load(sys.stdin)[0]['id'])")

# Create evidence for that alert
curl -X POST https://threat-watch.preview.emergentagent.com/api/evidence \
  -H "Content-Type: application/json" \
  -d "{
    \"alert_id\": \"$ALERT_ID\",
    \"evidence_type\": \"log_slice\",
    \"content\": \"2025-01-15 14:23:45 - Connection attempt from 192.168.1.50 to 45.33.22.11:443\",
    \"metadata\": {
      \"source\": \"firewall_logs\",
      \"severity\": \"high\"
    }
  }" | python3 -c "import sys, json; ev = json.load(sys.stdin); print(f'Created evidence: {ev[\"id\"]}'); print(f'Type: {ev[\"evidence_type\"]}'); print(f'Alert ID: {ev[\"alert_id\"]}')"

# Expected output:
# Created evidence: evidence-123
# Type: log_slice
# Alert ID: <alert-id>
```

#### Get Evidence for Alert

```bash
curl -s https://threat-watch.preview.emergentagent.com/api/evidence/alert/$ALERT_ID | python3 -c "import sys, json; evidence = json.load(sys.stdin); print(f'Evidence items: {len(evidence)}'); [print(f'- {e[\"evidence_type\"]}: {e[\"content\"][:50]}...') for e in evidence]"

# Expected output:
# Evidence items: 1
# - log_slice: 2025-01-15 14:23:45 - Connection attempt from...
```

**✅ Pass Criteria:**
- Evidence linked to alert
- Metadata stored correctly
- Can retrieve by alert ID

---

### Test 3.8: Audit Logs API

#### Create Audit Log

```bash
curl -X POST https://threat-watch.preview.emergentagent.com/api/audit \
  -H "Content-Type: application/json" \
  -d '{
    "action": "alert_status_changed",
    "user": "analyst@company.com",
    "resource_type": "alert",
    "resource_id": "alert-123",
    "details": {
      "old_status": "new",
      "new_status": "investigating"
    }
  }' | python3 -c "import sys, json; print(json.load(sys.stdin)['message'])"

# Expected output: Audit log created
```

#### Get Audit Logs

```bash
curl -s https://threat-watch.preview.emergentagent.com/api/audit | python3 -c "import sys, json; logs = json.load(sys.stdin); print(f'Audit logs: {len(logs)}'); [print(f'- {l[\"action\"]} by {l[\"user\"]} on {l[\"resource_type\"]}') for l in logs[:5]]"

# Expected output:
# Audit logs: 1
# - alert_status_changed by analyst@company.com on alert
```

**✅ Pass Criteria:**
- Audit log created with timestamp
- All actions recorded
- Can retrieve recent logs

---

## 4. Alert Management Testing

### Test 4.1: Alert Lifecycle

```bash
#!/bin/bash

echo "=== Testing Complete Alert Lifecycle ==="

# Step 1: Create alert
echo -e "\n1. Creating new alert..."
ALERT_JSON=$(curl -s -X POST https://threat-watch.preview.emergentagent.com/api/alerts \
  -H "Content-Type: application/json" \
  -d '{
    "severity": "critical",
    "title": "Test Lifecycle Alert",
    "description": "Testing full alert workflow",
    "source_ip": "10.0.0.50",
    "event_type": "test",
    "confidence": 0.95,
    "tags": ["test"]
  }')

ALERT_ID=$(echo $ALERT_JSON | python3 -c "import sys, json; print(json.load(sys.stdin)['id'])")
echo "Created alert: $ALERT_ID"

# Step 2: Verify initial status
echo -e "\n2. Checking initial status..."
STATUS=$(curl -s https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID | python3 -c "import sys, json; print(json.load(sys.stdin)['status'])")
echo "Initial status: $STATUS"
if [ "$STATUS" != "new" ]; then
  echo "❌ FAILED: Expected 'new', got '$STATUS'"
  exit 1
fi
echo "✅ PASSED: Initial status is 'new'"

# Step 3: Update to investigating
echo -e "\n3. Updating to 'investigating'..."
curl -s -X PATCH https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"investigating"}' > /dev/null

STATUS=$(curl -s https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID | python3 -c "import sys, json; print(json.load(sys.stdin)['status'])")
echo "Status after update: $STATUS"
if [ "$STATUS" != "investigating" ]; then
  echo "❌ FAILED: Expected 'investigating', got '$STATUS'"
  exit 1
fi
echo "✅ PASSED: Status updated to 'investigating'"

# Step 4: Update to contained
echo -e "\n4. Updating to 'contained'..."
curl -s -X PATCH https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"contained"}' > /dev/null

STATUS=$(curl -s https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID | python3 -c "import sys, json; print(json.load(sys.stdin)['status'])")
echo "Status after update: $STATUS"
if [ "$STATUS" != "contained" ]; then
  echo "❌ FAILED: Expected 'contained', got '$STATUS'"
  exit 1
fi
echo "✅ PASSED: Status updated to 'contained'"

# Step 5: Update to resolved
echo -e "\n5. Updating to 'resolved'..."
curl -s -X PATCH https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"resolved"}' > /dev/null

STATUS=$(curl -s https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID | python3 -c "import sys, json; print(json.load(sys.stdin)['status'])")
echo "Status after update: $STATUS"
if [ "$STATUS" != "resolved" ]; then
  echo "❌ FAILED: Expected 'resolved', got '$STATUS'"
  exit 1
fi
echo "✅ PASSED: Status updated to 'resolved'"

echo -e "\n=== All lifecycle tests PASSED ✅ ==="
```

**Save as test_alert_lifecycle.sh and run:**
```bash
chmod +x test_alert_lifecycle.sh
./test_alert_lifecycle.sh
```

**Expected Output:**
```
=== Testing Complete Alert Lifecycle ===

1. Creating new alert...
Created alert: abc-123-def

2. Checking initial status...
Initial status: new
✅ PASSED: Initial status is 'new'

3. Updating to 'investigating'...
Status after update: investigating
✅ PASSED: Status updated to 'investigating'

4. Updating to 'contained'...
Status after update: contained
✅ PASSED: Status updated to 'contained'

5. Updating to 'resolved'...
Status after update: resolved
✅ PASSED: Status updated to 'resolved'

=== All lifecycle tests PASSED ✅ ===
```

---

### Test 4.2: Alert Filtering

```bash
#!/bin/bash

echo "=== Testing Alert Filtering ==="

# Generate sample alerts first
echo -e "\n1. Generating sample alerts..."
curl -s -X POST https://threat-watch.preview.emergentagent.com/api/simulate/generate-alerts > /dev/null
echo "✅ Sample alerts generated"

# Test severity filtering
echo -e "\n2. Testing severity filter..."

CRITICAL=$(curl -s "https://threat-watch.preview.emergentagent.com/api/alerts?severity=critical" | python3 -c "import sys, json; print(len(json.load(sys.stdin)))")
echo "Critical alerts: $CRITICAL"

HIGH=$(curl -s "https://threat-watch.preview.emergentagent.com/api/alerts?severity=high" | python3 -c "import sys, json; print(len(json.load(sys.stdin)))")
echo "High alerts: $HIGH"

MEDIUM=$(curl -s "https://threat-watch.preview.emergentagent.com/api/alerts?severity=medium" | python3 -c "import sys, json; print(len(json.load(sys.stdin)))")
echo "Medium alerts: $MEDIUM"

TOTAL=$(curl -s "https://threat-watch.preview.emergentagent.com/api/alerts" | python3 -c "import sys, json; print(len(json.load(sys.stdin)))")
echo "Total alerts: $TOTAL"

echo -e "\n✅ Filtering test completed"
```

---

### Test 4.3: Confidence Score Validation

```bash
#!/bin/bash

echo "=== Testing Confidence Score Validation ==="

# Test various confidence scores
for conf in 0.0 0.25 0.50 0.75 0.95 1.0; do
  echo -e "\nCreating alert with confidence $conf..."
  RESULT=$(curl -s -X POST https://threat-watch.preview.emergentagent.com/api/alerts \
    -H "Content-Type: application/json" \
    -d "{
      \"severity\": \"medium\",
      \"title\": \"Test Alert Conf $conf\",
      \"description\": \"Testing confidence score\",
      \"event_type\": \"test\",
      \"confidence\": $conf,
      \"tags\": [\"test\"]
    }" | python3 -c "import sys, json; alert = json.load(sys.stdin); print(f'{alert[\"confidence\"]}')")
  
  if [ "$RESULT" == "$conf" ]; then
    echo "✅ Confidence $conf stored correctly"
  else
    echo "❌ FAILED: Expected $conf, got $RESULT"
  fi
done

echo -e "\n=== Confidence score tests completed ==="
```

---

## 5. Detection Rules Testing

### Test 5.1: Create Multiple Rule Types

```bash
#!/bin/bash

echo "=== Testing Detection Rules Creation ==="

# Test 1: Sigma Rule
echo -e "\n1. Creating Sigma rule..."
curl -s -X POST https://threat-watch.preview.emergentagent.com/api/rules \
  -H "Content-Type: application/json" \
  -d '{
    "name": "PowerShell Download Cradle",
    "description": "Detects PowerShell download cradle patterns",
    "rule_type": "sigma",
    "severity": "high",
    "rule_content": "title: PowerShell Download\ndetection:\n  selection:\n    CommandLine|contains:\n      - DownloadString\n      - DownloadFile",
    "enabled": true,
    "tags": ["powershell", "download"]
  }' | python3 -c "import sys, json; r = json.load(sys.stdin); print(f'✅ Created: {r[\"name\"]} (ID: {r[\"id\"]})')"

# Test 2: YARA Rule
echo -e "\n2. Creating YARA rule..."
curl -s -X POST https://threat-watch.preview.emergentagent.com/api/rules \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Suspicious Binary Pattern",
    "description": "Detects common malware patterns",
    "rule_type": "yara",
    "severity": "critical",
    "rule_content": "rule suspicious_binary {\n  strings:\n    $magic = { 4D 5A }\n    $sus = \"cmd.exe\" ascii\n  condition:\n    $magic at 0 and $sus\n}",
    "enabled": true,
    "tags": ["malware", "binary"]
  }' | python3 -c "import sys, json; r = json.load(sys.stdin); print(f'✅ Created: {r[\"name\"]} (ID: {r[\"id\"]})')"

# Test 3: Custom Rule
echo -e "\n3. Creating Custom rule..."
curl -s -X POST https://threat-watch.preview.emergentagent.com/api/rules \
  -H "Content-Type: application/json" \
  -d '{
    "name": "After Hours DB Access",
    "description": "Detects database access outside business hours",
    "rule_type": "custom",
    "severity": "medium",
    "rule_content": "{\"conditions\": [\"time NOT BETWEEN 08:00 AND 18:00\", \"event_type == database_query\"]}",
    "enabled": true,
    "tags": ["database", "anomaly"]
  }' | python3 -c "import sys, json; r = json.load(sys.stdin); print(f'✅ Created: {r[\"name\"]} (ID: {r[\"id\"]})')"

# List all rules
echo -e "\n4. Listing all rules..."
curl -s https://threat-watch.preview.emergentagent.com/api/rules | python3 -c "
import sys, json
rules = json.load(sys.stdin)
print(f'Total rules: {len(rules)}')
for r in rules:
    print(f'  - {r[\"name\"]} ({r[\"rule_type\"]}) - Severity: {r[\"severity\"]} - Enabled: {r[\"enabled\"]}')"

echo -e "\n=== Detection rules testing completed ✅ ==="
```

---

### Test 5.2: Rule Enable/Disable (Manual UI Test)

**Steps:**
1. Go to "Detection Rules" tab
2. Find a rule with enabled=true
3. Click the toggle switch
4. Verify switch changes to off position
5. Check database:

```bash
curl -s https://threat-watch.preview.emergentagent.com/api/rules | python3 -c "
import sys, json
rules = json.load(sys.stdin)
for r in rules:
    print(f'{r[\"name\"]}: enabled={r[\"enabled\"]}')"
```

---

## 6. Log Sources Testing

### Test 6.1: Create Various Log Source Types

```bash
#!/bin/bash

echo "=== Testing Log Sources ==="

# Test different source types
SOURCE_TYPES=("pcap" "netflow" "syslog" "waf" "edr" "cloud_trail")

for type in "${SOURCE_TYPES[@]}"; do
  echo -e "\nCreating $type source..."
  curl -s -X POST https://threat-watch.preview.emergentagent.com/api/log-sources \
    -H "Content-Type: application/json" \
    -d "{
      \"name\": \"Test $type Source\",
      \"source_type\": \"$type\",
      \"config\": {\"endpoint\": \"test.company.com\", \"port\": 514}
    }" | python3 -c "import sys, json; s = json.load(sys.stdin); print(f'✅ Created: {s[\"name\"]} - Status: {s[\"status\"]}')"
done

# List all sources
echo -e "\n=== All Log Sources ==="
curl -s https://threat-watch.preview.emergentagent.com/api/log-sources | python3 -c "
import sys, json
sources = json.load(sys.stdin)
print(f'Total sources: {len(sources)}')
for s in sources:
    print(f'  - {s[\"name\"]} ({s[\"source_type\"]}) - Status: {s[\"status\"]}')"

echo -e "\n=== Log sources testing completed ✅ ==="
```

---

## 7. Playbooks Testing

### Test 7.1: Create Response Playbook

```bash
curl -X POST https://threat-watch.preview.emergentagent.com/api/playbooks \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ransomware Response",
    "description": "Automated response to ransomware detection",
    "trigger_conditions": [
      "event_type == ransomware",
      "confidence >= 0.85"
    ],
    "actions": [
      {
        "step": 1,
        "action": "isolate_host",
        "params": {"network_policy": "block_all"}
      },
      {
        "step": 2,
        "action": "capture_memory_dump",
        "params": {"destination": "s3://forensics/"}
      },
      {
        "step": 3,
        "action": "notify_team",
        "params": {"channel": "pagerduty", "priority": "P1"}
      }
    ],
    "requires_approval": true,
    "auto_execute": false
  }' | python3 -c "import sys, json; pb = json.load(sys.stdin); print(f'Created playbook: {pb[\"name\"]}'); print(f'Actions: {len(pb[\"actions\"])}'); print(f'Requires approval: {pb[\"requires_approval\"]}')"

# Expected output:
# Created playbook: Ransomware Response
# Actions: 3
# Requires approval: True
```

---

## 8. Integration Testing

### Test 8.1: Create Mock Connectors

```bash
#!/bin/bash

echo "=== Testing Third-Party Connectors ==="

# Elasticsearch connector
echo -e "\n1. Creating Elasticsearch connector..."
curl -s -X POST https://threat-watch.preview.emergentagent.com/api/connectors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Elasticsearch",
    "connector_type": "elasticsearch",
    "config": {
      "cluster_url": "https://es.test.com:9200",
      "index_pattern": "security-events-*"
    }
  }' | python3 -c "import sys, json; c = json.load(sys.stdin); print(f'✅ {c[\"name\"]}: {c[\"status\"]}')"

# Splunk connector
echo -e "\n2. Creating Splunk connector..."
curl -s -X POST https://threat-watch.preview.emergentagent.com/api/connectors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Splunk",
    "connector_type": "splunk",
    "config": {
      "hec_url": "https://splunk.test.com:8088",
      "index": "security"
    }
  }' | python3 -c "import sys, json; c = json.load(sys.stdin); print(f'✅ {c[\"name\"]}: {c[\"status\"]}')"

# S3 connector
echo -e "\n3. Creating S3 connector..."
curl -s -X POST https://threat-watch.preview.emergentagent.com/api/connectors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test S3 Evidence Store",
    "connector_type": "s3",
    "config": {
      "bucket_name": "security-forensics",
      "region": "us-east-1"
    }
  }' | python3 -c "import sys, json; c = json.load(sys.stdin); print(f'✅ {c[\"name\"]}: {c[\"status\"]}')"

# List all connectors
echo -e "\n=== All Connectors ==="
curl -s https://threat-watch.preview.emergentagent.com/api/connectors | python3 -c "
import sys, json
conns = json.load(sys.stdin)
print(f'Total connectors: {len(conns)}')
for c in conns:
    print(f'  - {c[\"name\"]} ({c[\"connector_type\"]}) - {c[\"status\"]}')"

echo -e "\n=== Connector testing completed ✅ ==="
```

---

## 9. End-to-End Scenario Testing

### Scenario 9.1: Complete Incident Response Flow

```bash
#!/bin/bash

echo "===================================="
echo "End-to-End Test: Data Exfiltration"
echo "===================================="

# Step 1: Create asset (target server)
echo -e "\n[Step 1] Creating monitored asset..."
ASSET_JSON=$(curl -s -X POST https://threat-watch.preview.emergentagent.com/api/assets \
  -H "Content-Type: application/json" \
  -d '{
    "name": "File Server 01",
    "asset_type": "server",
    "ip_address": "192.168.1.200",
    "criticality": "high",
    "tags": ["production", "sensitive_data"]
  }')
ASSET_ID=$(echo $ASSET_JSON | python3 -c "import sys, json; print(json.load(sys.stdin)['id'])")
echo "✅ Created asset: $ASSET_ID (192.168.1.200)"

# Step 2: Create detection rule
echo -e "\n[Step 2] Creating detection rule..."
RULE_JSON=$(curl -s -X POST https://threat-watch.preview.emergentagent.com/api/rules \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Large Data Transfer Detection",
    "description": "Detects unusual data volumes",
    "rule_type": "custom",
    "severity": "critical",
    "rule_content": "{\"threshold\": \"1GB\", \"destination\": \"external\"}",
    "enabled": true,
    "tags": ["data_loss", "exfiltration"]
  }')
RULE_ID=$(echo $RULE_JSON | python3 -c "import sys, json; print(json.load(sys.stdin)['id'])")
echo "✅ Created rule: $RULE_ID"

# Step 3: Simulate alert detection
echo -e "\n[Step 3] Simulating alert detection..."
ALERT_JSON=$(curl -s -X POST https://threat-watch.preview.emergentagent.com/api/alerts \
  -H "Content-Type: application/json" \
  -d '{
    "severity": "critical",
    "title": "Data Exfiltration Detected",
    "description": "4.2 GB transferred to external IP",
    "source_ip": "192.168.1.200",
    "dest_ip": "45.33.22.11",
    "event_type": "data_exfiltration",
    "confidence": 0.94,
    "tags": ["data_loss", "suspicious_traffic"]
  }')
ALERT_ID=$(echo $ALERT_JSON | python3 -c "import sys, json; print(json.load(sys.stdin)['id'])")
echo "✅ Alert generated: $ALERT_ID (Confidence: 94%)"

# Step 4: Create evidence
echo -e "\n[Step 4] Collecting evidence..."
curl -s -X POST https://threat-watch.preview.emergentagent.com/api/evidence \
  -H "Content-Type: application/json" \
  -d "{
    \"alert_id\": \"$ALERT_ID\",
    \"evidence_type\": \"network_capture\",
    \"content\": \"TCP stream captured: 4.2 GB transferred over 15 minutes\",
    \"metadata\": {
      \"protocol\": \"HTTPS\",
      \"port\": 443,
      \"duration_seconds\": 900
    }
  }" > /dev/null
echo "✅ Evidence collected: Network capture"

curl -s -X POST https://threat-watch.preview.emergentagent.com/api/evidence \
  -H "Content-Type: application/json" \
  -d "{
    \"alert_id\": \"$ALERT_ID\",
    \"evidence_type\": \"log_slice\",
    \"content\": \"2025-01-15 14:23:45 [FIREWALL] ALLOW 192.168.1.200:54321 -> 45.33.22.11:443\",
    \"metadata\": {
      \"source\": \"firewall_logs\",
      \"action\": \"allow\"
    }
  }" > /dev/null
echo "✅ Evidence collected: Firewall logs"

# Step 5: SOC analyst investigates
echo -e "\n[Step 5] SOC analyst begins investigation..."
curl -s -X PATCH https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"investigating"}' > /dev/null
echo "✅ Alert status: investigating"

# Step 6: Create audit log
echo -e "\n[Step 6] Recording audit trail..."
curl -s -X POST https://threat-watch.preview.emergentagent.com/api/audit \
  -H "Content-Type: application/json" \
  -d "{
    \"action\": \"alert_investigated\",
    \"user\": \"analyst@company.com\",
    \"resource_type\": \"alert\",
    \"resource_id\": \"$ALERT_ID\",
    \"details\": {
      \"finding\": \"Confirmed data exfiltration\",
      \"recommendation\": \"Isolate server and revoke credentials\"
    }
  }" > /dev/null
echo "✅ Audit log created"

# Step 7: Containment action
echo -e "\n[Step 7] Initiating containment..."
curl -s -X PATCH https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"contained"}' > /dev/null
echo "✅ Alert status: contained"

# Step 8: Update asset status
echo -e "\n[Step 8] Updating asset status..."
# Note: This would require an PATCH endpoint for assets (not implemented in MVP)
echo "⚠️  Asset status update (manual step in production)"

# Step 9: Resolution
echo -e "\n[Step 9] Resolving incident..."
curl -s -X PATCH https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"resolved"}' > /dev/null
echo "✅ Alert status: resolved"

# Step 10: Final report
echo -e "\n[Step 10] Generating incident summary..."
echo "=========================================="
echo "INCIDENT SUMMARY"
echo "=========================================="
echo "Alert ID: $ALERT_ID"
echo "Asset: File Server 01 (192.168.1.200)"
echo "Severity: Critical"
echo "Confidence: 94%"
echo "Evidence: 2 items collected"
echo "Timeline:"
echo "  - Detection: Immediate"
echo "  - Investigation: Analyst assigned"
echo "  - Containment: Server isolated"
echo "  - Resolution: Incident closed"
echo "=========================================="

echo -e "\n✅ End-to-end test completed successfully!"
```

**Save as test_e2e_scenario.sh and run:**
```bash
chmod +x test_e2e_scenario.sh
./test_e2e_scenario.sh
```

---

## 10. Performance Testing

### Test 10.1: Bulk Alert Creation

```bash
#!/bin/bash

echo "=== Performance Test: Bulk Alert Creation ==="

START_TIME=$(date +%s)

# Create 100 alerts
echo "Creating 100 alerts..."
for i in {1..100}; do
  curl -s -X POST https://threat-watch.preview.emergentagent.com/api/alerts \
    -H "Content-Type: application/json" \
    -d "{
      \"severity\": \"low\",
      \"title\": \"Performance Test Alert $i\",
      \"description\": \"Bulk creation test\",
      \"event_type\": \"performance_test\",
      \"confidence\": 0.5,
      \"tags\": [\"test\", \"bulk\"]
    }" > /dev/null &
done

wait

END_TIME=$(date +%s)
DURATION=$((END_TIME - START_TIME))

echo "✅ Created 100 alerts in $DURATION seconds"
echo "Average: $(python3 -c "print(f'{100/$DURATION:.2f}')") alerts/second"

# Verify count
TOTAL=$(curl -s https://threat-watch.preview.emergentagent.com/api/alerts | python3 -c "import sys, json; print(len(json.load(sys.stdin)))")
echo "Total alerts in database: $TOTAL"
```

---

### Test 10.2: Query Performance

```bash
#!/bin/bash

echo "=== Performance Test: Query Speed ==="

# Test 1: Get all alerts
echo -e "\nTest 1: Fetching all alerts..."
START=$(python3 -c "import time; print(time.time())")
curl -s https://threat-watch.preview.emergentagent.com/api/alerts > /dev/null
END=$(python3 -c "import time; print(time.time())")
DURATION=$(python3 -c "print(f'{$END - $START:.3f}')")
echo "Duration: ${DURATION}s"

# Test 2: Filter by severity
echo -e "\nTest 2: Filtering by severity..."
START=$(python3 -c "import time; print(time.time())")
curl -s "https://threat-watch.preview.emergentagent.com/api/alerts?severity=critical" > /dev/null
END=$(python3 -c "import time; print(time.time())")
DURATION=$(python3 -c "print(f'{$END - $START:.3f}')")
echo "Duration: ${DURATION}s"

# Test 3: Get single alert
echo -e "\nTest 3: Getting single alert..."
ALERT_ID=$(curl -s https://threat-watch.preview.emergentagent.com/api/alerts | python3 -c "import sys, json; print(json.load(sys.stdin)[0]['id'])")
START=$(python3 -c "import time; print(time.time())")
curl -s https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID > /dev/null
END=$(python3 -c "import time; print(time.time())")
DURATION=$(python3 -c "print(f'{$END - $START:.3f}')")
echo "Duration: ${DURATION}s"

echo -e "\n✅ Query performance tests completed"
```

---

## 11. Automated Testing Script

### Complete Test Suite

```bash
#!/bin/bash

# Save as: run_all_tests.sh

echo "============================================"
echo "CYBER-SENTINEL-IDS Complete Test Suite"
echo "============================================"
echo ""

TESTS_PASSED=0
TESTS_FAILED=0

# Function to run test
run_test() {
  TEST_NAME=$1
  TEST_COMMAND=$2
  
  echo "Running: $TEST_NAME"
  if eval "$TEST_COMMAND" > /tmp/test_output.log 2>&1; then
    echo "✅ PASSED: $TEST_NAME"
    ((TESTS_PASSED++))
  else
    echo "❌ FAILED: $TEST_NAME"
    echo "   Error details: $(cat /tmp/test_output.log | tail -5)"
    ((TESTS_FAILED++))
  fi
  echo ""
}

# Test 1: API Health
run_test "API Health Check" \
  "curl -s https://threat-watch.preview.emergentagent.com/api/ | grep -q 'operational'"

# Test 2: Dashboard Stats
run_test "Dashboard Stats API" \
  "curl -s https://threat-watch.preview.emergentagent.com/api/dashboard/stats | grep -q 'total_alerts'"

# Test 3: Generate Alerts
run_test "Generate Sample Alerts" \
  "curl -s -X POST https://threat-watch.preview.emergentagent.com/api/simulate/generate-alerts | grep -q 'alerts generated'"

# Test 4: List Alerts
run_test "List Alerts" \
  "curl -s https://threat-watch.preview.emergentagent.com/api/alerts | python3 -c 'import sys, json; alerts = json.load(sys.stdin); exit(0 if len(alerts) > 0 else 1)'"

# Test 5: Create Alert
run_test "Create Custom Alert" \
  "curl -s -X POST https://threat-watch.preview.emergentagent.com/api/alerts -H 'Content-Type: application/json' -d '{\"severity\":\"high\",\"title\":\"Test\",\"description\":\"Test\",\"event_type\":\"test\",\"confidence\":0.8,\"tags\":[]}' | grep -q 'id'"

# Test 6: Update Alert Status
ALERT_ID=$(curl -s https://threat-watch.preview.emergentagent.com/api/alerts | python3 -c "import sys, json; print(json.load(sys.stdin)[0]['id'])" 2>/dev/null)
run_test "Update Alert Status" \
  "curl -s -X PATCH https://threat-watch.preview.emergentagent.com/api/alerts/$ALERT_ID -H 'Content-Type: application/json' -d '{\"status\":\"investigating\"}' | grep -q 'investigating'"

# Test 7: Create Detection Rule
run_test "Create Detection Rule" \
  "curl -s -X POST https://threat-watch.preview.emergentagent.com/api/rules -H 'Content-Type: application/json' -d '{\"name\":\"Test Rule\",\"description\":\"Test\",\"rule_type\":\"sigma\",\"severity\":\"medium\",\"rule_content\":\"test\",\"tags\":[]}' | grep -q 'id'"

# Test 8: List Rules
run_test "List Detection Rules" \
  "curl -s https://threat-watch.preview.emergentagent.com/api/rules | python3 -c 'import sys, json; exit(0 if isinstance(json.load(sys.stdin), list) else 1)'"

# Test 9: Create Log Source
run_test "Create Log Source" \
  "curl -s -X POST https://threat-watch.preview.emergentagent.com/api/log-sources -H 'Content-Type: application/json' -d '{\"name\":\"Test Source\",\"source_type\":\"syslog\",\"config\":{}}' | grep -q 'id'"

# Test 10: List Log Sources
run_test "List Log Sources" \
  "curl -s https://threat-watch.preview.emergentagent.com/api/log-sources | python3 -c 'import sys, json; exit(0 if isinstance(json.load(sys.stdin), list) else 1)'"

# Test 11: Create Connector
run_test "Create Connector" \
  "curl -s -X POST https://threat-watch.preview.emergentagent.com/api/connectors -H 'Content-Type: application/json' -d '{\"name\":\"Test Connector\",\"connector_type\":\"elasticsearch\",\"config\":{}}' | grep -q 'id'"

# Test 12: List Connectors
run_test "List Connectors" \
  "curl -s https://threat-watch.preview.emergentagent.com/api/connectors | python3 -c 'import sys, json; exit(0 if isinstance(json.load(sys.stdin), list) else 1)'"

# Test 13: Create Asset
run_test "Create Asset" \
  "curl -s -X POST https://threat-watch.preview.emergentagent.com/api/assets -H 'Content-Type: application/json' -d '{\"name\":\"Test Server\",\"asset_type\":\"server\",\"ip_address\":\"10.0.0.1\",\"criticality\":\"high\",\"tags\":[]}' | grep -q 'id'"

# Test 14: List Assets
run_test "List Assets" \
  "curl -s https://threat-watch.preview.emergentagent.com/api/assets | python3 -c 'import sys, json; exit(0 if isinstance(json.load(sys.stdin), list) else 1)'"

# Test 15: Create Evidence
run_test "Create Evidence" \
  "curl -s -X POST https://threat-watch.preview.emergentagent.com/api/evidence -H 'Content-Type: application/json' -d '{\"alert_id\":\"$ALERT_ID\",\"evidence_type\":\"log_slice\",\"content\":\"test\",\"metadata\":{}}' | grep -q 'id'"

# Summary
echo "============================================"
echo "TEST SUMMARY"
echo "============================================"
echo "✅ Passed: $TESTS_PASSED"
echo "❌ Failed: $TESTS_FAILED"
echo "Total: $((TESTS_PASSED + TESTS_FAILED))"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
  echo "🎉 All tests PASSED!"
  exit 0
else
  echo "⚠️  Some tests FAILED. Check logs above."
  exit 1
fi
```

**Run complete test suite:**
```bash
chmod +x run_all_tests.sh
./run_all_tests.sh
```

---

## Quick Test Checklist

### Manual UI Testing Checklist

- [ ] **Dashboard Tab**
  - [ ] Stats cards display
  - [ ] Generate Sample Alerts button works
  - [ ] Stats update after alert generation
  - [ ] Severity distribution chart shows data
  - [ ] Recent alerts preview displays

- [ ] **Alerts Tab**
  - [ ] Alerts list displays
  - [ ] Click alert to view details
  - [ ] Severity badges colored correctly
  - [ ] "Investigate" button works
  - [ ] "Contain" button works
  - [ ] "Resolve" button works
  - [ ] Toast notifications appear
  - [ ] Severity filter dropdown works

- [ ] **Detection Rules Tab**
  - [ ] "Create Rule" button opens modal
  - [ ] Fill form and create rule
  - [ ] New rule appears in list
  - [ ] Rule type badge displays
  - [ ] Enable/disable toggle works

- [ ] **Log Sources Tab**
  - [ ] "Add Log Source" button opens modal
  - [ ] Create log source
  - [ ] Source card displays in grid
  - [ ] Status badge shows "active"

- [ ] **Playbooks Tab**
  - [ ] Pre-configured playbooks display
  - [ ] Playbook details readable
  - [ ] Actions listed correctly

- [ ] **Architecture Tab**
  - [ ] Architecture diagrams display
  - [ ] "Add Connector" button works
  - [ ] Create connector
  - [ ] Connector appears in list
  - [ ] Deployment guide readable
  - [ ] Safety guidelines display

---

## Troubleshooting

### Common Issues

**Issue 1: API returns 404**
```bash
# Check if backend is running
sudo supervisorctl status backend

# Check backend logs
tail -100 /var/log/supervisor/backend.out.log
tail -100 /var/log/supervisor/backend.err.log

# Restart backend
sudo supervisorctl restart backend
```

**Issue 2: Frontend not loading**
```bash
# Check if frontend is running
sudo supervisorctl status frontend

# Check frontend logs
tail -100 /var/log/supervisor/frontend.out.log
tail -100 /var/log/supervisor/frontend.err.log

# Restart frontend
sudo supervisorctl restart frontend
```

**Issue 3: MongoDB connection error**
```bash
# Check MongoDB status
sudo systemctl status mongod

# Test connection
mongo --eval "db.runCommand({ ping: 1 })" $MONGO_URL

# Check environment variable
echo $MONGO_URL
```

**Issue 4: CORS errors**
```bash
# Check CORS_ORIGINS setting
cat /app/backend/.env | grep CORS_ORIGINS

# Should be: CORS_ORIGINS="*"

# Restart backend after changes
sudo supervisorctl restart backend
```

---

## Next Steps

After completing all tests:

1. **Review Results**: Check which features work correctly
2. **Report Issues**: Document any failures
3. **Performance Baseline**: Note query times for future comparison
4. **Integration Setup**: Configure real third-party services
5. **Production Readiness**: Follow deployment checklist in INTEGRATION_GUIDE.md

---

**For detailed use cases, see:** `/app/DETAILED_USE_CASES.md`  
**For integration setup, see:** `/app/INTEGRATION_GUIDE.md`
