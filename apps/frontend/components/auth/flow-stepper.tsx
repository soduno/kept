import { Icon } from "@/components/ui/icon";
import type { FlowStepView } from "@/types/auth";
import "@/scss/components/auth/flow-stepper.scss";

export function FlowStepper({ steps, label }: { steps: FlowStepView[]; label: string }) {
  return (
    // A new key per step replays the fill animation when the flow moves on.
    <ol key={steps.map((step) => step.state).join()} className="flow_stepper" aria-label={label}>
      {steps.map((step) => (
        <li
          key={step.name}
          className="flow_stepper_item"
          data-state={step.state}
          aria-current={step.state === "current" ? "step" : undefined}
        >
          <span className="flow_stepper_track" aria-hidden="true">
            <span className="flow_stepper_line">
              <span className="flow_stepper_fill" />
            </span>
            <span className="flow_stepper_circle">
              {step.state === "done" ? (
                <Icon name="check" size="field" strokeWidth={3} />
              ) : (
                <Icon name={step.icon} size="step" />
              )}
            </span>
            <span className="flow_stepper_line">
              <span className="flow_stepper_fill" />
            </span>
          </span>
          <span className="flow_stepper_text">
            <span className="flow_stepper_caption">{step.caption}</span>
            <span className="flow_stepper_name">{step.name}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
