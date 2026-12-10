export type InstallPreview = {
  skillName: string;
  source: string;
  destination: string;
  projectRoot: string;
  alreadyInstalled: boolean;
  command: string;
  commandArgs: string[];
  riskNotes: string[];
  notes: string[];
  url: string | null;
  /** For a contractor: the skills that must all be present for it to count as installed. */
  unitSkills?: string[];
};

export type InstallResult = {
  ok: boolean;
  skillName: string;
  destination: string;
  alreadyInstalled: boolean;
  skipped: boolean;
  stdout: string;
  stderr: string;
  error: string | null;
};
