---
"@stlite/kernel": patch
"@stlite/react": patch
"@stlite/browser": patch
"@stlite/desktop": patch
"@stlite/sharing": patch
---

Stop Markdown images, videos and audio served from `./app/static/` from first requesting their URL from the hosting web server, which answered 404, before loading from the kernel. They now get no `src` until the kernel has loaded the file.
