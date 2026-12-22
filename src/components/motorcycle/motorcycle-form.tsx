import Link from "next/link";

import { ActionForm } from "@/components/ui/action-form";
import { buttonVariants } from "@/components/ui/button";
import {
  ChoiceField,
  Field,
  SelectField,
  TextareaField,
} from "@/components/ui/field";
import { FormSection } from "@/components/ui/form-section";
import type { FormAction } from "@/lib/form-state";
import { formatNumber } from "@/lib/format";
import {
  currencyLabels,
  engineTypeLabels,
  vehicleTypeLabels,
  type Motorcycle,
} from "@/lib/motorcycle";
import {
  GROUPED_NUMBER_PATTERN,
  LISTING_URL_MAX_LENGTH,
  motorcycleMessages,
  NAME_MAX_LENGTH,
  NOTES_MAX_LENGTH,
  YEAR_PATTERN,
} from "@/lib/motorcycle-schema";

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

const formatOptional = (value: number | null | undefined) =>
  value === null || value === undefined ? "" : formatNumber(value);

type MotorcycleFormProps = {
  action: FormAction;
  label: string;
  submitLabel: string;
  cancelHref: string;
  /** Düzenlemede mevcut kayıt */
  motorcycle?: Motorcycle;
};

export function MotorcycleForm({
  action,
  label,
  submitLabel,
  cancelHref,
  motorcycle,
}: MotorcycleFormProps) {
  return (
    <div className="grid max-w-2xl gap-3">
      <ActionForm
        action={action}
        label={label}
        submitLabel={submitLabel}
        pendingLabel="Kaydediliyor…"
      >
        <FormSection title="Hangi araç?">
          <ChoiceField
            label="Tür"
            name="vehicleType"
            options={toOptions(vehicleTypeLabels)}
            defaultValue={motorcycle?.vehicleType}
            missingMessage={motorcycleMessages.vehicleType}
          />
          <div className="grid gap-x-6 gap-y-3 md:grid-cols-2">
            <Field
              label="Marka"
              name="make"
              required
              maxLength={NAME_MAX_LENGTH}
              autoComplete="off"
              defaultValue={motorcycle?.make}
              messages={{ valueMissing: motorcycleMessages.make }}
            />
            <Field
              label="Model"
              name="model"
              required
              maxLength={NAME_MAX_LENGTH}
              autoComplete="off"
              defaultValue={motorcycle?.model}
              messages={{ valueMissing: motorcycleMessages.model }}
            />
            <Field
              label="Model yılı"
              name="modelYear"
              required
              inputMode="numeric"
              pattern={YEAR_PATTERN}
              maxLength={4}
              autoComplete="off"
              defaultValue={motorcycle?.modelYear}
              hint="Örnek: 2019"
              messages={{
                valueMissing: motorcycleMessages.modelYear,
                patternMismatch: motorcycleMessages.modelYear,
              }}
            />
            <SelectField
              label="Motor tipi"
              name="engineType"
              options={toOptions(engineTypeLabels)}
              defaultValue={motorcycle?.engineType ?? "unknown"}
            />
          </div>
        </FormSection>

        <FormSection title="İlandaki bilgiler">
          <div className="grid gap-x-6 gap-y-3 md:grid-cols-2">
            <Field
              label="Kilometre"
              name="mileageKm"
              inputMode="numeric"
              pattern={GROUPED_NUMBER_PATTERN}
              groupDigits
              autoComplete="off"
              defaultValue={formatOptional(motorcycle?.mileageKm)}
              hint="Örnek: 12.500"
              messages={{ patternMismatch: motorcycleMessages.mileageKm }}
            />
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <Field
                  label="Fiyat"
                  name="askingPrice"
                  inputMode="numeric"
                  pattern={GROUPED_NUMBER_PATTERN}
                  groupDigits
                  autoComplete="off"
                  defaultValue={formatOptional(motorcycle?.askingPrice)}
                  hint="Örnek: 185.000"
                  messages={{ patternMismatch: motorcycleMessages.askingPrice }}
                />
              </div>
              <SelectField
                label="Birim"
                name="currency"
                options={toOptions(currencyLabels)}
                defaultValue={motorcycle?.currency ?? "TRY"}
              />
            </div>
          </div>
          <Field
            label="İlan bağlantısı"
            name="listingUrl"
            type="url"
            maxLength={LISTING_URL_MAX_LENGTH}
            autoComplete="off"
            defaultValue={motorcycle?.listingUrl ?? ""}
            hint="Yalnızca sana gösterilir. Motolens bu sayfayı açmaz."
            messages={{ typeMismatch: motorcycleMessages.listingUrl }}
          />
          <TextareaField
            label="Notların"
            name="notes"
            maxLength={NOTES_MAX_LENGTH}
            defaultValue={motorcycle?.notes ?? ""}
            hint="Satıcıya soracakların veya ilanda dikkatini çekenler."
          />
        </FormSection>
      </ActionForm>
      <Link href={cancelHref} className={buttonVariants({ variant: "ghost" })}>
        Vazgeç
      </Link>
    </div>
  );
}
