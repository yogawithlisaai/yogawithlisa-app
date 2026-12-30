/**
 * Bali retreat facts, used by the Retreats tab and the /book panel. Edit them here once.
 * The public page at BALI_PAGE is separate: update it by hand when these change.
 */

export const BALI_ORIGIN = "https://aetherayoga.com";
export const BALI_PAGE = `${BALI_ORIGIN}/bali.html`;
export const BALI_IMAGE_BASE = `${BALI_ORIGIN}/images`;

export const WEEKS = [
  {
    label: "Week 1",
    title: "Creator Universe",
    dates: "April 17 - 23, 2027",
    desc:
      "We will transform the villa into a brand universe: morning routines, wellness rituals, behind-the-scenes moments, and aligned lifestyle content. A week of collaborative content creation alongside fellow creators, entrepreneurs, and global leaders. All meals will be hand prepared by an on-site personal chef.",
    itineraryHref: `${BALI_PAGE}#itinerary-creator`,
  },
  {
    label: "Week 2",
    title: "Aethera Yoga",
    dates: "April 24 - 30, 2027",
    desc:
      "Nourish mind, body and soul for a week in beautiful Canggu, Bali away from the noise in one of the most tranquil villas in the world. Enjoy daily yoga and meditation classes led by 3 Bali-trained, 500hr certified instructors: Lisa, Sara, and Sandra. All meals will be hand prepared by an on-site personal chef.",
    itineraryHref: `${BALI_PAGE}#itinerary-yoga`,
  },
];

export const INCLUDED = [
  "6 nights boutique villa accommodation",
  "Daily yoga, meditation & breathwork sessions",
  "Morning meditation & movement every day",
  "Cacao ceremony & evening rituals",
  "All meals: fresh, local & plant-rich, prepared by your private chef",
  "Temple & waterfall excursions (Pura Batu Ngaus, Tanah Lot)",
  "Airport transfers to & from Ngurah Rai (DPS)",
  "All ground transportation to planned group excursions",
  "Welcome & closing ceremonies",
  "Access to villa pools, grounds & amenities throughout your stay",
];

export const PRICING = [
  {
    label: "Shared Room",
    rows: [
      ["1 Week", "$1,650"],
      ["2 Weeks", "$3,300"],
    ],
  },
  {
    label: "Private Room",
    note: "The whole room to yourself",
    rows: [
      ["1 Week", "$3,300"],
      ["2 Weeks", "$6,600"],
    ],
  },
];

export const PAYMENT_LINK = "https://www.paypal.com/ncp/payment/4RPRDYNM3L252";
export const APPLY_HREF = `${BALI_PAGE}#apply-modal`;
