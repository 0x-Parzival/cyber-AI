from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Define Models
class Alert(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    severity: str  # critical, high, medium, low, info
    title: str
    description: str
    source_ip: Optional[str] = None
    dest_ip: Optional[str] = None
    event_type: str
    raw_payload: Optional[str] = None
    confidence: float  # 0.0 to 1.0
    status: str = "new"  # new, investigating, contained, resolved
    tags: List[str] = Field(default_factory=list)
    evidence_ids: List[str] = Field(default_factory=list)

class AlertCreate(BaseModel):
    severity: str
    title: str
    description: str
    source_ip: Optional[str] = None
    dest_ip: Optional[str] = None
    event_type: str
    raw_payload: Optional[str] = None
    confidence: float
    tags: List[str] = Field(default_factory=list)

class AlertUpdate(BaseModel):
    status: str

class DetectionRule(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    rule_type: str  # sigma, yara, custom
    severity: str
    rule_content: str
    enabled: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    tags: List[str] = Field(default_factory=list)

class DetectionRuleCreate(BaseModel):
    name: str
    description: str
    rule_type: str
    severity: str
    rule_content: str
    enabled: bool = True
    tags: List[str] = Field(default_factory=list)

class LogSource(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    source_type: str  # pcap, netflow, syslog, waf, edr, cloud_trail
    status: str  # active, inactive, error
    last_ingested: Optional[datetime] = None
    events_ingested: int = 0
    config: Dict[str, Any] = Field(default_factory=dict)

class LogSourceCreate(BaseModel):
    name: str
    source_type: str
    config: Dict[str, Any] = Field(default_factory=dict)

class Evidence(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    alert_id: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    evidence_type: str  # log_slice, packet_capture, process_tree, file_hash
    content: str
    metadata: Dict[str, Any] = Field(default_factory=dict)

class EvidenceCreate(BaseModel):
    alert_id: str
    evidence_type: str
    content: str
    metadata: Dict[str, Any] = Field(default_factory=dict)

class Playbook(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    trigger_conditions: List[str]
    actions: List[Dict[str, Any]]
    requires_approval: bool = True
    auto_execute: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PlaybookCreate(BaseModel):
    name: str
    description: str
    trigger_conditions: List[str]
    actions: List[Dict[str, Any]]
    requires_approval: bool = True
    auto_execute: bool = False

class Connector(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    connector_type: str  # elasticsearch, splunk, s3, kafka, soar
    status: str  # connected, disconnected, error
    config: Dict[str, Any] = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ConnectorCreate(BaseModel):
    name: str
    connector_type: str
    config: Dict[str, Any] = Field(default_factory=dict)

class AuditLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    action: str
    user: str
    resource_type: str
    resource_id: str
    details: Dict[str, Any] = Field(default_factory=dict)

class Asset(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    asset_type: str  # server, workstation, network_device, cloud_resource
    ip_address: Optional[str] = None
    criticality: str  # critical, high, medium, low
    status: str  # healthy, warning, compromised
    tags: List[str] = Field(default_factory=list)

class AssetCreate(BaseModel):
    name: str
    asset_type: str
    ip_address: Optional[str] = None
    criticality: str
    tags: List[str] = Field(default_factory=list)

class DashboardStats(BaseModel):
    total_alerts: int
    critical_alerts: int
    high_alerts: int
    medium_alerts: int
    low_alerts: int
    active_rules: int
    log_sources: int
    total_assets: int
    compromised_assets: int

# Helper function to serialize datetime
def serialize_datetime(obj):
    if isinstance(obj, datetime):
        return obj.isoformat()
    return obj

# Routes
@api_router.get("/")
async def root():
    return {"message": "CYBER-SENTINEL-IDS API v1.0", "status": "operational"}

# Dashboard Stats
@api_router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats():
    total_alerts = await db.alerts.count_documents({})
    critical_alerts = await db.alerts.count_documents({"severity": "critical"})
    high_alerts = await db.alerts.count_documents({"severity": "high"})
    medium_alerts = await db.alerts.count_documents({"severity": "medium"})
    low_alerts = await db.alerts.count_documents({"severity": "low"})
    active_rules = await db.rules.count_documents({"enabled": True})
    log_sources = await db.log_sources.count_documents({})
    total_assets = await db.assets.count_documents({})
    compromised_assets = await db.assets.count_documents({"status": "compromised"})
    
    return DashboardStats(
        total_alerts=total_alerts,
        critical_alerts=critical_alerts,
        high_alerts=high_alerts,
        medium_alerts=medium_alerts,
        low_alerts=low_alerts,
        active_rules=active_rules,
        log_sources=log_sources,
        total_assets=total_assets,
        compromised_assets=compromised_assets
    )

# Alerts
@api_router.post("/alerts", response_model=Alert)
async def create_alert(input: AlertCreate):
    alert_obj = Alert(**input.model_dump())
    doc = alert_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.alerts.insert_one(doc)
    return alert_obj

@api_router.get("/alerts", response_model=List[Alert])
async def get_alerts(limit: int = 100, severity: Optional[str] = None):
    query = {}
    if severity:
        query["severity"] = severity
    
    alerts = await db.alerts.find(query, {"_id": 0}).sort("timestamp", -1).limit(limit).to_list(limit)
    for alert in alerts:
        if isinstance(alert['timestamp'], str):
            alert['timestamp'] = datetime.fromisoformat(alert['timestamp'])
    return alerts

@api_router.get("/alerts/{alert_id}", response_model=Alert)
async def get_alert(alert_id: str):
    alert = await db.alerts.find_one({"id": alert_id}, {"_id": 0})
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    if isinstance(alert['timestamp'], str):
        alert['timestamp'] = datetime.fromisoformat(alert['timestamp'])
    return alert

@api_router.patch("/alerts/{alert_id}", response_model=Alert)
async def update_alert(alert_id: str, update: AlertUpdate):
    result = await db.alerts.update_one(
        {"id": alert_id},
        {"$set": update.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    alert = await db.alerts.find_one({"id": alert_id}, {"_id": 0})
    if isinstance(alert['timestamp'], str):
        alert['timestamp'] = datetime.fromisoformat(alert['timestamp'])
    return alert

# Detection Rules
@api_router.post("/rules", response_model=DetectionRule)
async def create_rule(input: DetectionRuleCreate):
    rule_obj = DetectionRule(**input.model_dump())
    doc = rule_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.rules.insert_one(doc)
    return rule_obj

@api_router.get("/rules", response_model=List[DetectionRule])
async def get_rules():
    rules = await db.rules.find({}, {"_id": 0}).to_list(1000)
    for rule in rules:
        if isinstance(rule.get('created_at'), str):
            rule['created_at'] = datetime.fromisoformat(rule['created_at'])
        if isinstance(rule.get('updated_at'), str):
            rule['updated_at'] = datetime.fromisoformat(rule['updated_at'])
    return rules

@api_router.delete("/rules/{rule_id}")
async def delete_rule(rule_id: str):
    result = await db.rules.delete_one({"id": rule_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Rule not found")
    return {"message": "Rule deleted successfully"}

# Log Sources
@api_router.post("/log-sources", response_model=LogSource)
async def create_log_source(input: LogSourceCreate):
    source_obj = LogSource(**input.model_dump(), status="active", events_ingested=0)
    doc = source_obj.model_dump()
    if doc.get('last_ingested'):
        doc['last_ingested'] = doc['last_ingested'].isoformat()
    await db.log_sources.insert_one(doc)
    return source_obj

@api_router.get("/log-sources", response_model=List[LogSource])
async def get_log_sources():
    sources = await db.log_sources.find({}, {"_id": 0}).to_list(1000)
    for source in sources:
        if source.get('last_ingested') and isinstance(source['last_ingested'], str):
            source['last_ingested'] = datetime.fromisoformat(source['last_ingested'])
    return sources

# Evidence
@api_router.post("/evidence", response_model=Evidence)
async def create_evidence(input: EvidenceCreate):
    evidence_obj = Evidence(**input.model_dump())
    doc = evidence_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.evidence.insert_one(doc)
    return evidence_obj

@api_router.get("/evidence/alert/{alert_id}", response_model=List[Evidence])
async def get_evidence_by_alert(alert_id: str):
    evidence_list = await db.evidence.find({"alert_id": alert_id}, {"_id": 0}).to_list(1000)
    for evidence in evidence_list:
        if isinstance(evidence['timestamp'], str):
            evidence['timestamp'] = datetime.fromisoformat(evidence['timestamp'])
    return evidence_list

# Playbooks
@api_router.post("/playbooks", response_model=Playbook)
async def create_playbook(input: PlaybookCreate):
    playbook_obj = Playbook(**input.model_dump())
    doc = playbook_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.playbooks.insert_one(doc)
    return playbook_obj

@api_router.get("/playbooks", response_model=List[Playbook])
async def get_playbooks():
    playbooks = await db.playbooks.find({}, {"_id": 0}).to_list(1000)
    for playbook in playbooks:
        if isinstance(playbook.get('created_at'), str):
            playbook['created_at'] = datetime.fromisoformat(playbook['created_at'])
    return playbooks

# Connectors
@api_router.post("/connectors", response_model=Connector)
async def create_connector(input: ConnectorCreate):
    connector_obj = Connector(**input.model_dump(), status="disconnected")
    doc = connector_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.connectors.insert_one(doc)
    return connector_obj

@api_router.get("/connectors", response_model=List[Connector])
async def get_connectors():
    connectors = await db.connectors.find({}, {"_id": 0}).to_list(1000)
    for connector in connectors:
        if isinstance(connector.get('created_at'), str):
            connector['created_at'] = datetime.fromisoformat(connector['created_at'])
    return connectors

# Assets
@api_router.post("/assets", response_model=Asset)
async def create_asset(input: AssetCreate):
    asset_obj = Asset(**input.model_dump(), status="healthy")
    doc = asset_obj.model_dump()
    await db.assets.insert_one(doc)
    return asset_obj

@api_router.get("/assets", response_model=List[Asset])
async def get_assets():
    assets = await db.assets.find({}, {"_id": 0}).to_list(1000)
    return assets

# Audit Logs
@api_router.post("/audit")
async def create_audit_log(action: str, user: str, resource_type: str, resource_id: str, details: Dict[str, Any] = {}):
    audit_obj = AuditLog(
        action=action,
        user=user,
        resource_type=resource_type,
        resource_id=resource_id,
        details=details
    )
    doc = audit_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.audit_logs.insert_one(doc)
    return {"message": "Audit log created"}

@api_router.get("/audit", response_model=List[AuditLog])
async def get_audit_logs(limit: int = 100):
    logs = await db.audit_logs.find({}, {"_id": 0}).sort("timestamp", -1).limit(limit).to_list(limit)
    for log in logs:
        if isinstance(log['timestamp'], str):
            log['timestamp'] = datetime.fromisoformat(log['timestamp'])
    return logs

# Simulate alert generation (for demo purposes)
@api_router.post("/simulate/generate-alerts")
async def simulate_alerts():
    sample_alerts = [
        AlertCreate(
            severity="critical",
            title="Potential Data Exfiltration Detected",
            description="Large volume of data transferred to external IP address",
            source_ip="192.168.1.50",
            dest_ip="45.33.22.11",
            event_type="data_exfiltration",
            confidence=0.92,
            tags=["data_loss", "suspicious_traffic"]
        ),
        AlertCreate(
            severity="high",
            title="Brute Force Attack on SSH",
            description="Multiple failed SSH login attempts detected from single source",
            source_ip="203.0.113.45",
            dest_ip="192.168.1.10",
            event_type="brute_force",
            confidence=0.88,
            tags=["authentication", "ssh"]
        ),
        AlertCreate(
            severity="medium",
            title="Suspicious PowerShell Execution",
            description="Encoded PowerShell command detected on endpoint",
            source_ip="192.168.1.75",
            event_type="suspicious_process",
            confidence=0.75,
            tags=["endpoint", "powershell"]
        ),
        AlertCreate(
            severity="high",
            title="Web Shell Detected",
            description="Suspicious file upload and execution pattern on web server",
            source_ip="198.51.100.23",
            dest_ip="192.168.1.100",
            event_type="web_attack",
            confidence=0.85,
            tags=["web_security", "malware"]
        ),
        AlertCreate(
            severity="low",
            title="Unusual DNS Query Pattern",
            description="High frequency DNS queries to suspicious domain",
            source_ip="192.168.1.120",
            event_type="dns_anomaly",
            confidence=0.65,
            tags=["dns", "anomaly"]
        )
    ]
    
    created_alerts = []
    for alert_data in sample_alerts:
        alert_obj = Alert(**alert_data.model_dump())
        doc = alert_obj.model_dump()
        doc['timestamp'] = doc['timestamp'].isoformat()
        await db.alerts.insert_one(doc)
        created_alerts.append(alert_obj)
    
    return {"message": f"{len(created_alerts)} alerts generated", "count": len(created_alerts)}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()