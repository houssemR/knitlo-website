/* Every address the page sends people to, in one place.

   YOUTUBE: the films live on the GuGo Studios channel (owner 2026-12-10:
   the channel keeps its name through the Knitlo rename). The footer and
   the tests both read it from here. */
export const YOUTUBE_URL = 'https://www.youtube.com/@GuGoStudios';

export const APP_STORE_URL = 'https://apps.apple.com/app/id6792596703';
// The Play package id stayed com.craftmadeby.app through the rename; ids,
// unlike names, never change.
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.craftmadeby.app';

// Social accounts still carry their old handles; the links are the live ones.
export const INSTAGRAM_URL = 'https://www.instagram.com/craft_madeby/';
export const PINTEREST_URL = 'https://pinterest.com/knitloapp/';
export const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61594194715747';

export const SUPPORT_EMAIL = 'support@knitlo.com';
// Our own edge function (app repo, supabase/functions/contact-form) mails the
// contact form to the support inbox. It answers only to pages on knitlo.com.
export const CONTACT_ENDPOINT = 'https://yudqqdnpyguyekqcjvhr.supabase.co/functions/v1/contact-form';
