# AI Movie Editor — Bot specification

**Archetype:** custom

**Voice:** professional and concise — write every user-facing message, button label, error, and empty state in this voice.

An all-in-one Telegram bot for video editing and segmentation. Users upload a movie, select global editing options, split the final edited video into parts, and download the results—all within Telegram.

> This is the complete contract for the bot. Implement EVERY entry point, flow, feature, integration, and edge case below. The completeness review checks the bot against this document after each build pass.

## Primary audience

- Individual creators
- Small channels

## Success criteria

- Users can upload a video and receive edited, split parts within 30 days of processing
- Users can reuse editing settings as presets for future projects

## Entry points

Every feature must be reachable from the bot's command/button surface (button-first; only /start and /help are slash commands).

- **/start** (command, actor: user, command: /start) — Open the main menu
- **Upload Video** (button, actor: user, callback: upload:start) — Initiates the video upload process
  - inputs: video file
  - outputs: confirmation of upload start
- **Edit Video** (button, actor: user, callback: edit:start) — Opens the global editing options menu
  - inputs: selected video
  - outputs: editing options menu
- **Split Video** (button, actor: user, callback: split:start) — Prompts user to specify the number of parts to split the video into
  - inputs: number of parts
  - outputs: split confirmation
- **Download Parts** (button, actor: user, callback: download:start) — Provides download links or files for the split video parts and thumbnail
  - inputs: selected project
  - outputs: download links/files

## Flows

### Video Upload and Editing
_Trigger:_ /start

1. User uploads a video file
2. Bot prompts for global editing options
3. User selects split count
4. User confirms choices
5. Bot processes the video and splits it
6. Bot delivers the split parts and thumbnail

_Data touched:_ Project, Job, Edited master video, Split parts, Thumbnail

### Preset Reuse
_Trigger:_ Reuse Preset

1. User selects a preset from previous job
2. Bot applies the preset to a new video
3. User confirms split count
4. Bot processes and delivers the video

_Data touched:_ Project, Job, Preset

## Data entities

Durable data (must survive a restart) uses the toolkit's persistent store, never in-memory maps.

- **User** _(retention: persistent)_ — Telegram account information
  - fields: Telegram ID, Username
- **Project** _(retention: persistent)_ — A video editing job with all associated settings and outputs
  - fields: User ID, Original filename, Global options, Split count, Status, Timestamps
- **Split Part** _(retention: persistent)_ — A segment of the edited video
  - fields: Project ID, Part number, File path, Timestamp
- **Thumbnail** _(retention: persistent)_ — Generated thumbnail for the video
  - fields: Project ID, File path, Timestamp
- **Preset** _(retention: persistent)_ — Reusable editing settings
  - fields: User ID, Name, Global options, Timestamp

## Integrations

- **Telegram** (required) — Bot API messaging and file delivery
Call external APIs against their real contract (correct endpoints, ids, params); credentials from env. Do not fake responses.

## Owner controls

- Set file size and resolution limits for free tier
- Adjust retention period for job metadata and outputs
- Enable/disable paid tier features
- Configure processing queue priorities

## Notifications

- Progress updates during video processing
- Final delivery of split parts and thumbnail
- Job status changes (queued, processing, completed)

## Permissions & privacy

- Only the user who uploaded the video can access their project data
- Job data is deleted after 30 days unless extended by the owner
- No third-party data sharing

## Edge cases

- Handling large video files that exceed Telegram's file size limits by delivering as ZIP
- Managing concurrent user requests without queue starvation
- Handling failed processing jobs with retry logic

## Required tests

- End-to-end test of video upload, editing, splitting, and delivery
- Test ZIP delivery for large files
- Test preset reuse across multiple projects

## Assumptions

- Users will prefer default settings for most options unless specified
- The bot will handle concurrent processing without performance degradation
- The owner will implement a paid tier later for advanced features
