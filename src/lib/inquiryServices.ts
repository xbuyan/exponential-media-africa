import { DIVISIONS } from '../data/seedData';
import type { DivisionMeta } from '../types/cms';

export type DivisionId = DivisionMeta['id'];

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

export function findDivisionIdsForServices(selectedServices: readonly string[]): DivisionId[] {
  const normalizedSelected = new Set(selectedServices.map(normalizeText).filter(Boolean));
  if (normalizedSelected.size === 0) return [];

  return DIVISIONS.filter((division) =>
    division.services.some((srv) => normalizedSelected.has(normalizeText(srv)))
  ).map((division) => division.id);
}

export function resolveCanonicalServiceName(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  const target = normalizeText(trimmed);

  for (const division of DIVISIONS) {
    const match = division.services.find((srv) => normalizeText(srv) === target);
    if (match) return match;
  }
  return trimmed;
}

export function toggleDivisionSelection(
  activeDivisionIds: readonly DivisionId[],
  selectedServices: readonly string[],
  divisionId: DivisionId
): { activeDivisionIds: DivisionId[]; selectedServices: string[] } {
  const isActive = activeDivisionIds.includes(divisionId);

  if (isActive) {
    const division = DIVISIONS.find((d) => d.id === divisionId);
    const removedSet = new Set((division?.services || []).map(normalizeText));
    return {
      activeDivisionIds: activeDivisionIds.filter((id) => id !== divisionId),
      selectedServices: selectedServices.filter((srv) => !removedSet.has(normalizeText(srv))),
    };
  }

  const nextSet = new Set<DivisionId>([...activeDivisionIds, divisionId]);
  return {
    activeDivisionIds: DIVISIONS.map((d) => d.id).filter((id) => nextSet.has(id)),
    selectedServices: [...selectedServices],
  };
}

export function toggleSubServiceSelection(
  selectedServices: readonly string[],
  service: string,
  maxItems = 20
): string[] {
  const canonical = resolveCanonicalServiceName(service);
  if (!canonical) return [...selectedServices];

  if (selectedServices.includes(canonical)) {
    return selectedServices.filter((item) => item !== canonical);
  }
  if (selectedServices.length >= maxItems) {
    return [...selectedServices];
  }
  return [...selectedServices, canonical];
}

export function getSelectedServicesForDivision(
  selectedServices: readonly string[],
  divisionId: DivisionId
): string[] {
  const division = DIVISIONS.find((d) => d.id === divisionId);
  if (!division) return [];
  const divisionSet = new Set(division.services.map(normalizeText));
  return selectedServices.filter((srv) => divisionSet.has(normalizeText(srv)));
}
