# Surge.sh Deployment Guide for LUCT Reporting App

## Prerequisites

1. **Node.js** (v16 or higher)
2. **Surge CLI** - Install globally:

   ```bash
   npm install -g surge
   ```

3. **Git** (for version control)

## Step-by-Step Deployment Guide

### 1. Build Configuration Setup ✅

The `vite.config.js` has been configured with:

- Production build optimizations
- Code splitting for better performance
- Asset minification
- Relative paths for Surge compatibility

### 2. Environment Variables Setup ✅

- `.env.production` created with production API URL
- API service updated to use `VITE_API_BASE_URL` environment variable
- Fallback to localhost for development

### 3. Surge CLI Installation and Setup

```bash
# Install Surge CLI globally
npm install -g surge

# Login to Surge (first time only)
surge login

# Verify installation
surge --version
```

### 4. CNAME File Setup (Optional) ✅

- `public/CNAME` created for custom domain
- Replace `your-custom-domain.com` with your actual domain
- Remove the file if using Surge's default subdomain

### 5. Build the Application

```bash
# Navigate to the frontend directory
cd luct-reporting-app

# Install dependencies (if not already done)
npm install

# Build for production
npm run build
```

### 6. Deploy to Surge.sh

#### Option A: Using the deployment script

```bash
# Replace 'your-app-name' with your desired subdomain
npm run surge:deploy
```

#### Option B: Manual deployment

```bash
# Deploy the dist folder
surge dist your-app-name.surge.sh
```

#### Option C: Interactive deployment

```bash
# Let Surge prompt for domain
surge dist
```

### 7. Update Deployed Application

```bash
# Build and deploy updates
npm run build
surge dist your-app-name.surge.sh

# Or use the script
npm run surge:deploy
```

## Configuration Details

### Build Optimization Settings ✅

- **Minification**: Terser with console/debugger removal
- **Code Splitting**: Vendor chunks for React/React-DOM
- **Source Maps**: Disabled for production
- **Base Path**: Relative paths (`./`) for Surge compatibility

### Environment Variables

Production environment variables are loaded from `.env.production`:

- `VITE_API_BASE_URL`: Your production API endpoint
- `VITE_APP_TITLE`: Application title
- `VITE_APP_VERSION`: Version number

### Package.json Scripts ✅

```json
{
  "surge:deploy": "npm run build && surge dist --domain your-app-name.surge.sh",
  "surge:teardown": "surge teardown your-app-name.surge.sh"
}
```

## Troubleshooting Common Issues

### 1. "Domain already taken" Error

```bash
# Choose a different subdomain
surge dist your-unique-app-name.surge.sh
```

### 2. "Not a valid domain" Error

- Ensure domain ends with `.surge.sh`
- Or use a custom domain you own

### 3. Assets not loading (404 errors)

- Check that `base: './'` is set in `vite.config.js`
- Ensure all assets are in the `dist` folder after build

### 4. API calls failing in production

- Verify `VITE_API_BASE_URL` is set correctly in `.env.production`
- Ensure your production API server allows CORS from your Surge domain

### 5. Build fails

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf dist node_modules/.vite
npm run build
```

### 6. Surge login issues

```bash
# Logout and login again
surge logout
surge login
```

### 7. Custom domain not working

- Ensure CNAME file contains only your domain name
- Add the domain to your DNS settings pointing to Surge's servers
- Wait for DNS propagation (can take up to 24 hours)

### 8. HTTPS/SSL issues

- Surge automatically provides SSL certificates
- No additional configuration needed

## Useful Surge Commands

```bash
# List your sites
surge list

# Get site information
surge --help

# Teardown a site
surge teardown your-app-name.surge.sh

# Deploy with custom options
surge dist --domain your-app-name.surge.sh --spa
```

## Performance Optimization Tips

1. **Enable gzip compression** (automatic with Surge)
2. **Use CDN** (automatic with Surge)
3. **Optimize images** before deployment
4. **Minimize bundle size** by removing unused dependencies
5. **Enable service worker** for caching (if needed)

## Security Considerations

1. **Environment Variables**: Never commit `.env.production` with real secrets
2. **API Keys**: Use environment variables for sensitive data
3. **HTTPS**: Surge provides automatic SSL
4. **CORS**: Configure your API server to accept requests from your Surge domain

## Monitoring and Maintenance

- **Uptime**: Surge provides basic uptime monitoring
- **Analytics**: Consider adding Google Analytics or similar
- **Error Tracking**: Implement error tracking (e.g., Sentry)
- **Backups**: Keep your source code in Git for easy rollbacks

## Support

- **Surge Documentation**: <https://surge.sh/help/>
- **Vite Deployment Guide**: <https://vitejs.dev/guide/static-deploy.html>
- **Community Support**: GitHub issues or Surge community forums
