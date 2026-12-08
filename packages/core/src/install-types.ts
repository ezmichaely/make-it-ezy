export type InstallPreview = {
  skillName: string;
  source: string;
  destination: string;
  projectRoot: string;
  alreadyInstalled: boolean;
  /** Set when the name is a built-in contractor: the member skills that are installed instead. */
  memberSkills?: string[];
  command: string;
  commandArgs: string[];
  riskNotes: string[];
  notes: string[];
  url: string | null;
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
