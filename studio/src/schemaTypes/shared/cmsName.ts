import {defineField} from 'sanity'

export const cmsNameField = defineField({
  name: 'cmsName',
  title: 'CMS Name',
  description: 'Optional name for editors only. Leave blank to use the title or content type.',
  type: 'string',
})

// References and Presentation locations need the same type labels as document previews.
const typeTitles: Record<string, string> = {
  homePage: 'Home page',
  roomsPage: 'Rooms page',
  offersPage: 'Offers page',
  restaurantPage: 'Restaurant page',
  eventsPage: 'Events page',
  artworkPage: 'Artists page',
  artist: 'Artist',
  offer: 'Offer',
  menu: 'Menu',
  page: 'Page',
  event: 'Event',
  room: 'Room',
  reusableSection: 'Reusable section',
  sectionArtwork: 'Decorative artwork',
  layoutColumn: 'Column',
}

export function cmsDisplayName(type: string, cmsName?: string, title?: string) {
  return cmsName?.trim() || title?.trim() || typeTitles[type] || 'Page'
}
