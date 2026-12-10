import { describe, expect, it } from "vitest";

import {
  analyseParticipants,
  applyWinner,
  getSpinTarget,
  loadRaffleState,
  normalizeAngle,
  prepareRaffle,
  resetRaffle,
  type RaffleState,
} from "@/lib/raffle";

const stateWith = (participants: string[]): RaffleState => ({
  participants,
  remaining: [...participants],
  winners: [],
  view: "draw",
});

describe("participant parsing", () => {
  it("trims names, ignores blank lines, and finds duplicates case-insensitively", () => {
    const result = analyseParticipants("  Ada Lovelace  \n\nLoïc\n ada   lovelace \nADA LOVELACE\n");

    expect(result.names).toEqual(["Ada Lovelace", "Loïc"]);
    expect(result.duplicates).toEqual(["Ada Lovelace"]);
  });

  it("keeps two valid participants as a valid drawable list", () => {
    const result = analyseParticipants("Ana\nPau");

    expect(result.names).toHaveLength(2);
    expect(result.duplicates).toHaveLength(0);
  });
});

describe("wheel alignment", () => {
  it("places any selected segment centre exactly under the top pointer", () => {
    for (const count of [1, 2, 7, 19]) {
      for (let selectedIndex = 0; selectedIndex < count; selectedIndex += 1) {
        const target = getSpinTarget(475, selectedIndex, count, 6);
        const segmentCentre = -90 + selectedIndex * (360 / count);

        expect(normalizeAngle(segmentCentre + target)).toBeCloseTo(270, 8);
        expect(target).toBeGreaterThanOrEqual(475 + 6 * 360);
      }
    }
  });

  it("uses five full turns and the exact alignment for four participants", () => {
    expect(getSpinTarget(0, 2, 4, 5)).toBe(1980);
  });
});

describe("winner and reset rules", () => {
  it("removes each winner immediately and completes after the last participant", () => {
    const initial = stateWith(["Ana", "Pau"]);
    const first = applyWinner(initial, "Ana");
    const second = applyWinner(first, "Pau");

    expect(first.remaining).toEqual(["Pau"]);
    expect(first.winners).toEqual(["Ana"]);
    expect(second.remaining).toEqual([]);
    expect(second.winners).toEqual(["Ana", "Pau"]);
  });

  it("cannot apply the same winner twice", () => {
    const first = applyWinner(stateWith(["Ana", "Pau"]), "Ana");

    expect(applyWinner(first, "Ana")).toBe(first);
    expect(first.winners).toEqual(["Ana"]);
  });

  it("keeps history on edit without returning previous winners to the wheel", () => {
    const previous = applyWinner(stateWith(["Ana", "Pau", "Marta"]), "Ana");
    const edited = prepareRaffle(previous, ["Ana", "Pau", "Marta", "Jordi"]);

    expect(edited.remaining).toEqual(["Pau", "Marta", "Jordi"]);
    expect(edited.winners).toEqual(["Ana"]);
  });

  it("reset restores the configured list and clears every winner", () => {
    const drawn = applyWinner(stateWith(["Ana", "Pau"]), "Ana");

    expect(resetRaffle(drawn)).toEqual(stateWith(["Ana", "Pau"]));
  });
});

describe("stored progress", () => {
  it("restores remaining participants and winners after a refresh", () => {
    const saved = applyWinner(stateWith(["Ana", "Pau", "Marta"]), "Pau");
    const restored = loadRaffleState(JSON.stringify(saved));

    expect(restored?.remaining).toEqual(["Ana", "Marta"]);
    expect(restored?.winners).toEqual(["Pau"]);
  });

  it("rejects malformed or unusable saved data", () => {
    expect(loadRaffleState("not json")).toBeNull();
    expect(loadRaffleState(JSON.stringify({ participants: ["Ana"] }))).toBeNull();
  });
});
