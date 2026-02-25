# Deployment Guide

## Overview

This guide covers the deployment of the Eye Screening Platform for Kenya in various environments.

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- Python 3.11+ (for local development)
- MongoDB 6.0+ (for local development)

## Environment Setup

### 1. Clone and Setup

```bash
git clone <repository-url>
cd eye-screening-platform
```

### 2. Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit environment variables
nano .env
```

### 3. Using Docker Compose (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### 4. Local Development Setup

#### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend Setup
```bash
cd frontend
npm install
npm start
```

#### Database Setup
```bash
# Start MongoDB
mongod

# Initialize database
mongo eye_screening_platform < database/init_mongo.js
```

## Production Deployment

### 1. Server Requirements

- **Minimum**: 2 CPU cores, 4GB RAM, 40GB SSD
- **Recommended**: 4 CPU cores, 8GB RAM, 80GB SSD
- **Operating System**: Ubuntu 20.04+ or CentOS 8+

### 2. Docker Production Setup

```bash
# Create production docker-compose file
cp docker-compose.yml docker-compose.prod.yml

# Edit production configuration
# - Remove volume mounts for source code
# - Add proper environment variables
# - Configure proper networking
# - Add health checks and monitoring

# Deploy
docker-compose -f docker-compose.prod.yml up -d
```

### 3. SSL/TLS Configuration

#### Using Nginx Reverse Proxy
```nginx
server {
    listen 80;
    server_name eyescreening.ke;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name eyescreening.ke;

    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;

    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 4. Database Configuration

#### MongoDB Production Setup
```bash
# Enable authentication in MongoDB
# Create admin user
mongo admin --eval "db.createUser({user: 'admin', pwd: 'secure-password', roles: ['root']})"

# Create application database and user
mongo eye_screening_platform --eval "db.createUser({user: 'app_user', pwd: 'app-password', roles: [{role: 'readWrite', db: 'eye_screening_platform'}]})"
```

#### Database Backup Strategy
```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --host localhost --port 27017 --db eye_screening_platform --out /backups/mongodb_$DATE
gzip /backups/mongodb_$DATE
find /backups -name "mongodb_*" -mtime +7 -delete
```

### 5. Monitoring and Logging

#### Application Monitoring
```bash
# Add monitoring to docker-compose.yml
services:
  monitoring:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml

  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
```

#### Log Management
```bash
# Configure centralized logging
# Use ELK stack or similar for log aggregation
# Set up log rotation to prevent disk space issues
```

### 6. Security Configuration

#### Firewall Setup
```bash
# UFW configuration
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS
ufw enable
```

#### Security Headers
```python
# Add to FastAPI middleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware

app.add_middleware(HTTPSRedirectMiddleware)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["eyescreening.ke", "*.eyescreening.ke"])
```

### 7. Performance Optimization

#### Database Indexing
```javascript
// Add these indexes to MongoDB
db.users.createIndex({ "email": 1 }, { unique: true })
db.users.createIndex({ "location": "2dsphere" })
db.screenings.createIndex({ "user_id": 1, "test_date": -1 })
db.clinics.createIndex({ "location": "2dsphere" })
db.referrals.createIndex({ "referral_code": 1 }, { unique: true })
```

#### Caching Strategy
```python
# Redis caching for frequently accessed data
import redis
r = redis.Redis(host='localhost', port=6379, db=0)

# Cache clinic data for 1 hour
def get_clinics_cached():
    cached = r.get('clinics')
    if cached:
        return json.loads(cached)
    
    clinics = fetch_clinics_from_db()
    r.setex('clinics', 3600, json.dumps(clinics))
    return clinics
```

### 8. CI/CD Pipeline

#### GitHub Actions Example
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Deploy to server
      uses: appleboy/ssh-action@v0.1.5
      with:
        host: ${{ secrets.HOST }}
        username: ${{ secrets.USERNAME }}
        key: ${{ secrets.SSH_KEY }}
        script: |
          cd /opt/eye-screening-platform
          git pull origin main
          docker-compose down
          docker-compose up -d --build
```

## Scaling Considerations

### Horizontal Scaling

1. **Load Balancer**: Use HAProxy or AWS ALB
2. **Multiple Backend Instances**: Scale FastAPI containers
3. **Database Replication**: MongoDB replica set
4. **CDN**: Use CloudFront or similar for static assets

### Vertical Scaling

1. **Increase Server Resources**: More CPU, RAM, storage
2. **Database Optimization**: Connection pooling, query optimization
3. **Application Optimization**: Code profiling, caching

## Backup and Recovery

### Automated Backups

```bash
# Daily database backup
0 2 * * * /opt/backup-scripts/mongodb-backup.sh

# Weekly application backup
0 3 * * 0 tar -czf /backups/app_$(date +\%Y\%m\%d).tar.gz /opt/eye-screening-platform
```

### Disaster Recovery

1. **Off-site Backups**: Store backups in different geographic location
2. **Recovery Testing**: Regularly test backup restoration
3. **Documentation**: Maintain detailed recovery procedures

## Maintenance

### Regular Tasks

1. **Security Updates**: Weekly security patches
2. **Dependency Updates**: Monthly package updates
3. **Performance Monitoring**: Daily performance checks
4. **Log Review**: Weekly log analysis
5. **Backup Verification**: Monthly backup testing

### Health Checks

```bash
# Application health check
curl -f http://localhost:8000/api/health || exit 1

# Database health check
mongo --eval "db.adminCommand('ping')" || exit 1

# Frontend health check
curl -f http://localhost:3000 || exit 1
```

## Troubleshooting

### Common Issues

1. **Database Connection**: Check MongoDB status and credentials
2. **CORS Issues**: Verify allowed origins in backend
3. **Memory Issues**: Monitor container resource usage
4. **SSL Issues**: Check certificate validity and configuration

### Debug Commands

```bash
# Check container status
docker-compose ps

# View container logs
docker-compose logs <service-name>

# Access container shell
docker-compose exec <service-name> sh

# Check resource usage
docker stats
```

## Support

For deployment issues:
1. Check logs for error messages
2. Verify all services are running
3. Test database connectivity
4. Validate environment configuration
5. Review firewall and security settings

Contact support at: support@eyescreening.ke
