export const CATEGORIES = [
  "Google Drive",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface GuessItem {
  id: string;
  title: string;
  category: Category;
  svg: string;
}

export const GUESS_CATALOG: readonly GuessItem[] = [
  {
    "id": "drive-01",
    "title": "Challenge Photo #1",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-01.jpg"
  },
  {
    "id": "drive-02",
    "title": "Challenge Photo #2",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-02.jpg"
  },
  {
    "id": "drive-03",
    "title": "Challenge Photo #3",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-03.jpg"
  },
  {
    "id": "drive-04",
    "title": "Challenge Photo #4",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-04.jpg"
  },
  {
    "id": "drive-05",
    "title": "Challenge Photo #5",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-05.jpg"
  },
  {
    "id": "drive-06",
    "title": "Challenge Photo #6",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-06.jpg"
  },
  {
    "id": "drive-07",
    "title": "Challenge Photo #7",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-07.jpg"
  },
  {
    "id": "drive-08",
    "title": "Challenge Photo #8",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-08.jpg"
  },
  {
    "id": "drive-09",
    "title": "Challenge Photo #9",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-09.jpg"
  },
  {
    "id": "drive-10",
    "title": "Challenge Photo #10",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-10.jpg"
  },
  {
    "id": "drive-11",
    "title": "Challenge Photo #11",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-11.jpg"
  },
  {
    "id": "drive-12",
    "title": "Challenge Photo #12",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-12.jpg"
  },
  {
    "id": "drive-13",
    "title": "Challenge Photo #13",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-13.jpg"
  },
  {
    "id": "drive-14",
    "title": "Challenge Photo #14",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-14.jpg"
  },
  {
    "id": "drive-15",
    "title": "Challenge Photo #15",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-15.jpg"
  },
  {
    "id": "drive-16",
    "title": "Challenge Photo #16",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-16.jpg"
  },
  {
    "id": "drive-17",
    "title": "Challenge Photo #17",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-17.jpg"
  },
  {
    "id": "drive-18",
    "title": "Challenge Photo #18",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-18.jpg"
  },
  {
    "id": "drive-19",
    "title": "Challenge Photo #19",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-19.jpg"
  },
  {
    "id": "drive-20",
    "title": "Challenge Photo #20",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-20.jpg"
  },
  {
    "id": "drive-21",
    "title": "Challenge Photo #21",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-21.jpg"
  },
  {
    "id": "drive-22",
    "title": "Challenge Photo #22",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-22.jpg"
  },
  {
    "id": "drive-23",
    "title": "Coffee Mug Painting",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-23.jpg"
  },
  {
    "id": "drive-24",
    "title": "Challenge Photo #24",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-24.jpg"
  },
  {
    "id": "drive-25",
    "title": "Challenge Photo #25",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-25.jpg"
  },
  {
    "id": "drive-26",
    "title": "Challenge Photo #26",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-26.jpg"
  },
  {
    "id": "drive-27",
    "title": "Challenge Photo #27",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-27.jpg"
  },
  {
    "id": "drive-28",
    "title": "Challenge Photo #28",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-28.jpg"
  },
  {
    "id": "drive-29",
    "title": "Challenge Photo #29",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-29.jpg"
  },
  {
    "id": "drive-30",
    "title": "Challenge Photo #30",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-30.jpg"
  },
  {
    "id": "drive-31",
    "title": "Challenge Photo #31",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-31.jpg"
  },
  {
    "id": "drive-32",
    "title": "Challenge Photo #32",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-32.jpg"
  },
  {
    "id": "drive-33",
    "title": "Challenge Photo #33",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-33.jpg"
  },
  {
    "id": "drive-34",
    "title": "Handbag",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-34.jpg"
  },
  {
    "id": "drive-35",
    "title": "Backpack",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-35.jpg"
  },
  {
    "id": "drive-36",
    "title": "Challenge Photo #36",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-36.jpg"
  },
  {
    "id": "drive-37",
    "title": "Challenge Photo #37",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-37.jpg"
  },
  {
    "id": "drive-38",
    "title": "Challenge Photo #38",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-38.jpg"
  },
  {
    "id": "drive-39",
    "title": "Challenge Photo #39",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-39.jpg"
  },
  {
    "id": "drive-40",
    "title": "Challenge Photo #40",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-40.jpg"
  },
  {
    "id": "drive-41",
    "title": "Challenge Photo #41",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-41.jpg"
  },
  {
    "id": "drive-42",
    "title": "Challenge Photo #42",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-42.jpg"
  },
  {
    "id": "drive-43",
    "title": "Challenge Photo #43",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-43.jpg"
  },
  {
    "id": "drive-44",
    "title": "Challenge Photo #44",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-44.jpg"
  },
  {
    "id": "drive-45",
    "title": "Challenge Photo #45",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-45.jpg"
  },
  {
    "id": "drive-46",
    "title": "Challenge Photo #46",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-46.jpg"
  },
  {
    "id": "drive-47",
    "title": "Challenge Photo #47",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-47.jpg"
  },
  {
    "id": "drive-48",
    "title": "Challenge Photo #48",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-48.jpg"
  },
  {
    "id": "drive-49",
    "title": "Challenge Photo #49",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-49.jpg"
  },
  {
    "id": "drive-50",
    "title": "Challenge Photo #50",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-50.jpg"
  },
  {
    "id": "drive-51",
    "title": "Challenge Photo #51",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-51.jpg"
  },
  {
    "id": "drive-52",
    "title": "Challenge Photo #52",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-52.jpg"
  },
  {
    "id": "drive-53",
    "title": "Challenge Photo #53",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-53.jpg"
  },
  {
    "id": "drive-54",
    "title": "Challenge Photo #54",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-54.jpg"
  },
  {
    "id": "drive-55",
    "title": "Challenge Photo #55",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-55.jpg"
  },
  {
    "id": "drive-56",
    "title": "Challenge Photo #56",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-56.jpg"
  },
  {
    "id": "drive-57",
    "title": "Challenge Photo #57",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-57.jpg"
  },
  {
    "id": "drive-58",
    "title": "Challenge Photo #58",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-58.jpg"
  },
  {
    "id": "drive-59",
    "title": "Challenge Photo #59",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-59.jpg"
  },
  {
    "id": "drive-60",
    "title": "Challenge Photo #60",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-60.jpg"
  },
  {
    "id": "drive-61",
    "title": "Challenge Photo #61",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-61.jpg"
  },
  {
    "id": "drive-62",
    "title": "Challenge Photo #62",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-62.jpg"
  },
  {
    "id": "drive-63",
    "title": "Challenge Photo #63",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-63.jpg"
  },
  {
    "id": "drive-64",
    "title": "Challenge Photo #64",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-64.jpg"
  },
  {
    "id": "drive-65",
    "title": "Istockphoto",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-65.jpg"
  },
  {
    "id": "drive-66",
    "title": "Gourmet Omelette",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-66.jpg"
  },
  {
    "id": "drive-67",
    "title": "Wide Tooth Brown Comb",
    "category": "Google Drive",
    "svg": "/draw-and-guess/drive-67.jpg"
  }
];
