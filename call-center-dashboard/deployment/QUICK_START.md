# Quick Start Guide - ICP Call Center Dashboard

## Fast Deployment (5 minutes)

### 1. Extract the package
```bash
tar -xzf icp-call-center-deployment.tar.gz
cd deployment
```

### 2. Run the deployment script
```bash
./deploy.sh
```

### 3. Access the dashboard
Open your browser: **http://localhost:3000/crm**

---

## Manual Deployment

### 1. Load images
```bash
docker load -i icp-call-center-latest.tar
docker load -i mongo-7.tar
```

### 2. Start services
```bash
docker-compose up -d
```

### 3. Check status
```bash
docker-compose ps
```

---

## Common Commands

| Command | Description |
|--------|-------------|
| `docker-compose up -d` | Start all services |
| `docker-compose stop` | Stop all services |
| `docker-compose restart` | Restart all services |
| `docker-compose logs -f` | View logs |
| `docker-compose down` | Stop and remove containers |
| `docker-compose down -v` | Remove everything including data |

---

## File Sizes

- **icp-call-center-latest.tar**: ~154 MB
- **mongo-7.tar**: ~767 MB
- **Total package**: ~301 MB (compressed)

---

## Ports Used

- **3000**: Web application (HTTP)
- **27017**: MongoDB (internal only)

---

## Need Help?

See `README.md` for detailed documentation.
