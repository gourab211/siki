# Siki

A full-stack social web application combining Facebook and Instagram features in a single responsive experience.

## Live App
- **Deployed URL**: https://vibesphere-902972498607.asia-southeast1.run.app

## Features
- **Home Feed & Stories Bar**: Circular Stories tray with auto-progress viewer, replies, photo posts (client-side compressed uploads or HTTPS URLs), and colored text status cards
- **Reactions & Comments**: Double-tap heart animation, multi-reaction picker (Like, Love, Haha, Wow, Sad), live comment threads, bookmarks, and share links
- **Reels & Explore Grid**: Vertical Reels discovery tab, hashtag search, trending topic pills, and 3-column Explore photo grid
- **Communities (Groups)**: Create/join/leave groups, category filtering, member counts, and group posts
- **Friends & Creators**: Follow/unfollow people, follower/following filters, and creator discovery
- **Direct Messages & Notifications**: Real-time 1-to-1 chat threads and activity feed with unread badges
- **Profile & Themes**: Cover banner, avatar upload, bio/location/website editor, Grid/Feed/Reels/Saved tabs, Dark/Light mode, and mobile bottom navigation
- **PWA Ready**: Includes web app manifest and custom Siki app icons (`192x192`, `512x512`, Apple touch icon, and favicon)

## Structure
- `server.js` — Zero-dependency Node.js 22 HTTP server serving `public/`, Firebase config, and `/api/health`
- `public/index.html`, `public/app.js`, `public/manifest.webmanifest` — Deployed web application using Firebase Web SDK v11
- `public/assets/` — Siki app icons and sample imagery
- `firestore.rules` & `firebase-blueprint.json` — Least-privilege Firestore security rules and data model blueprint
- `src/` — React + TypeScript + Tailwind v4 component architecture reference

## Run Locally
```bash
npm start
```
Then open `http://localhost:8080`.
