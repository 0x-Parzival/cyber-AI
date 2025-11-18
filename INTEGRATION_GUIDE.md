# CYBER-SENTINEL-IDS: Third-Party Integration Guide

## Quick Start Integration Examples

### 1. Elasticsearch Integration

**Purpose**: Store and search security events with sub-second query performance.

**Required Configuration**:
```json
{
  "connector_name": "Production Elasticsearch",
  "connector_type": "elasticsearch",
  "config": {
    "cluster_url": "https://elasticsearch.company.com:9200",
    "authentication_method": "api_key",
    "api_key": "YOUR_API_KEY_HERE",
    "index_pattern": "security-events-{yyyy.MM.dd}",
    "shards": 3,
    "replicas": 1
  }
}
```

**How to Get API Key**:
1. Login to Kibana
2. Go to Stack Management → Security → API Keys
3. Click "Create API Key"
4. Name: "CYBER-SENTINEL-IDS"
5. Privileges: `indices:write`, `indices:read` on `security-events-*`
6. Copy the generated API key

**Test Connection**:
```bash
curl -X POST https://threat-watch.preview.emergentagent.com/api/connectors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Elasticsearch",
    "connector_type": "elasticsearch",
    "config": {"cluster_url": "https://your-cluster:9200"}
  }'
```

---

### 2. Splunk Integration

**Purpose**: Forward alerts to existing Splunk deployment for correlation.

**Required Configuration**:
```json
{
  "connector_name": "Splunk Enterprise",
  "connector_type": "splunk",
  "config": {
    "splunk_hec_url": "https://splunk.company.com:8088/services/collector",
    "hec_token": "YOUR_HEC_TOKEN_HERE",
    "source": "cyber_sentinel_ids",
    "sourcetype": "_json",
    "index": "security",
    "ssl_verify": true
  }
}
```

**How to Get HEC Token**:
1. Login to Splunk Web
2. Go to Settings → Data Inputs → HTTP Event Collector
3. Click "New Token"
4. Name: "CYBER-SENTINEL-IDS"
5. Select Index: "security"
6. Copy the generated token

**Event Format**:
```json
{
  "time": 1705334567,
  "host": "ids-sensor-01",
  "event": {
    "alert_id": "abc-123",
    "severity": "critical",
    "title": "Data Exfiltration Detected",
    "confidence": 0.92
  }
}
```

---

### 3. AWS S3 Integration (Evidence Storage)

**Purpose**: Store forensic evidence (pcaps, logs, memory dumps) in immutable S3 storage.

**Required Configuration**:
```json
{
  "connector_name": "Forensics Evidence Bucket",
  "connector_type": "s3",
  "config": {
    "region": "us-east-1",
    "bucket_name": "company-security-forensics",
    "access_method": "iam_role",
    "iam_role_arn": "arn:aws:iam::123456789:role/ForensicsRole",
    "encryption": "AES-256",
    "versioning": "enabled",
    "object_lock": true
  }
}
```

**IAM Policy (Read-Write)**:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::company-security-forensics",
        "arn:aws:s3:::company-security-forensics/*"
      ]
    }
  ]
}
```

**Trust Relationship**:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::YOUR_ACCOUNT:root"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

---

### 4. PagerDuty Integration

**Purpose**: Create incidents and alert on-call engineers for critical threats.

**Required Configuration**:
```json
{
  "connector_name": "PagerDuty Alerts",
  "connector_type": "soar",
  "config": {
    "integration_type": "pagerduty",
    "api_key": "YOUR_API_KEY_HERE",
    "routing_key": "YOUR_INTEGRATION_KEY_HERE",
    "escalation_policy_id": "P123ABC",
    "service_id": "PSERVICE123"
  }
}
```

**How to Get API Key**:
1. Login to PagerDuty
2. Go to Configuration → API Access
3. Click "Create New API Key"
4. Name: "CYBER-SENTINEL-IDS"
5. Permissions: Read/Write
6. Copy the API key

**How to Get Integration Key**:
1. Go to Configuration → Services
2. Select your service (or create new)
3. Go to Integrations tab
4. Add Integration → "Events API v2"
5. Copy the Integration Key

**Test Incident Creation**:
```bash
curl -X POST "https://api.pagerduty.com/incidents" \
  -H "Authorization: Token token=YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "incident": {
      "type": "incident",
      "title": "Test Alert from CYBER-SENTINEL-IDS",
      "service": {"id": "PSERVICE123", "type": "service_reference"},
      "urgency": "high"
    }
  }'
```

---

### 5. Apache Kafka Integration

**Purpose**: Stream alerts to Kafka for real-time processing.

**Required Configuration**:
```json
{
  "connector_name": "Kafka Security Topic",
  "connector_type": "kafka",
  "config": {
    "bootstrap_servers": "kafka1.company.com:9092,kafka2.company.com:9092",
    "topic": "security-alerts",
    "security_protocol": "SASL_SSL",
    "sasl_mechanism": "PLAIN",
    "sasl_username": "ids-producer",
    "sasl_password": "YOUR_PASSWORD_HERE",
    "ssl_ca_location": "/path/to/ca-cert.pem"
  }
}
```

**Topic Configuration**:
```bash
# Create topic
kafka-topics.sh --create \
  --bootstrap-server kafka1.company.com:9092 \
  --topic security-alerts \
  --partitions 3 \
  --replication-factor 2 \
  --config retention.ms=604800000  # 7 days
```

**Message Format**:
```json
{
  "key": "alert-abc-123",
  "value": {
    "alert_id": "abc-123",
    "timestamp": "2025-01-15T14:23:45Z",
    "severity": "critical",
    "title": "Data Exfiltration Detected",
    "source_ip": "192.168.1.50",
    "dest_ip": "45.33.22.11"
  }
}
```

---

### 6. ServiceNow Integration

**Purpose**: Create incident tickets for security events.

**Required Configuration**:
```json
{
  "connector_name": "ServiceNow ITSM",
  "connector_type": "soar",
  "config": {
    "integration_type": "servicenow",
    "instance_url": "https://company.service-now.com",
    "username": "ids_integration",
    "password": "YOUR_PASSWORD_HERE",
    "table_name": "incident",
    "assignment_group": "Security Operations"
  }
}
```

**API Endpoint**:
```
POST https://company.service-now.com/api/now/table/incident
```

**Incident Creation Request**:
```json
{
  "short_description": "CRITICAL: Data Exfiltration Detected",
  "description": "Large volume of data transferred to external IP 45.33.22.11 from internal host 192.168.1.50. Confidence: 92%. Immediate investigation required.",
  "urgency": "1",
  "impact": "1",
  "priority": "1",
  "category": "Security",
  "assignment_group": "Security Operations",
  "caller_id": "ids_system",
  "work_notes": "Alert ID: abc-123, Event Type: data_exfiltration, Tags: data_loss, suspicious_traffic"
}
```

**How to Create Integration User**:
1. Login to ServiceNow as admin
2. Go to User Administration → Users
3. Click "New"
4. Username: "ids_integration"
5. Roles: `itil`, `web_service_admin`
6. Set password

---

### 7. Slack Integration

**Purpose**: Send real-time alerts to Slack channels.

**Required Configuration**:
```json
{
  "connector_name": "Slack Security Alerts",
  "connector_type": "soar",
  "config": {
    "integration_type": "slack",
    "webhook_url": "https://hooks.slack.com/services/YOUR/WEBHOOK/URL",
    "channel": "#security-alerts",
    "severity_filter": ["critical", "high"]
  }
}
```

**How to Get Webhook URL**:
1. Go to https://api.slack.com/apps
2. Click "Create New App"
3. Name: "CYBER-SENTINEL-IDS"
4. Select workspace
5. Go to "Incoming Webhooks"
6. Activate Incoming Webhooks
7. Click "Add New Webhook to Workspace"
8. Select channel: #security-alerts
9. Copy the Webhook URL

**Message Format**:
```json
{
  "text": "🚨 CRITICAL ALERT",
  "blocks": [
    {
      "type": "header",
      "text": {
        "type": "plain_text",
        "text": "🚨 Data Exfiltration Detected"
      }
    },
    {
      "type": "section",
      "fields": [
        {"type": "mrkdwn", "text": "*Severity:*\nCritical"},
        {"type": "mrkdwn", "text": "*Confidence:*\n92%"},
        {"type": "mrkdwn", "text": "*Source IP:*\n192.168.1.50"},
        {"type": "mrkdwn", "text": "*Dest IP:*\n45.33.22.11"}
      ]
    },
    {
      "type": "actions",
      "elements": [
        {
          "type": "button",
          "text": {"type": "plain_text", "text": "View Alert"},
          "url": "https://threat-watch.preview.emergentagent.com"
        }
      ]
    }
  ]
}
```

---

### 8. Google BigQuery Integration

**Purpose**: Store events in BigQuery for analytics and ML.

**Required Configuration**:
```json
{
  "connector_name": "BigQuery Analytics",
  "connector_type": "bigquery",
  "config": {
    "project_id": "company-security",
    "dataset_id": "security_events",
    "table_id": "alerts",
    "credentials_file": "/path/to/service-account-key.json",
    "location": "US"
  }
}
```

**Table Schema**:
```sql
CREATE TABLE `company-security.security_events.alerts` (
  alert_id STRING,
  timestamp TIMESTAMP,
  severity STRING,
  title STRING,
  description STRING,
  source_ip STRING,
  dest_ip STRING,
  event_type STRING,
  confidence FLOAT64,
  status STRING,
  tags ARRAY<STRING>
);
```

**How to Create Service Account**:
1. Go to Google Cloud Console
2. IAM & Admin → Service Accounts
3. Click "Create Service Account"
4. Name: "cyber-sentinel-ids"
5. Grant role: "BigQuery Data Editor"
6. Create JSON key
7. Download and store securely

---

### 9. Microsoft Azure Sentinel Integration

**Purpose**: Forward alerts to Azure Sentinel SIEM.

**Required Configuration**:
```json
{
  "connector_name": "Azure Sentinel",
  "connector_type": "siem",
  "config": {
    "workspace_id": "YOUR_WORKSPACE_ID",
    "shared_key": "YOUR_SHARED_KEY",
    "log_type": "CyberSentinelAlerts",
    "api_endpoint": "https://YOUR_WORKSPACE_ID.ods.opinsights.azure.com/api/logs?api-version=2016-04-01"
  }
}
```

**How to Get Workspace ID and Key**:
1. Login to Azure Portal
2. Go to Azure Sentinel workspace
3. Settings → Workspace Settings
4. Agents management
5. Copy "Workspace ID" and "Primary Key"

**Log Format**:
```json
{
  "TimeGenerated": "2025-01-15T14:23:45Z",
  "AlertId": "abc-123",
  "Severity": "Critical",
  "Title": "Data Exfiltration Detected",
  "SourceIP": "192.168.1.50",
  "DestIP": "45.33.22.11",
  "Confidence": 0.92
}
```

---

### 10. Email Notification Integration (SMTP)

**Purpose**: Send email alerts to security team.

**Required Configuration**:
```json
{
  "connector_name": "Email Notifications",
  "connector_type": "email",
  "config": {
    "smtp_server": "smtp.gmail.com",
    "smtp_port": 587,
    "use_tls": true,
    "username": "security-alerts@company.com",
    "password": "YOUR_APP_PASSWORD_HERE",
    "from_address": "security-alerts@company.com",
    "to_addresses": [
      "soc-team@company.com",
      "security-lead@company.com"
    ],
    "severity_filter": ["critical", "high"]
  }
}
```

**Gmail App Password Setup**:
1. Go to Google Account Settings
2. Security → 2-Step Verification
3. App passwords
4. Generate password for "Mail"
5. Copy the 16-character password

**Email Template**:
```html
Subject: [CRITICAL] Data Exfiltration Detected - Immediate Action Required

Alert ID: abc-123
Severity: CRITICAL
Confidence: 92%
Timestamp: 2025-01-15 14:23:45 UTC

Description:
Large volume of data transferred to external IP address.

Details:
- Source IP: 192.168.1.50
- Destination IP: 45.33.22.11
- Event Type: data_exfiltration
- Tags: data_loss, suspicious_traffic

Action Required:
1. Review alert details: https://threat-watch.preview.emergentagent.com/alerts/abc-123
2. Investigate source workstation
3. Verify user activity
4. Initiate incident response if confirmed

This is an automated alert from CYBER-SENTINEL-IDS.
```

---

## Security Best Practices

### 1. Use Read-Only Access Where Possible
```json
{
  "elasticsearch": {
    "permissions": ["indices:read", "indices:monitor"],
    "note": "Do not grant write permissions unless required"
  },
  "s3": {
    "permissions": ["s3:GetObject", "s3:ListBucket"],
    "note": "Evidence storage requires write permissions"
  }
}
```

### 2. Rotate API Keys Regularly
```bash
# Elasticsearch - Rotate every 90 days
POST /_security/api_key
{
  "name": "cyber-sentinel-ids-q1-2025",
  "expiration": "90d",
  "role_descriptors": {
    "ids-writer": {
      "indices": [{
        "names": ["security-events-*"],
        "privileges": ["write", "read"]
      }]
    }
  }
}

# Revoke old key
DELETE /_security/api_key
{
  "ids": ["OLD_KEY_ID"]
}
```

### 3. Use Secret Management
```bash
# AWS Secrets Manager
aws secretsmanager create-secret \
  --name cyber-sentinel-ids/splunk-hec-token \
  --secret-string "YOUR_HEC_TOKEN"

# Reference in config
{
  "hec_token": "${aws:secretsmanager:cyber-sentinel-ids/splunk-hec-token}"
}
```

### 4. Enable TLS/SSL
```json
{
  "elasticsearch": {
    "cluster_url": "https://elasticsearch.company.com:9200",
    "ssl_verify": true,
    "ssl_ca_cert": "/path/to/ca-cert.pem"
  },
  "kafka": {
    "security_protocol": "SASL_SSL",
    "ssl_ca_location": "/path/to/ca-cert.pem"
  }
}
```

### 5. Implement Rate Limiting
```json
{
  "pagerduty": {
    "rate_limit": {
      "max_incidents_per_hour": 10,
      "max_incidents_per_day": 50,
      "alert_on_limit": true
    }
  },
  "slack": {
    "rate_limit": {
      "max_messages_per_minute": 5,
      "batch_similar_alerts": true
    }
  }
}
```

---

## Troubleshooting

### Connection Test Failed

**Elasticsearch**:
```bash
# Test connectivity
curl -k -u elastic:password https://elasticsearch.company.com:9200/_cluster/health

# Common issues:
# 1. Firewall blocking port 9200
# 2. SSL certificate mismatch
# 3. Invalid API key
# 4. Index permissions not granted
```

**Splunk HEC**:
```bash
# Test HEC endpoint
curl -k https://splunk.company.com:8088/services/collector/health

# Common issues:
# 1. HEC not enabled
# 2. Invalid token
# 3. Index not specified
# 4. SSL certificate issues
```

**AWS S3**:
```bash
# Test IAM role
aws sts get-caller-identity

# Test bucket access
aws s3 ls s3://company-security-forensics/

# Common issues:
# 1. IAM role not assumed
# 2. Bucket policy restrictions
# 3. KMS encryption key access
# 4. Regional restrictions
```

---

## Integration Status Monitoring

### Health Check Endpoint
```bash
GET /api/connectors

Response:
[
  {
    "id": "conn-123",
    "name": "Production Elasticsearch",
    "connector_type": "elasticsearch",
    "status": "connected",
    "last_check": "2025-01-15T14:30:00Z",
    "events_sent": 12847,
    "errors": 0
  },
  {
    "id": "conn-456",
    "name": "PagerDuty Alerts",
    "connector_type": "soar",
    "status": "error",
    "last_check": "2025-01-15T14:29:45Z",
    "events_sent": 23,
    "errors": 3,
    "last_error": "API rate limit exceeded"
  }
]
```

### Metrics to Monitor
```json
{
  "connector_metrics": {
    "events_sent": 12847,
    "events_failed": 3,
    "success_rate": 99.98,
    "avg_latency_ms": 45,
    "last_success": "2025-01-15T14:30:00Z",
    "last_failure": "2025-01-15T12:15:23Z"
  }
}
```

---

## Production Deployment Checklist

- [ ] Test all connectors in sandbox environment
- [ ] Configure read-only access for data sources
- [ ] Set up API key rotation schedule
- [ ] Enable TLS/SSL for all connections
- [ ] Configure rate limiting
- [ ] Set up monitoring and alerting
- [ ] Document all integration credentials
- [ ] Create incident response playbooks
- [ ] Configure backup connectors (redundancy)
- [ ] Test failover scenarios
- [ ] Review compliance requirements (GDPR, SOC 2)
- [ ] Schedule security audit of integrations
- [ ] Train SOC team on integration management

---

For questions or support, refer to the main documentation: `/app/DETAILED_USE_CASES.md`
