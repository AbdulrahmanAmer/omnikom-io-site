import { useState } from "react";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const serviceOptions = [
  { value: "cold-calling", label: "Cold Calling" },
  { value: "isa-follow-up", label: "ISA & Follow-Up" },
  { value: "marketing", label: "Marketing" },
  { value: "transaction-support", label: "Transaction Support" },
  { value: "production-team", label: "Complete Production Team" },
  { value: "not-sure", label: "Not Sure" },
] as const;

type ServiceValue = (typeof serviceOptions)[number]["value"];

function selectionForInterest(interest?: string): ServiceValue[] {
  const direct = serviceOptions.find((item) => item.value === interest);
  if (direct) return [direct.value];
  if (interest === "isa") return ["isa-follow-up"];
  if (interest === "transaction") return ["transaction-support"];
  if (interest === "production-team") return ["production-team"];
  return [];
}

export function GetStartedForm({ interest }: { interest?: string }) {
  const [selectedServices, setSelectedServices] = useState<ServiceValue[]>(() =>
    selectionForInterest(interest),
  );
  const [serviceError, setServiceError] = useState(false);
  const [demoNotice, setDemoNotice] = useState(false);

  function toggleService(value: ServiceValue, checked: boolean) {
    setSelectedServices((current) => {
      const next = checked ? [...current, value] : current.filter((item) => item !== value);
      return Array.from(new Set(next));
    });
    setServiceError(false);
    setDemoNotice(false);
  }

  return (
    <form
      className="inquiry-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (selectedServices.length === 0) {
          setServiceError(true);
          return;
        }
        setServiceError(false);
        setDemoNotice(true);
      }}
    >
      <div className="form-grid">
        <label className="form-field">
          <span>Full name <span className="required-mark">*</span></span>
          <Input name="name" autoComplete="name" placeholder="Your name" required />
        </label>
        <label className="form-field">
          <span>Work email <span className="required-mark">*</span></span>
          <Input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
          />
        </label>
        <label className="form-field form-field-full">
          <span>Company or team name <span className="required-mark">*</span></span>
          <Input name="company" autoComplete="organization" placeholder="Company or team" required />
        </label>
        <label className="form-field form-field-full">
          <span>What kind of real estate business are you? <span className="required-mark">*</span></span>
          <select name="businessType" className="form-select" defaultValue="" required>
            <option value="" disabled>Select one</option>
            <option value="team">Agent Team</option>
            <option value="brokerage">Brokerage</option>
            <option value="investor">Investor or Acquisition Company</option>
            <option value="wholesaler">Wholesaler</option>
            <option value="other">Other</option>
          </select>
        </label>
        <fieldset className="form-field form-field-full service-fieldset">
          <legend>What do you need help with? <span className="required-mark">*</span></legend>
          <div className="service-checkbox-grid">
            {serviceOptions.map((option) => (
              <label key={option.value} className="service-checkbox-label">
                <Checkbox
                  checked={selectedServices.includes(option.value)}
                  onCheckedChange={(checked) => toggleService(option.value, checked === true)}
                  aria-label={option.label}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
          {serviceError ? (
            <p className="form-error" role="alert">Choose at least one support area.</p>
          ) : null}
        </fieldset>
        <label className="form-field form-field-full">
          <span>Primary state(s) or market(s) <span className="required-mark">*</span></span>
          <Input name="markets" placeholder="e.g. Texas, Greater Phoenix" required />
        </label>
        <label className="form-field form-field-full">
          <span>Anything else we should know?</span>
          <Textarea name="notes" rows={4} placeholder="Share a little about your team or goals." />
        </label>
      </div>
      <div className="form-demo-note" id="demo-notice">
        <strong>Demo only.</strong> Your entries stay in this page and are not sent or saved. Approved privacy and contact details must be connected before launch.
      </div>
      {demoNotice ? (
        <p className="form-demo-result" role="status">
          Preview complete. No request was sent or saved.
        </p>
      ) : null}
      <Button type="submit" size="lg" className="form-submit">
        Request My Team Plan <ArrowRight aria-hidden="true" />
      </Button>
    </form>
  );
}