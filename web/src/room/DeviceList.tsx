import { useId } from "react";

import { useT } from "../i18n/I18nProvider";
import type { Device } from "../media/local-media";

type DeviceListProps = { label: string; devices: readonly Device[]; chosen: string | undefined; onChoose(id: string): void };

/** The microphones or cameras this device has, one to choose; the first stands for the system's own until another is chosen. */
export function DeviceList({ label, devices, chosen, onChoose }: DeviceListProps) {
  const t = useT();
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-small font-semibold">{label}</legend>
      {devices.length === 0 ? (
        <p className="text-small text-muted">{t("menu.noDevices")}</p>
      ) : (
        <div className="flex max-h-44 flex-col gap-0.5 overflow-y-auto">
          {devices.map((device, index) => {
            const checked = chosen ? chosen === device.id : index === 0;
            return (
              <label
                key={device.id}
                className="flex min-h-10 cursor-pointer items-center gap-3 rounded-card px-2.5 text-small transition-colors duration-(--hover) hover:bg-wash has-checked:bg-wash-strong has-focus-visible:outline-2 has-focus-visible:outline-(--ring)"
              >
                <input type="radio" name={name} className="sr-only" checked={checked} onChange={() => onChoose(device.id)} />
                <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${checked ? "bg-accent" : "border border-field-edge"}`} />
                <span className="min-w-0 flex-1 truncate">{device.label}</span>
              </label>
            );
          })}
        </div>
      )}
    </fieldset>
  );
}
