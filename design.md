# Design Direction — Sahil CLI Portfolio

## Concept
Terminal / hacker aesthetic — like zui.ooo. Pure black background, monospace everything, green/cyan accent, scanlines, blinking cursor. Feels like a real OS terminal.

## Colors
- Background: `#0a0a0a` (near black)
- Surface: `#111111`
- Border: `#1e1e1e`
- Text primary: `#e2e2e2`
- Text muted: `#666666`
- Accent green: `#4ade80` (green-400)
- Accent cyan: `#22d3ee` (cyan-400)
- Error/red: `#f87171`
- Warning/yellow: `#fbbf24`

## Typography
- Font: `JetBrains Mono` (monospace, loaded from Google Fonts)
- All text is monospace — terminal feel
- No sans-serif anywhere

## Layout
- Full screen terminal window with header bar (sys info)
- Main scrollable content area
- Sticky bottom input bar (command input)
- Navigation tabs at bottom

## Effects
- Blinking cursor `|` 
- Typing animation for initial boot
- Scanline overlay (subtle CRT effect)
- Command output appears with character-by-character reveal or instant
- Green prompt `sahil@portfolio:~$`

## Sections (pages/views)
- `home` — whoami, status.txt, links
- `about` — detailed bio, skills, location
- `projects` — ls -la projects, each with details
- `experience` — work history
- `blogs` — list of blog posts
- `contact` — contact info + mailto links

## Commands (interactive terminal)
- `help` — list all commands
- `whoami` — show bio
- `ls projects` — list projects
- `cat project <name>` — show project details
- `skills` — show tech stack
- `experience` — show work history  
- `blogs` — list blog posts
- `contact` — show contact info
- `clear` — clear terminal
- `open <url>` — open a link
