# ICP Call Center Dashboard - Offline Deployment Package

This package contains everything needed to deploy the ICP Call Center Analytics Dashboard on an on-premise server **without internet connection**.

## Package Contents

- `icp-call-center-latest.tar` - Application Docker image
- `mongo-7.tar` - MongoDB 7 Docker image
- `docker-compose.yml` - Docker Compose configuration
- `deploy.sh` - Deployment script (optional)

## Prerequisites

The target server must have:
- Docker installed (version 20.10 or later)
- Docker Compose installed (version 2.0 or later)
- At least 2GB free disk space
- Ports 3000 and 27017 available

## Deployment Instructions

### Step 1: Transfer Files

Copy the entire `deployment` folder to your on-premise server.

### Step 2: Load Docker Images

On the target server, navigate to the deployment directory and load the images:

```bash
cd deployment

# Load the application image
docker load -i icp-call-center-latest.tar

# Load the MongoDB image
docker load -i mongo-7.tar

# Verify images are loaded
docker images | grep -E "icp-call-center|mongo"
```

You should see:
- `icp-call-center:latest`
- `mongo:7`

### Step 3: Start the Application

```bash
# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### Step 4: Access the Application

Once started, access the dashboard at:
- **Frontend Dashboard**: http://localhost:3000/crm
- **API Health Check**: http://localhost:3000/health
- **MongoDB**: localhost:27017 (internal use only)

## Management Commands

### Start Services
```bash
docker-compose up -d
```

### Stop Services
```bash
docker-compose stop
```

### Stop and Remove Containers
```bash
docker-compose down
```

### View Logs
```bash
# All services
docker-compose logs -f

# Application only
docker-compose logs -f app

# MongoDB only
docker-compose logs -f mongodb
```

### Restart Services
```bash
docker-compose restart
```

### View Status
```bash
docker-compose ps
```

## Data Persistence

MongoDB data is stored in a Docker volume named `mongodb_data`. This data persists even if containers are stopped or removed.

### Backup Database
```bash
docker-compose exec mongodb mongodump --out /data/backup
```

### Restore Database
```bash
docker-compose exec mongodb mongorestore /data/backup
```

## Webhook Endpoint

To send call data to the system, POST to:
```
POST http://localhost:3000/crm/api/webhook/call
Content-Type: application/json

{
  "callId": "CALL-12345",
  "interactionId": "INT-12345",
  "callerId": "+1 (555) 123-4567",
  "status": "completed",
  "callStatus": "completed",
  "callDuration": 120,
  "escalated": false,
  "ticketCreated": false
}
```

## Troubleshooting

### Port Already in Use
If port 3000 or 27017 is already in use, modify the ports in `docker-compose.yml`:
```yaml
ports:
  - "3001:3000"  # Change external port
```

### Container Won't Start
Check logs for errors:
```bash
docker-compose logs app
docker-compose logs mongodb
```

### MongoDB Connection Issues
Verify MongoDB is healthy:
```bash
docker-compose exec mongodb mongosh --eval "db.adminCommand('ping')"
```

### Clear All Data
To start fresh (removes all call data):
```bash
docker-compose down -v
docker-compose up -d
```

## System Requirements

- **CPU**: 2 cores minimum, 4 cores recommended
- **RAM**: 4GB minimum, 8GB recommended
- **Disk**: 10GB free space minimum
- **OS**: Linux (Ubuntu 20.04+, CentOS 7+, RHEL 7+) or compatible

## Security Notes

- The application runs on port 3000 (HTTP only)
- MongoDB is only accessible from within the Docker network
- For production, consider:
  - Adding reverse proxy (nginx) with SSL/TLS
  - Setting up firewall rules
  - Using Docker secrets for sensitive data

## Support

For issues or questions, refer to the main project documentation or contact the development team.
