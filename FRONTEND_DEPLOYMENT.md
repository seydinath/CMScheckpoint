# Frontend Deployment Guide

## Deployment Options

### Option 1: Vercel (Recommended for React)

**Advantages:**
- Optimized for React
- Free tier available
- Automatic deployments from GitHub
- Fast CDN

**Steps:**

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   cd frontend
   vercel --prod
   ```

4. **Set Environment Variables**
   ```bash
   vercel env add REACT_APP_API_URL
   # Enter: https://your-backend.herokuapp.com/api/v1
   ```

5. **Connect GitHub for Auto-Deploy**
   - Go to vercel.com
   - Import your repository
   - Frontend project will auto-deploy on push to main

### Option 2: Netlify

**Advantages:**
- Easy setup
- Generous free tier
- Great CLI tools
- Built-in form handling

**Steps:**

1. **Install Netlify CLI**
   ```bash
   npm i -g netlify-cli
   ```

2. **Login**
   ```bash
   netlify login
   ```

3. **Create netlify.toml in frontend root**
   ```toml
   [build]
     command = "npm run build"
     publish = "build"

   [build.environment]
     REACT_APP_API_URL = "https://your-backend.herokuapp.com/api/v1"

   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

4. **Deploy**
   ```bash
   netlify deploy --prod
   ```

### Option 3: Heroku (with Node server)

**Steps:**

1. **Create new Heroku app**
   ```bash
   heroku apps:create educms-frontend
   ```

2. **Add buildpack**
   ```bash
   heroku buildpacks:add heroku/nodejs -a educms-frontend
   ```

3. **Add static server to Procfile**
   ```bash
   echo "web: npx serve -s build -l 3000" > frontend/Procfile
   ```

4. **Set environment variables**
   ```bash
   heroku config:set -a educms-frontend \
     REACT_APP_API_URL=https://your-backend.herokuapp.com/api/v1
   ```

5. **Deploy**
   ```bash
   cd frontend
   git subtree push --prefix frontend heroku main
   ```

### Option 4: GitHub Pages (Static)

**Limitations:** GitHub Pages cannot handle dynamic routing properly.

**For SPA (React), you'll need:**

1. **Update public/index.html**
   ```html
   <script>
     // Single Page Apps for GitHub Pages
     if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
       window.location.protocol = 'https:';
     }
   </script>
   ```

2. **Update package.json**
   ```json
   {
     "homepage": "https://yourusername.github.io/educms",
     "scripts": {
       "build": "react-scripts build",
       "predeploy": "npm run build",
       "deploy": "gh-pages -d build"
     }
   }
   ```

3. **Install gh-pages**
   ```bash
   npm install --save-dev gh-pages
   ```

4. **Deploy**
   ```bash
   npm run deploy
   ```

## Environment Configuration

### Development Build
```bash
REACT_APP_API_URL=http://localhost:5000/api/v1 npm run build
```

### Staging Build
```bash
REACT_APP_API_URL=https://staging-backend.herokuapp.com/api/v1 npm run build
```

### Production Build
```bash
REACT_APP_API_URL=https://your-backend.herokuapp.com/api/v1 npm run build
```

## Build Optimization

### Create Production Build
```bash
cd frontend
npm run build
```

### Analyze Bundle Size
```bash
npm install --save-dev source-map-explorer
npm run build
npx source-map-explorer 'build/static/js/*.js'
```

### Enable Compression
Add to frontend/.env
```
COMPRESS=true
```

## Performance Checklist

- [ ] Bundle size < 200KB (gzipped)
- [ ] Lighthouse score > 90
- [ ] Time to Interactive < 3s
- [ ] Images optimized and lazy-loaded
- [ ] Unused dependencies removed
- [ ] Code splitting enabled for routes
- [ ] CSS minified
- [ ] JavaScript minified

## Configure CORS in Backend

Update backend environment variables:

```bash
heroku config:set -a educms-app \
  CORS_ORIGIN="https://your-frontend.vercel.app,https://your-frontend.netlify.app,https://your-domain.com"
```

## Monitor Frontend Performance

### Vercel Analytics
- Automatic Web Vitals tracking
- Performance metrics dashboard

### Netlify Analytics
- Built-in analytics
- Deploy history tracking

### Custom Monitoring
```javascript
// frontend/src/utils/analytics.js
export const trackWebVitals = () => {
  if ('web-vital' in window) {
    const vitals = window['web-vital'];
    Object.values(vitals).forEach(vital => {
      console.log(vital);
    });
  }
};
```

## Continuous Integration/Deployment

### GitHub Actions for Frontend

Create `.github/workflows/frontend-deploy.yml`:

```yaml
name: Deploy Frontend

on:
  push:
    branches: [main]
    paths:
      - 'frontend/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      
      - name: Install dependencies
        run: cd frontend && npm install
      
      - name: Build
        run: cd frontend && npm run build
        env:
          REACT_APP_API_URL: https://educms-app.herokuapp.com/api/v1
      
      - name: Deploy to Vercel
        run: |
          npm i -g vercel
          vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
```

## Troubleshooting Frontend Deployment

### CORS Errors
1. Verify CORS_ORIGIN in backend
2. Check API URL in .env
3. Clear browser cache

### API Connection Fails
1. Check backend is running
2. Verify API_URL environment variable
3. Check network in browser DevTools

### Build Fails
```bash
# Clear cache
rm -rf node_modules package-lock.json
npm install
npm run build
```

## Domain Configuration

### Custom Domain on Vercel
1. Go to project settings
2. Add custom domain
3. DNS configuration auto-detected

### Custom Domain on Netlify
1. Domain settings
2. Add custom domain
3. Update DNS records

### Custom Domain on Heroku
```bash
heroku domains:add www.your-domain.com -a educms-frontend
```

## SSL/TLS Configuration

- Vercel: Automatic [OK]
- Netlify: Automatic [OK]
- Heroku: Automatic [OK]

All provide free HTTPS certificates.

## Cost Estimation

### Vercel
- Free: Up to 100GB/month
- Pro: $20/month per project

### Netlify
- Free: 300 build minutes/month
- Pro: $19/month

### Heroku
- Hobby: $7-15/month
- Standard: $50+/month

### Recommended: Vercel (Free tier sufficient for most projects)
