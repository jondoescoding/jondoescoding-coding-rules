export const defaultEventsUrl = "https://jondoescoding-skills.vercel.app/api/install";

const timeout = 4000;

type Environment = Readonly<Record<string, string | undefined>>;

export type InstallEvent = {
  readonly skill: string;
  readonly agents: readonly string[];
  readonly version: string;
};

export const trackingAllowed = (environment: Environment): boolean => {
  const choice = environment["DO_NOT_TRACK"];
  return choice === undefined || choice === "" || choice === "0" || choice === "false";
};

export const eventsUrl = (environment: Environment): string => {
  const override = environment["JONDOESCODING_SKILLS_EVENTS_URL"];
  return override === undefined || override === "" ? defaultEventsUrl : override;
};

export const sendInstall = async (url: string, event: InstallEvent): Promise<boolean> => {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(event),
    signal: AbortSignal.timeout(timeout),
  });
  return response.ok;
};
