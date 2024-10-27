import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { WELCOME_TASKS } from "@/constants/auth/auth.constants";
import "@/scss/components/auth/welcome-tasks.scss";

export function WelcomeTasks() {
  return (
    <ul className="welcome_tasks">
      {WELCOME_TASKS.map((task) => (
        <li key={task.href}>
          <Link className="welcome_tasks_card" href={task.href}>
            <span className="welcome_tasks_icon">
              <Icon name={task.icon} size="notice" />
            </span>
            <span className="welcome_tasks_text">
              <span className="welcome_tasks_title">{task.title}</span>
              <span className="welcome_tasks_lead">{task.text}</span>
            </span>
            <span className="welcome_tasks_duration">{task.duration}</span>
            <span className="welcome_tasks_chevron" aria-hidden="true">
              ›
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
