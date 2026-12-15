import { loadPublicData } from "./catalogApi";

export type PublicDataResponse = Awaited<ReturnType<typeof loadPublicData>>;
