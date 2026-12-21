import { repository, wrapperPackage } from "#catalogue";

export const wrapperCommand = (skill: string) => `npx ${wrapperPackage} add ${skill}`;

export const plainCommand = (skill: string) => `npx skills add ${repository} --skill ${skill}`;

export const anySkill = "<skill>";
