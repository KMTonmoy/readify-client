import type { BookDetails } from "@/types/book";

export const bookDetails: Record<string, BookDetails> = {
  "atomic-habits": {
    description:
      "A practical, research-minded guide to changing your life through very small daily actions. It shows how to build routines that stick, break the ones that don't serve you, and shape your surroundings so the right choice becomes the easy one.",
    highlights: [
      "How tiny improvements compound over time",
      "A simple framework for making habits stick",
      "Ways to design your environment for success",
    ],
    category: { slug: "self-help", label: "Self Help" },
    language: "English",
    firstPublished: 2018,
  },
  "the-alchemist": {
    description:
      "A fable about a young shepherd who sets out from Spain toward the Egyptian pyramids in search of treasure, and learns that the real journey is about listening to your heart. Short, lyrical and easy to read in a weekend.",
    highlights: [
      "A timeless story of purpose and courage",
      "Simple language with layered meaning",
      "A gift readers return to again and again",
    ],
    category: { slug: "fiction", label: "Fiction" },
    language: "English",
    firstPublished: 1988,
  },
  "rich-dad-poor-dad": {
    description:
      "A personal finance classic built around two contrasting views of money, one from a salaried father figure and one from an entrepreneurial mentor. It challenges common ideas about work, assets and financial education.",
    highlights: [
      "Why financial literacy matters as much as a salary",
      "The difference between assets and liabilities",
      "A mindset shift for building long-term wealth",
    ],
    category: { slug: "business", label: "Business & Money" },
    language: "English",
    firstPublished: 1997,
  },
  "deep-work": {
    description:
      "An argument for focused, distraction-free work as a rare and valuable skill in a world of constant notifications. It offers practical strategies for training your attention and protecting time for meaningful work.",
    highlights: [
      "Why concentration is becoming a competitive edge",
      "Routines for protecting long stretches of focus",
      "How to cut shallow work down to size",
    ],
    category: { slug: "self-help", label: "Self Help" },
    language: "English",
    firstPublished: 2016,
  },
  "psychology-of-money": {
    description:
      "A collection of short, story-driven essays on how people think about money, risk and happiness. It argues that behaviour matters more than intelligence when it comes to building wealth.",
    highlights: [
      "Why good financial decisions are often about behaviour",
      "How luck and risk shape outcomes",
      "Simple principles for saving and investing calmly",
    ],
    category: { slug: "business", label: "Business & Money" },
    language: "English",
    firstPublished: 2020,
  },
  "the-subtle-art": {
    description:
      "A blunt, funny take on self-improvement that argues happiness comes from choosing what is worth caring about, rather than trying to care about everything. A refreshing read for anyone tired of relentless positivity.",
    highlights: [
      "Choosing your priorities with intention",
      "Accepting limits and discomfort",
      "A candid alternative to positive-thinking advice",
    ],
    category: { slug: "self-help", label: "Self Help" },
    language: "English",
    firstPublished: 2016,
  },
  "think-and-grow-rich": {
    description:
      "A long-standing classic on success and wealth, drawn from the author's study of accomplished people. It focuses on desire, persistence and the habits of mind behind lasting achievement.",
    highlights: [
      "Habits of mind shared by successful people",
      "The role of persistence and clear goals",
      "A foundation text of the self-development genre",
    ],
    category: { slug: "business", label: "Business & Money" },
    language: "English",
    firstPublished: 1937,
  },
  "the-power-of-now": {
    description:
      "A guide to spiritual awareness and calm that invites you to step out of constant thinking and live in the present moment. Written as a conversation, it offers simple practices for easing worry and stress.",
    highlights: [
      "Why the present moment is where life happens",
      "Practical ways to quiet an overactive mind",
      "A gentle introduction to mindfulness",
    ],
    category: { slug: "self-help", label: "Self Help" },
    language: "English",
    firstPublished: 1997,
  },
};