/* Every address the page sends people to, in one place.

   YOUTUBE: the channel is being renamed from @CraftMadeByApp to Knitlo
   (2026-12-10). Change this one line when the new handle is confirmed —
   the footer and the tests both read it from here. */
export const YOUTUBE_URL = 'https://www.youtube.com/@knitlo';

export const APP_STORE_URL = 'https://apps.apple.com/app/id6792596703';
// The Play package id stayed com.craftmadeby.app through the rename; ids,
// unlike names, never change.
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.craftmadeby.app';

// Social accounts still carry their old handles; the links are the live ones.
export const INSTAGRAM_URL = 'https://www.instagram.com/craft_madeby/';
export const PINTEREST_URL = 'https://pinterest.com/socialcraftmadeby/';
export const FACEBOOK_URL = 'https://www.facebook.com/people/Craft-MadeBy/61594194715747/';

export const SUPPORT_EMAIL = 'support@knitlo.com';
// FormSubmit relays the contact form to the support inbox (no backend on a
// static site). Its first submission sends an activation mail to that inbox.
export const CONTACT_ENDPOINT = `https://formsubmit.co/ajax/${SUPPORT_EMAIL}`;
