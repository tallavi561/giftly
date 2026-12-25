import type { Texts } from '../types.js';
import { plural } from '../plural.js';

export const home: Texts['home'] = {
  title: 'Coming up',
  noContacts: 'No contacts yet. Add people and their events to see what is coming up.',
  noUpcoming: 'No upcoming events right now.',
  inDays: (days: number) => `In ${plural(days, 'day')}`,
  inMonths: (months: number) => `In ${plural(months, 'month')}`,
  findGifts: 'Find the right gift',
  newSuggestions: (count: number) => `You have ${plural(count, 'new suggestion')} in "For you"`,
  rateThem: 'Rate them, so we get to know your taste',
  dealsTitle: 'Good deals for events ahead',
  dealsIntro: 'Buy now for less and keep it for later',
  dealDetails: 'View deal',
  quickIdeas: 'Quick ideas',
  soon: 'Coming soon',
  popularGifts: 'Popular gifts',
  experiences: 'Experiences',
  underPrice: 'Up to ₪150',
  comingUp: 'Next on your calendar',
  showAll: 'Show all',
};

export const feed: Texts['feed'] = {
  viewProduct: 'View product',
  searchGoogle: 'Search on Google',
};

export const findGift: Texts['findGift'] = {
  match: (percent: number) => `${percent}% match`,
  notFit: 'Not for them',
  fit: 'Great fit!',
  endTitle: 'That is all for today',
  noMoreForContact: 'No more ideas for this person right now. Try again later.',
  canLoadMore: 'You can load more ideas from the ranked list.',
  more: 'More ideas',
  giftFor: (name: string) => `A gift for ${name}`,
  noEvents: (name: string) =>
    `${name ? `${name} has no events yet` : 'No events yet'}. Add one to get gift ideas.`,
  toProfile: 'Open profile',
  searching: 'Our AI is looking for great gifts...',
};

export const myGifts: Texts['myGifts'] = {
  reasons: {
    WRONG_CONCEPT: 'Not my kind of thing',
    WRONG_PRODUCT: 'Nice idea, wrong product',
    TOO_GENERIC: 'Not special enough',
  },
  forYou: 'Picked for you',
  rated: 'Rated',
  rate: 'Rate this idea',
  youRated: (stars: number) => `You gave it ${plural(stars, 'star')}`,
  whatMissed: 'What missed the mark?',
  seenAll: 'You have seen it all!',
  moreLater: 'New ideas arrive now and then, based on your profile. Check back soon.',
  checking: 'Checking...',
  refresh: 'Refresh',
  emptyTitle: 'Almost there...',
  emptyText: 'Our AI is busy getting to know you. Once your profile is analysed, personal ideas will show up here.',
  previous: 'Previous',
  next: 'Next',
};

export const approveRequest: Texts['approveRequest'] = {
  toHome: 'Go to home page',
  toDashboard: 'Go to my home',
  errorTitle: 'Something went wrong',
  notFound: 'We could not find that request. It may already be handled, or the link has expired.',
  failed: 'We could not handle the request. Try again from the app.',
  approvedTitle: 'Request approved!',
  approvedText: 'You are now on each other\'s contact lists, and can get gift ideas for one another.',
  rejectedTitle: 'Request declined',
  rejectedText: 'The request was declined. They will not keep any information about you.',
  lostTitle: 'You landed here by mistake',
  lostText: 'Use the link we emailed you to approve or decline a connection request.',
  privacy: 'Your privacy is always in your hands',
};
