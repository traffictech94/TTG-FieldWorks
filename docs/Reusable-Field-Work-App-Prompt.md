# Reusable prompt for a field work application

Copy the prompt below into your preferred AI platform. Replace the values in square brackets before sending. Attach your logo and any existing workbook templates or screenshots if available.

---

Build a responsive field work application called **[APPLICATION NAME]** for **[ORGANIZATION]**. The project or portfolio name is **[PROJECT NAME]**. The target users are **[TEAM / AUDIENCE]** and the interface language is **[LANGUAGE]**.

## Business requirements

- Purpose and workflow **[DESCRIBE THE WORK AND HOW IT IS APPROVED OR RECORDED]**.
- Projects **[INITIAL PROJECTS]**. Task types **[INITIAL TASK TYPES]**. Locations **[INITIAL LOCATIONS]**.
- Statuses **[COMPLETED, IN PROGRESS, ONGOING, POSTPONED, PAUSED, STOPPED, OTHER]**. Progress is 0–100%, with clear status colors.
- Each work post records work date, upload timestamp, project, task type, optional location and coordinates, status, progress, description, uploader, and multiple photos or videos.
- Support mobile camera capture and file browsing. For camera photos, place a subtle transparent **[LOGO FILE]** watermark at the top right and capture date/time and available location/GPS at the bottom. Request location permission and allow manual entry or skipping.

## Access and management

- Level 1 **[ADMIN ROLE NAME]** manages users, posts, projects, task types, statuses and locations.
- Level 2 **[SUPERVISOR ROLE NAME]** manages work data and lists but cannot manage users.
- Level 3 **[POSTER ROLE NAME]** creates posts. Guests can browse public posts without signing in.
- Enforce permissions on the server. Show uploader names only to authorized signed-in users. Show login/logout feedback and update navigation immediately.
- Provide separate management pages for users, uploads, projects, task types and locations. Include search, editing, deletion confirmation and helpful error messages.

## Interface

- Brand **[COLORS / LOGO / STYLE]**. Provide accessible light and dark themes, responsive layouts and keyboard navigation.
- Put the public gallery at the root index page and the work form at **[FORM PAGE]**. Show six tiles per page with clear pagination. Add search and filters for project, task type, status, location and a compact From/To date picker, plus newest/oldest sorting.
- Open each post in a full-image viewer with previous/next controls and playable video. Fit portrait and landscape media without cropping.

## Reports

- Show activity counts, progress, task distribution, status breakdown and locations covered for the selected period.
- Default reporting period **[SATURDAY–THURSDAY]**. Also support today, yesterday, monthly and custom dates.
- Export a print-ready PDF with organization logo, report title, selected period, generation timestamp, up to nine recent posts with one photo each, concise two-line descriptions, dates, project, task and location.
- Include a prominent clickable link labeled **[OPEN LIVE FIELD WORK GALLERY]** to **[PUBLIC URL]** and footer credit **[AUTHOR NAME]**.

## Deployment and data

- Development environment **[WINDOWS / OTHER]**. Data store **[EXCEL WORKBOOKS / DATABASE]**. For an Excel prototype use **[USERS WORKBOOK]** for accounts and **[WORK RECORDS WORKBOOK]** for records, with media in **[MEDIA DIRECTORY]**. Keep backups and document the schema.
- Production hosting **[SERVER / CLOUD PLATFORM]**. Use secure authentication, hashed passwords, server-side authorization, HTTPS and durable media storage. Explain configuration, backup and recovery.
- Public publishing **[GITHUB PAGES / OTHER STATIC HOST]**. Publish a read-only snapshot containing only approved public fields and media. Never publish credentials or private user data. Explain that static hosting cannot run the upload server or write to Excel. If live publishing is required, describe the backend and storage needed.
- Deployment URL **[PUBLIC URL]**. Local network access **[REQUIRED / OPTIONAL]**. Explain HTTPS and GPS requirements for mobile devices.

## Deliverables

Generate the complete working project with a clear folder structure, setup instructions, sample data, role-based tests, upload and report tests, and deployment instructions. Validate the main flows on desktop and mobile. State assumptions, limitations and any steps requiring hosting credentials. Do not publish or send anything externally without approval.

---

## Quick project brief

| Replace | Example |
| --- | --- |
| Application name | Traffic Tech Field Log |
| Project name | Riyadh Traffic Systems |
| Organization | Traffic Tech |
| Task types | Camera installation, maintenance, road safety |
| Locations | Junction 2, Cabin 0010 |
| Reporting week | Saturday–Thursday |
| Public URL | https://traffictech94.github.io/TTG-FieldWorks/ |
| Author | VM Nasarudheen SHA |
| Data files | users.xlsx, Form.xlsx |
| Hosting | Local Node.js server and read-only GitHub Pages snapshot |
