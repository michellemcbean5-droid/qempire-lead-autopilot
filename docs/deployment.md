# Deployment Guide

This guide covers deploying Q-Empire Lead Autopilot to production environments.

## Prerequisites

- Node.js 18+ runtime
- MySQL 8.0+ database
- Environment variables configured
- Domain name (for production OAuth callbacks)

## Environment Setup

### Required Variables

Set these on your hosting platform before deploying:

```env
# Database
DATABASE_URL=mysql://username:password@host:3306/database

# Auth
JWT_SECRET=your-super-secret-key-min-32-characters
OWNER_OPEN_ID=your-admin-openid
OAUTH_SERVER_URL=https://your-oauth-provider.com

# App
VITE_APP_ID=qempire-lead-autopilot
NODE_ENV=production
PORT=3000

# LLM
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key
```

### Optional Variables

```env
# AWS S3 (for file uploads)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_S3_BUCKET=your-bucket
AWS_S3_ENDPOINT=https://s3.amazonaws.com

# Notification webhooks
OWNER_NOTIFICATION_URL=https://your-notification-endpoint.com
```

## Deployment Options

### Option 1: Railway (Recommended)

[Railway](https://railway.app/) provides the easiest deployment experience with managed MySQL.

1. **Create a project** on Railway
2. **Add a MySQL database** (Railway provides this as a service)
3. **Deploy from GitHub**:
   - Connect your GitHub repository
   - Railway auto-detects Node.js and uses `pnpm start`
   - Set build command to `pnpm build`
4. **Configure environment variables** in Railway dashboard
5. **Add a custom domain** (optional)
6. **Run migrations**:
   ```bash
   railway run pnpm db:push
   ```

### Option 2: Render

[Render](https://render.com/) offers simple web service hosting.

1. **Create a new Web Service**
2. **Connect your GitHub repository**
3. **Configure settings**:
   - Build Command: `pnpm install && pnpm build`
   - Start Command: `pnpm start`
   - Environment: Node
4. **Add a PostgreSQL or MySQL database** (Render offers PostgreSQL; for MySQL, use an external provider like PlanetScale or AWS RDS)
5. **Set environment variables** in Render dashboard
6. **Deploy**

### Option 3: VPS (DigitalOcean, Linode, AWS EC2)

For full control over the infrastructure.

#### Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install pnpm
npm install -g pnpm

# Install PM2 for process management
npm install -g pm2

# Clone repository
git clone https://github.com/qempire/qempire-lead-autopilot.git
cd qempire-lead-autopilot

# Install dependencies
pnpm install

# Build application
pnpm build

# Run migrations
pnpm db:push
```

#### Process Management with PM2

Create `ecosystem.config.cjs`:

```javascript
module.exports = {
  apps: [
    {
      name: "qempire-lead-autopilot",
      script: "dist/index.js",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "500M",
      restart_delay: 3000,
    },
  ],
};
```

Start with PM2:

```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup systemd
```

#### Reverse Proxy with Nginx

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable HTTPS with Let's Encrypt:

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Option 4: Docker

A Dockerfile can be added for containerized deployment:

```dockerfile
FROM node:20-slim AS builder
WORKDIR /app
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:20-slim
WORKDIR /app
RUN npm install -g pnpm
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json /app/pnpm-lock.yaml ./
COPY --from=builder /app/node_modules ./node_modules
COPY drizzle.config.ts ./
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

Build and run:

```bash
docker build -t qempire-lead-autopilot .
docker run -p 3000:3000 --env-file .env qempire-lead-autopilot
```

## Database Migration Strategy

### Initial Setup

```bash
pnpm db:push
```

This generates and applies all migrations. For production, consider:

1. **Review generated SQL** before applying
2. **Backup database** before major migrations
3. **Run migrations before app deployment** (zero-downtime)

### Migration in Production

```bash
# Generate migration
drizzle-kit generate

# Apply migration
drizzle-kit migrate
```

## Health Checks

The server exposes `/api/health` (via the `system` router) for health checks:

```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{ "status": "ok" }
```

## Cron Setup for Follow-ups

The scheduled follow-up endpoint (`/api/scheduled/followUp`) needs to be triggered by an external cron job.

### Using GitHub Actions

```yaml
name: Scheduled Follow-up
on:
  schedule:
    - cron: "0 */6 * * *"  # Every 6 hours
jobs:
  follow-up:
    runs-on: ubuntu-latest
    steps:
      - run: |
          curl -X POST \
            -H "Authorization: Bearer ${{ secrets.CRON_API_KEY }}" \
            https://your-app.com/api/scheduled/followUp
```

### Using a Cron Service (e.g., Cron-job.org)

Set up a POST request to `https://your-app.com/api/scheduled/followUp` every 6 hours.

### Security Note

Protect the scheduled endpoint with an API key or IP whitelist in production.

## Monitoring

### Log Aggregation

The app logs to stdout/stderr. Use a log aggregation service:

- **Railway**: Built-in log streaming
- **Render**: Log streams in dashboard
- **VPS**: Configure `pm2 logs` or forward to syslog

### Error Tracking

Consider adding Sentry or similar error tracking:

```bash
pnpm add @sentry/node
```

Initialize in `server/_core/index.ts` before `startServer()`.

## SSL/TLS

Always use HTTPS in production:

1. **Railway/Render**: Automatic SSL
2. **VPS**: Use Let's Encrypt with Nginx (see VPS section)
3. **Cloudflare**: Use Cloudflare proxy for SSL termination

## Backup Strategy

### Database Backups

- **Railway**: Automated daily backups (configure in dashboard)
- **Render**: Use external MySQL provider with backups
- **VPS**: Set up `mysqldump` cron:

```bash
# Daily backup at 2 AM
0 2 * * * mysqldump -u root -p your_database > /backups/db-$(date +\%Y\%m\%d).sql
```

## Scaling Considerations

### Horizontal Scaling

The app is stateless (session is in JWT cookie), so it can scale horizontally:

1. Use a load balancer (Nginx, AWS ALB, Cloudflare)
2. Deploy multiple instances behind the load balancer
3. Ensure all instances share the same database

### Database Scaling

- Use connection pooling (MySQL2 handles this automatically)
- Consider read replicas for heavy analytics queries
- Monitor query performance and add indexes as needed

### AI/LLM Scaling

- The LLM module has built-in retry logic with exponential backoff
- Consider rate limiting at the application level if using a shared API key
- Cache LLM responses where appropriate (e.g., email templates)

## Rollback Procedure

If a deployment fails:

1. **Revert to previous Git commit**:
   ```bash
   git revert HEAD
   ```

2. **Redeploy**:
   ```bash
   pnpm build
   pm2 restart qempire-lead-autopilot
   ```

3. **Database rollback** (if migration failed):
   ```bash
   # Restore from backup
   mysql -u root -p your_database < /backups/db-YYYYMMDD.sql
   ```

## Post-Deployment Checklist

- [ ] Application loads without errors
- [ ] OAuth login works
- [ ] Database connection is healthy
- [ ] AI lead scraping works
- [ ] Email generation works
- [ ] Scheduled follow-up cron is configured
- [ ] SSL certificate is valid
- [ ] Owner notifications are received
- [ ] Health check endpoint returns 200
- [ ] Logs are visible and error-free
