# Backend Deployment Guide - Express.js MySQL API

## 🚀 Complete Backend Deployment Setup

This guide covers deploying your Express.js MySQL backend to Render.com with a free MySQL database.

## 📋 Prerequisites

- GitHub account
- Render.com account (free tier available)
- MySQL database (free options below)

## 🗄️ Free MySQL Database Options

### Option 1: PlanetScale (Recommended)

- **URL**: <https://planetscale.com>
- **Free Tier**: 1 database, 1GB storage, 100M row reads/month
- **Features**: Serverless, branching, automatic scaling

### Option 2: FreeMySQLDatabase

- **URL**: <https://www.freemysqldatabase.com>
- **Free Tier**: 5MB storage, basic MySQL features

### Option 3: Railway

- **URL**: <https://railway.app>
- **Free Tier**: MySQL database with 512MB storage

## 📝 Step-by-Step Deployment

### 1. Set Up MySQL Database

#### PlanetScale Setup

```bash
# Install PlanetScale CLI
npm install -g @planetscale/cli

# Login to PlanetScale
pscale auth login

# Create database
pscale database create luct-reporting-db

# Create password for database
pscale password create luct-reporting-db main-db-password

# Get connection details
pscale database show luct-reporting-db
```

**Note the connection details:**

- Host: `aws.connect.psdb.cloud`
- Username: Database name
- Password: Generated password
- Database: Database name

### 2. Prepare Backend for Deployment

#### Update Environment Variables

Edit `Server/.env.production`:

```env
NODE_ENV=production
JWT_SECRET=your-unique-jwt-secret-here
CORS_ORIGIN=https://luct-reporting-app.surge.sh

# Database Configuration (from PlanetScale)
DB_HOST=aws.connect.psdb.cloud
DB_USER=your-database-name
DB_PASSWORD=your-generated-password
DB_NAME=your-database-name
DB_PORT=3306

PORT=10000
```

#### Update CORS Settings

The server.js already supports multiple CORS origins via environment variable.

### 3. Deploy to Render.com

#### Option A: Using Render Dashboard

1. **Connect Repository**:
   - Go to <https://render.com>
   - Click "New" → "Web Service"
   - Connect your GitHub repository
   - Select the repository containing your backend

2. **Configure Service**:
   - **Name**: `luct-reporting-api`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Root Directory**: `Server` (if backend is in Server folder)

3. **Environment Variables**:

   ```
   NODE_ENV=production
   JWT_SECRET=your-unique-jwt-secret-here
   CORS_ORIGIN=https://luct-reporting-app.surge.sh
   DB_HOST=your-mysql-host
   DB_USER=your-mysql-username
   DB_PASSWORD=your-mysql-password
   DB_NAME=your-database-name
   DB_PORT=3306
   ```

4. **Deploy**: Click "Create Web Service"

#### Option B: Using render.yaml (Blueprint)

1. **Push render.yaml to GitHub**:

   ```bash
   git add Server/render.yaml
   git commit -m "Add Render deployment configuration"
   git push origin main
   ```

2. **Deploy via Render Dashboard**:
   - Go to Render.com dashboard
   - Click "New" → "Blueprint"
   - Connect your repository
   - Render will automatically detect render.yaml
   - Set environment secrets in Render dashboard

### 4. Run Database Migrations

After deployment, run migrations on your database:

#### For PlanetScale

```bash
# Connect to PlanetScale database
pscale shell luct-reporting-db main

# Run the migration SQL
SOURCE Server/migrations/001_init.sql;
```

#### For other MySQL providers

Use their web interface or CLI to execute the SQL in `Server/migrations/001_init.sql`.

### 5. Update Frontend API URL

Update your frontend's production environment:

In `luct-reporting-app/.env.production`:

```env
VITE_API_BASE_URL=https://your-render-app-name.onrender.com/api
```

## 🔧 Troubleshooting

### Common Issues

#### 1. Database Connection Errors

- Verify database credentials
- Check if database allows external connections
- For PlanetScale, ensure you're using the correct branch (main)

#### 2. CORS Issues

- Verify CORS_ORIGIN matches your Surge.sh domain exactly
- Check for trailing slashes

#### 3. Build Failures

- Ensure all dependencies are in package.json
- Check Node.js version compatibility (16+)

#### 4. Migration Issues

- Run migrations manually via database console
- Check for syntax errors in SQL files

### Health Check

Test your deployed API:

```bash
curl https://your-app-name.onrender.com/api/health
```

Expected response:

```json
{
  "message": "LUCT Reporting System API is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 🔄 CI/CD with GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy Backend to Render

on:
  push:
    branches: [ main ]
    paths:
      - 'Server/**'

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
    - name: Deploy to Render
      run: |
        curl -X POST \
          -H "Authorization: Bearer ${{ secrets.RENDER_API_KEY }}" \
          -H "Content-Type: application/json" \
          https://api.render.com/v1/services/${{ secrets.RENDER_SERVICE_ID }}/deploys
```

## 📊 Monitoring & Logs

### Render.com Logs

- Go to your service dashboard
- Click "Logs" tab
- View real-time logs

### Health Monitoring

- Set up uptime monitoring (e.g., UptimeRobot free tier)
- Monitor response times and error rates

## 🔒 Security Best Practices

1. **Environment Variables**: Never commit secrets to code
2. **JWT Secret**: Use a strong, unique secret
3. **Database**: Use SSL connections (PlanetScale provides this)
4. **CORS**: Restrict to your domain only
5. **Rate Limiting**: Consider adding rate limiting for production

## 📞 Support

- **Render.com**: <https://docs.render.com>
- **PlanetScale**: <https://docs.planetscale.com>
- **Express.js**: <https://expressjs.com>

## 🎯 Next Steps

1. Test all API endpoints with your deployed backend
2. Update frontend to use production API URL
3. Set up monitoring and alerts
4. Consider adding API documentation (Swagger/OpenAPI)

---

**Your backend is now deployed! 🚀**

**Production URL**: `https://your-app-name.onrender.com`
**Health Check**: `https://your-app-name.onrender.com/api/health`
