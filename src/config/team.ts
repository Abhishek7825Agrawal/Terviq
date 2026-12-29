export type TeamProfile = {
  id: string;
  slug: string;
  name: string;
  designation: string;
  bio: string;
  image: { src: string; alt: string; width: number; height: number } | null;
  skills: string[];
  expertise: string[];
  github: string | null;
  linkedin: string | null;
  resume: string | null;
  email: string | null;
};

// Replace each clearly labelled field with member-approved details before publication.
export const teamProfiles: TeamProfile[] = [
  {
    id: "team-profile-placeholder-1",
    slug: "profile-to-be-added-1",
    name: "Name to be added",
    designation: "Designation to be added",
    bio: "An approved biography will be added here.",
    image: null,
    skills: [],
    expertise: [],
    github: null,
    linkedin: null,
    resume: null,
    email: null,
  },
  {
    id: "team-profile-placeholder-2",
    slug: "profile-to-be-added-2",
    name: "Name to be added",
    designation: "Designation to be added",
    bio: "An approved biography will be added here.",
    image: null,
    skills: [],
    expertise: [],
    github: null,
    linkedin: null,
    resume: null,
    email: null,
  },
  {
    id: "team-profile-placeholder-3",
    slug: "profile-to-be-added-3",
    name: "Name to be added",
    designation: "Designation to be added",
    bio: "An approved biography will be added here.",
    image: null,
    skills: [],
    expertise: [],
    github: null,
    linkedin: null,
    resume: null,
    email: null,
  },
];
