# Deploy SoundLink Auth Redirector

You need to deploy the `production.html` file to `https://auth.soundlink.app/production.html` for passwordless authentication to work.

## Option 1: Netlify (Recommended - Free & Easy)

1. **Create a Netlify account** at [netlify.com](https://netlify.com)

2. **Create a new site**:

    - Drag and drop the `production.html` file to Netlify
    - Or connect your GitHub repo

3. **Configure custom domain**:

    - Go to Site settings → Domain management
    - Add custom domain: `auth.soundlink.app`
    - Follow DNS setup instructions

4. **Rename the file**:
    - Rename `production.html` to `index.html` (so it serves at the root)
    - Or create a folder structure: `production.html` in the root

## Option 2: Vercel (Free & Fast)

1. **Install Vercel CLI**:

    ```bash
    npm i -g vercel
    ```

2. **Deploy**:

    ```bash
    cd web-app
    vercel --prod
    ```

3. **Add custom domain**:
    - Go to Vercel dashboard → Project → Settings → Domains
    - Add `auth.soundlink.app`

## Option 3: GitHub Pages (Free)

1. **Create a GitHub repo** called `soundlink-auth`

2. **Upload files**:

    - Upload `production.html` as `index.html`
    - Enable GitHub Pages in repo settings

3. **Custom domain**:
    - Add `auth.soundlink.app` to GitHub Pages custom domain
    - Update DNS records

## Option 4: Firebase Hosting (Free)

1. **Install Firebase CLI**:

    ```bash
    npm install -g firebase-tools
    ```

2. **Initialize Firebase**:

    ```bash
    cd web-app
    firebase init hosting
    ```

3. **Deploy**:

    ```bash
    firebase deploy
    ```

4. **Custom domain**:
    - Go to Firebase Console → Hosting
    - Add custom domain: `auth.soundlink.app`

## DNS Setup

For any hosting option, you'll need to:

1. **Add DNS records** for `auth.soundlink.app`:

    - **A record**: Point to your hosting provider's IP
    - **CNAME**: Point to your hosting provider's domain

2. **SSL Certificate**: Most hosting providers automatically provide SSL

## Testing

Once deployed:

1. **Visit** `https://auth.soundlink.app/production.html`
2. **Should show** the SoundLink redirector page
3. **Add domain to Firebase**:
    - Go to Firebase Console → Authentication → Settings
    - Add `auth.soundlink.app` to authorized domains

## File Structure

```
auth.soundlink.app/
├── production.html (or index.html)
└── (any other files)
```

## Quick Test

After deployment, test with:

```bash
curl https://auth.soundlink.app/production.html
```

Should return the HTML content with the redirector page.

## Firebase Configuration

Don't forget to:

1. Add `auth.soundlink.app` to Firebase authorized domains
2. Test the complete flow: email → web page → mobile app
