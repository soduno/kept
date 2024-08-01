import { Icon } from "@/components/ui/icon";
import type { FlowStepView } from "@/types/auth";
import "@/scss/components/auth/password-reset-steps.scss";

export function PasswordResetSteps({ steps, label }: { steps: FlowStepView[]; label: string }) {
  return (
    <ol className="password_reset_steps" aria-label={label}>
      {steps.map((step) => (
        <li
          key={step.name}
          className="password_reset_steps_item"
          data-state={step.state}
          aria-current={step.state === "current" ? "step" : undefined}
        >
          <span className="password_reset_steps_row">
            <span className="password_reset_steps_tile">
              <Icon name={step.icon} size="step" />
              {step.state === "done" && (
                <span className="password_reset_steps_badge" aria-hidden="true">
                  <Icon name="check" size="badge" strokeWidth={4} square />
                </span>
              )}
            </span>
            <span className="password_reset_steps_text">
              <span className="password_reset_steps_caption">{step.caption}</span>
              <span className="password_reset_steps_name">{step.name}</span>
            </span>
          </span>
          <span className="password_reset_steps_bar" aria-hidden="true" />
        </li>
      ))}
    </ol>
  );
}
