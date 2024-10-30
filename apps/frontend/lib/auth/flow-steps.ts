import type { FlowStep, FlowStepView } from "@/types/auth";

/** A flow's steps with the given one current; past the last one, every step is done. */
export function flowSteps(steps: FlowStep[], current: number): FlowStepView[] {
  return steps.map((step, index) => {
    const number = index + 1;
    const state = stepState(number, current);
    const caption = state === "done" ? "Færdig" : `Trin ${number}`;
    return { ...step, caption, state };
  });
}

/** "Trin 2 af 3", for screen readers. */
export function flowStepsLabel(steps: FlowStep[], current: number): string {
  const shown = Math.min(current, steps.length);
  return `Trin ${shown} af ${steps.length}`;
}

function stepState(number: number, current: number): FlowStepView["state"] {
  if (number < current) return "done";
  if (number === current) return "current";
  return "upcoming";
}
