# VenCrypt Secure Notes - Setup Guide

## Overview

Secure Notes has been successfully integrated into VenCrypt! This feature allows users to create, edit, and manage encrypted notes with the same zero-knowledge architecture as files.

## Architecture

### Data Flow
```
User Password
    ↓
Master Key (derived from username + password using PBKDF2)
    ↓
Note Title & Content encrypted with AES-256-GCM
    ↓
Sent to Supabase (only ciphertext, server cannot decrypt)
    ↓
User retrieves and decrypts locally in browser only
```

### Zero-Knowledge Guarantee
- ✅ Note content is encrypted before leaving the device
- ✅ Server only stores encrypted data (ciphertext)
- ✅ User's password never sent to server
- ✅ Only the user's derived master key can decrypt
- ✅ Server cannot read, modify, or understand note content

## Setup Instructions

### Step 1: Create Supabase Table

1. Go to your Supabase dashboard
2. Navigate to SQL Editor
3. Copy and paste the entire content of `NOTES_MIGRATION.sql`
4. Click "Execute"

This will create:
- `notes` table with encrypted fields
- Row-Level Security (RLS) policies
- Indexes for performance

### Step 2: Verify Installation

The following files have been created/updated:

**New Components:**
- `app/components/NotesView.tsx` - Main notes display
- `app/components/NoteCard.tsx` - Individual note card
- `app/components/NoteEditor.tsx` - Note editor modal

**New Page:**
- `app/notes/page.tsx` - Notes page route

**Updated Files:**
- `app/lib/types.ts` - Added `SecureNote` type
- `app/lib/useSecureStorage.ts` - Added notes CRUD functions
- `app/components/Sidebar.tsx` - Added Notes navigation

### Step 3: Test the Feature

1. Start your dev server: `npm run dev`
2. Login to your account
3. Click "Notes" in the sidebar
4. Click "+ New Note" to create your first note
5. Type a title and content
6. The note will auto-save after 1.5 seconds of inactivity

## Features

### 📝 Creating Notes
- Click "+ New Note" button
- Enter title and content
- Choose a color (yellow, blue, green, pink, purple)
- Click "Create" or let auto-save handle it

### ✏️ Editing Notes
- Click any note to edit
- Changes auto-save after 1.5 seconds
- Visual "Saving..." indicator shows progress
- "Saved" checkmark confirms successful save

### 📌 Organizing Notes
- **Pin**: Click pin icon to keep note at top
- **Archive**: Hide notes you don't use daily
- **Search**: Real-time search through all notes
- **Color-code**: Use colors for quick visual organization

### 🔍 Search & Filter
- Search by title or content
- Filter: View active or archived notes only
- Fuzzy matching for typo-friendly search

### 🗑️ Deleting Notes
- Click trash icon on note card
- Confirm deletion in popup
- Permanently removed from your vault

## Security Features

### Encryption
- Each note encrypted individually with AES-256-GCM
- Unique IV (Initialization Vector) per note
- Same master key derivation as files (PBKDF2)
- Authentication tag ensures tampering is detected

### Privacy
- Row-Level Security (RLS) ensures users only see their own notes
- No server-side decryption possible
- Note metadata (color, pin status) stored plain (non-sensitive)
- Timestamps stored plain (non-sensitive)

### Data Integrity
- AES-256-GCM provides authenticated encryption
- If any bit of ciphertext is altered, decryption fails
- User is notified if decryption fails

## Database Schema

```sql
CREATE TABLE notes (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL (references auth.users),
    title_encrypted TEXT NOT NULL (encrypted with user's master key),
    content_encrypted TEXT NOT NULL (encrypted with user's master key),
    color TEXT ('yellow'|'blue'|'green'|'pink'|'purple'),
    is_pinned BOOLEAN,
    is_archived BOOLEAN,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

### What's Encrypted?
- `title_encrypted` ✅ Encrypted
- `content_encrypted` ✅ Encrypted

### What's NOT Encrypted? (Metadata)
- `color` - Not sensitive
- `is_pinned` - Not sensitive
- `is_archived` - Not sensitive
- `created_at`, `updated_at` - Not sensitive (timestamps are metadata)

This is intentional! Server needs this metadata to:
- Sort and filter notes efficiently
- Display organization options
- Maintain RLS policies

## Auto-Save Behavior

The note editor includes intelligent auto-save:

1. **User types** in note
2. **2-second debounce** waits for user to pause
3. **"Saving..."** indicator appears
4. **Encryption** happens locally
5. **Upload** to Supabase
6. **"Saved" ✓** indicator shows success
7. **Auto-hide** after 2 seconds

This provides UX similar to Google Notes while maintaining security.

## API Functions

### In `useSecureStorage()` hook:

```typescript
// Create a new note
createNote(title: string, content: string): Promise<SecureNote>

// Update existing note
updateNote(
  noteId: string,
  title: string,
  content: string,
  color?: SecureNote['color']
): Promise<void>

// Delete note
deleteNote(noteId: string): Promise<void>

// Toggle pin status
togglePinNote(noteId: string, isPinned: boolean): Promise<void>

// Toggle archive status
toggleArchiveNote(noteId: string, isArchived: boolean): Promise<void>

// All notes (automatically decrypted)
notes: SecureNote[]
```

### Usage Example:

```typescript
const { notes, createNote, updateNote, deleteNote } = useSecureStorage();

// Create
await createNote('Shopping List', 'Milk, Eggs, Bread');

// Update
await updateNote(noteId, 'New Title', 'New Content', 'blue');

// Delete
await deleteNote(noteId);

// Display
notes.forEach(note => console.log(note.title));
```

## Troubleshooting

### Notes not loading?
1. Check browser console for errors
2. Verify `notes` table was created in Supabase
3. Check RLS policies are enabled
4. Ensure you're logged in

### Can't create notes?
1. Verify you have an active session
2. Check Supabase connection
3. Ensure `notes` table has correct schema
4. Check RLS INSERT policy

### Notes disappearing?
1. They might be archived (check "Archived" tab)
2. Refresh page and check
3. Notes auto-save, but check internet connection

### Search not working?
1. Search is client-side only (works when page loads)
2. Wait for all notes to load
3. Fuzzy matching might need multiple characters

## Performance Notes

- **Auto-save delay**: 1.5 seconds (adjustable in NoteEditor.tsx)
- **Search**: Client-side only (no server queries)
- **Load time**: Notes load on sidebar mount
- **Storage**: Each note stored separately (individual encryption)

## Future Enhancements

Potential features to add:
- 📋 Note templates
- 🏷️ Multiple tags per note
- 📊 Note statistics (word count, etc.)
- 🔗 Note linking
- 📤 Export to various formats
- 🌙 Note formatting (bold, italic, lists)
- 🔐 Note-specific passwords
- 👥 Shared notes (with enhanced privacy)
- 📱 Mobile sync optimization

## Support

For issues or questions:
1. Check the architecture diagrams in this guide
2. Review the component code (well-commented)
3. Check Supabase logs for RLS errors
4. Verify database schema matches NOTES_MIGRATION.sql

## Security Audit Checklist

- ✅ All encryption happens client-side
- ✅ Master key never sent to server
- ✅ Each note has unique IV
- ✅ AES-256-GCM authenticated encryption
- ✅ RLS prevents users seeing others' notes
- ✅ No plaintext stored on server
- ✅ Password never stored anywhere
- ✅ Session only stored in sessionStorage (cleared on refresh)

## Architecture Diagram

```
┌─────────────────────────────────────┐
│    VenCrypt Notes Architecture      │
├─────────────────────────────────────┤
│                                     │
│ Frontend (Browser - Next.js)        │
│  ├─ NotesView Component             │
│  ├─ NoteEditor (with auto-save)     │
│  ├─ Master Key (in memory)          │
│  └─ Crypto Functions (AES-256-GCM)  │
│                                     │
│     ↓ (Encrypted only)              │
│                                     │
│ Backend (Supabase)                  │
│  ├─ PostgreSQL notes table          │
│  ├─ Row-Level Security (RLS)        │
│  └─ Ciphertext only (server blind)  │
│                                     │
└─────────────────────────────────────┘

Zero-Knowledge: ✅ Server cannot decrypt
Privacy: ✅ User controls all encryption keys
Security: ✅ AES-256-GCM authenticated encryption
```

---

**Ready to use!** Your Secure Notes feature is now fully integrated into VenCrypt. 🎉
