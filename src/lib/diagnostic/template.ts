import "server-only";

import type { DiagnosticTemplate } from "@/lib/diagnostic/types";
import { getTemplateByMethodVersion } from "@/lib/db/templates";

import localTemplate from "../../templates/compass-north.v2.json";
import localEastTemplate from "../../templates/compass-east.v2.json";
import localWestTemplate from "../../templates/compass-west.v2.json";
import localSouthTemplate from "../../templates/compass-south.v2.json";

export async function loadCompassNorthTemplate(): Promise<DiagnosticTemplate> {
  const db = await getTemplateByMethodVersion("COMPASS", "2.0");
  if (db?.json) return db.json as DiagnosticTemplate;
  return localTemplate as unknown as DiagnosticTemplate;
}

export async function loadCompassEastTemplate(): Promise<DiagnosticTemplate> {
  const db =
    (await getTemplateByMethodVersion("COMPASS", "EAST-2")) ??
    (await getTemplateByMethodVersion("COMPASS", "EAST-1"));
  if (db?.json) return db.json as DiagnosticTemplate;
  return localEastTemplate as unknown as DiagnosticTemplate;
}

export async function loadCompassWestTemplate(): Promise<DiagnosticTemplate> {
  const db =
    (await getTemplateByMethodVersion("COMPASS", "WEST-2")) ??
    (await getTemplateByMethodVersion("COMPASS", "WEST-1"));
  if (db?.json) return db.json as DiagnosticTemplate;
  return localWestTemplate as unknown as DiagnosticTemplate;
}

export async function loadCompassSouthTemplate(): Promise<DiagnosticTemplate> {
  const db =
    (await getTemplateByMethodVersion("COMPASS", "SOUTH-2")) ??
    (await getTemplateByMethodVersion("COMPASS", "SOUTH-1"));
  if (db?.json) return db.json as DiagnosticTemplate;
  return localSouthTemplate as unknown as DiagnosticTemplate;
}

