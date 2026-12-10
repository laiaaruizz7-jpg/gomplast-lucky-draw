export type RaffleView = "setup" | "draw";

export interface RaffleState {
  participants: string[];
  remaining: string[];
  winners: string[];
  view: RaffleView;
}

export interface ParticipantAnalysis {
  names: string[];
  duplicates: string[];
}

export const EMPTY_RAFFLE: RaffleState = {
  participants: [],
  remaining: [],
  winners: [],
  view: "setup",
};

export function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLocaleLowerCase("es");
}

function cleanName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export function analyseParticipants(input: string): ParticipantAnalysis {
  const names: string[] = [];
  const duplicates: string[] = [];
  const seen = new Map<string, string>();
  const duplicateKeys = new Set<string>();

  for (const rawLine of input.split(/\r?\n/)) {
    const name = cleanName(rawLine);
    if (!name) continue;

    const key = normalizeName(name);
    const existing = seen.get(key);
    if (existing !== undefined) {
      if (!duplicateKeys.has(key)) {
        duplicates.push(existing);
        duplicateKeys.add(key);
      }
      continue;
    }

    seen.set(key, name);
    names.push(name);
  }

  return { names, duplicates };
}

export function prepareRaffle(previous: RaffleState, participants: string[]): RaffleState {
  const winnerKeys = new Set(previous.winners.map(normalizeName));

  return {
    participants,
    remaining: participants.filter((name) => !winnerKeys.has(normalizeName(name))),
    winners: previous.winners,
    view: "draw",
  };
}

export function applyWinner(state: RaffleState, winner: string): RaffleState {
  const alreadyWon = state.winners.some((name) => normalizeName(name) === normalizeName(winner));
  if (alreadyWon || !state.remaining.includes(winner)) return state;

  return {
    ...state,
    remaining: state.remaining.filter((name) => name !== winner),
    winners: [...state.winners, winner],
    view: "draw",
  };
}

export function resetRaffle(state: RaffleState): RaffleState {
  return {
    ...state,
    remaining: [...state.participants],
    winners: [],
    view: "draw",
  };
}

export function normalizeAngle(angle: number): number {
  return ((angle % 360) + 360) % 360;
}

/**
 * Segment zero is centred at twelve o'clock. Every following segment advances
 * clockwise, so this target puts the selected segment centre under the pointer.
 */
export function getSpinTarget(
  currentRotation: number,
  selectedIndex: number,
  participantCount: number,
  fullTurns: number,
): number {
  if (participantCount < 1 || selectedIndex < 0 || selectedIndex >= participantCount) {
    throw new Error("Índice de participante no válido");
  }

  const segmentAngle = 360 / participantCount;
  const desiredRotation = normalizeAngle(-selectedIndex * segmentAngle);
  const alignment = normalizeAngle(desiredRotation - normalizeAngle(currentRotation));

  return currentRotation + fullTurns * 360 + alignment;
}

export function getRandomIndex(count: number): number {
  if (count < 1) throw new Error("No hay participantes entre los que elegir");

  if (typeof globalThis.crypto?.getRandomValues === "function") {
    const range = 0x100000000;
    const limit = Math.floor(range / count) * count;
    const values = new Uint32Array(1);
    let value = range;

    while (value >= limit) {
      globalThis.crypto.getRandomValues(values);
      value = values[0] ?? 0;
    }

    return value % count;
  }

  return Math.floor(Math.random() * count);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function uniqueNames(value: string[]): string[] {
  return analyseParticipants(value.join("\n")).names;
}

export function loadRaffleState(raw: string | null): RaffleState | null {
  if (!raw) return null;

  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;

    const candidate = value as Record<string, unknown>;
    if (
      !isStringArray(candidate["participants"]) ||
      !isStringArray(candidate["remaining"]) ||
      !isStringArray(candidate["winners"]) ||
      (candidate["view"] !== "setup" && candidate["view"] !== "draw")
    ) {
      return null;
    }

    const participants = uniqueNames(candidate["participants"].map(cleanName).filter(Boolean));
    if (participants.length < 2) return null;

    const participantKeys = new Set(participants.map(normalizeName));
    const winners = uniqueNames(candidate["winners"].map(cleanName).filter(Boolean));
    const winnerKeys = new Set(winners.map(normalizeName));
    const remaining = uniqueNames(candidate["remaining"].map(cleanName).filter(Boolean)).filter(
      (name) => {
        const key = normalizeName(name);
        return participantKeys.has(key) && !winnerKeys.has(key);
      },
    );

    return {
      participants,
      remaining,
      winners,
      view: candidate["view"],
    };
  } catch {
    return null;
  }
}
