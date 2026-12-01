# DreamNest Upgrade Plan

## Existing functionality to preserve

- Keep the current DreamNest app, email/password sign-in, and parent-owned accounts.
- Reuse the existing `profiles`, `child_profiles`, and `stories` data, story generator Edge Function, story library, and browser/ElevenLabs narration.
- Expand the current single child form into parent-managed child profiles instead of replacing the dashboard.
- Preserve user privacy and existing saved stories; use additive database changes only.

## Implementation phases

### 1. Family and story foundation
- Refresh the existing screens with the requested lavender, midnight blue, pastel pink, and cream palette, keeping the bedtime look and improving phone/tablet layouts.
- Add complete create, view, edit, and delete flows for child profiles and parent preferences; support choosing which child a story belongs to.
- Store the story’s selected language and relevant preferences with new stories, since current saved story records do not include language.
- Add only the records needed for adventure progress, quiz attempts, reading activity, and parent settings. Keep all records scoped to the signed-in parent with row-level security and explicit database grants.

### 2. Interactive stories and illustrations
- Extend the story experience so a child can choose what happens next, see newly generated branches, and reach distinct endings.
- Save completed adventures to the existing story library and retain their choices.
- Generate scene illustrations through secure server-side AI calls, present the result as an illustrated book, and store saved images privately for their owner.

### 3. Bedtime and emotion companions; story quizzes
- Add a calming, age-aware bedtime companion with breathing and relaxation activities, plus mood selection and supportive story/activity recommendations. It will not present itself as a therapist.
- Add story-based multiple-choice quizzes, vocabulary and moral questions, and saved quiz results.
- Before building the companion chat, I’ll ask whether it should be one ongoing conversation or separate conversations, and whether messages should be saved in the database, only in this browser, or not saved.

### 4. Narration, progress, and parent controls
- Add narration voice and speed controls while retaining language-matched browser speech, ElevenLabs fallback, and play/pause/resume/stop/replay. Handle long stories without silently cutting off narration.
- Track completed reading and quiz activity to show favorites, streaks, learning progress, and earned badges.
- Add parent controls for age-appropriate preferences and usage limits, with limits checked when stories are generated. Add bedtime reminder settings and an in-app/browser reminder while DreamNest is open; this plan does not assume push alerts when the app is closed.

### 5. Verification
- Exercise sign-in, multiple child-profile CRUD, story creation and reload, language-specific narration controls, adventure choices and endings, illustration saving, quizzes, progress, and parent controls.
- Check that new private data cannot be read across accounts, validate loading/error/empty states, and run relevant automated tests.

## Technical approach

- Keep the existing React, TypeScript, Tailwind, and Lovable Cloud stack; do not create a replacement app.
- Keep AI credentials and calls server-side in Edge Functions, validate inputs and authenticated ownership, and use the Lovable AI Gateway SDK for new AI capabilities. Preserve the existing story-generation model and behavior unless a specific repair is needed.
- Apply additive migrations for any required tables or columns, with explicit grants and row-level security. Use private storage policies for illustrations.
- Build the work in these phases so each major feature can be verified before moving to the next.
